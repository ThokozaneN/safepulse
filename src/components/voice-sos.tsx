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
import { useSettings } from "@/hooks/use-settings";
import AlwaysOn from "./always-on";

export default function VoiceSOS() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<VoiceKeywordSOSOutput | null>(null);
  const mediaRecorderRef: RefObject<MediaRecorder> = useRef(null);
  const audioChunksRef: RefObject<Blob[]> = useRef([]);
  const { toast } = useToast();
  const { settings } = useSettings();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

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
      <div className="text-center">
        <Button
          variant="outline"
          onClick={toggleRecording}
          disabled={isProcessing}
          className="w-full md:w-auto"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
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
        onOpenChange={() => setAnalysisResult(null)}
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
                  SOS ALERT TRIGGERED!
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
            <AlertDialogAction onClick={() => setAnalysisResult(null)}>
              Close
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
