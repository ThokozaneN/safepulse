"use client";

import { useState, useRef, type RefObject, useEffect } from "react";
import { Mic, StopCircle, Loader2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  voiceKeywordSOS,
  type VoiceKeywordSOSOutput,
} from "@/ai/flows/voice-keyword-sos";
import { sendSOSSMS } from "@/ai/flows/send-sos-sms";
import { useSettings } from "@/hooks/use-settings";
import { useContacts } from "@/hooks/use-contacts";
import AlwaysOn from "./always-on";

export default function VoiceSOS() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSendingSOS, setIsSendingSOS] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<VoiceKeywordSOSOutput | null>(null);
  const mediaRecorderRef: RefObject<MediaRecorder> = useRef(null);
  const audioChunksRef: RefObject<Blob[]> = useRef([]);
  const { toast } = useToast();
  const { settings } = useSettings();
  const { contacts } = useContacts();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleSOS = () => {
    setIsSendingSOS(true);
     if (contacts.length === 0) {
      toast({
        variant: "destructive",
        title: "No Emergency Contacts",
        description: "Please add contacts on the Emergency Contacts page.",
      });
       setIsSendingSOS(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const result = await sendSOSSMS({ contacts, location: { latitude, longitude } });
        toast({ title: "SOS Alert Sent", description: result.message });
        setIsSendingSOS(false);
        setAnalysisResult(null); // Close dialog
      },
      async (error) => {
        console.error("Error getting location:", error);
        const result = await sendSOSSMS({ contacts, location: null });
        toast({ title: "SOS Alert Sent", description: "Location not available, but alert sent." });
        setIsSendingSOS(false);
        setAnalysisResult(null); // Close dialog
      },
      { enableHighAccuracy: true }
    );
  }

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current?.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        setIsProcessing(true);
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
            const result = await voiceKeywordSOS({
              audioDataUri: base64Audio,
              keyword: settings.keyword,
            });
            setAnalysisResult(result);
            if (result.sosTriggered) {
              handleSOS();
            }
          } catch (error) {
            console.error("Error analyzing audio:", error);
            toast({
              variant: "destructive",
              title: "Analysis Failed",
              description: "Could not process the audio. Please try again.",
            });
          } finally {
            setIsProcessing(false);
            // Clean up stream
            stream.getTracks().forEach((track) => track.stop());
          }
        };
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description:
          "Please allow microphone access in your browser settings to use this feature.",
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  };

  if (!isClient) {
    return null;
  }
  
  if (settings.backgroundListening) {
    return <AlwaysOn />;
  }


  return (
    <>
      <div className="text-center p-4">
        <Button
          variant="outline"
          onClick={toggleRecording}
          disabled={isProcessing || isSendingSOS}
          className="w-full md:w-auto"
        >
          {isProcessing || isSendingSOS ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isSendingSOS ? "Sending SOS..." : "Analyzing..."}
            </>
          ) : isRecording ? (
            <>
              <StopCircle className="mr-2 h-4 w-4 text-destructive" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="mr-2 h-4 w-4" />
              Use Voice Keyword SOS
            </>
          )}
        </Button>
      </div>


      <AlertDialog
        open={!!analysisResult}
        onOpenChange={() => {
            if (isSendingSOS) return;
            setAnalysisResult(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Info className="w-6 h-6 text-primary" />
              Voice Analysis Result
            </AlertDialogTitle>
            <AlertDialogDescription>
              {analysisResult?.sosTriggered ? (
                <span className="font-bold text-destructive-foreground dark:text-destructive">
                  SOS ALERT TRIGGERED! Sending for help...
                </span>
              ) : (
                <span className="font-semibold text-foreground">
                  SOS Not Triggered.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold mb-2">Reason:</p>
            <p>{analysisResult?.reason}</p>
          </div>
          <AlertDialogFooter>
            {isSendingSOS ? (
                <Button disabled>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                </Button>
            ) : (
                <AlertDialogAction onClick={() => setAnalysisResult(null)}>
                Close
                </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
