// src/components/always-on.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import {
  voiceKeywordSOS,
  type VoiceKeywordSOSOutput,
} from "@/ai/flows/voice-keyword-sos";
import { sendSOSSMS } from "@/ai/flows/send-sos-sms";
import { useSettings } from "@/hooks/use-settings";
import { useContacts } from "@/hooks/use-contacts";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Info, Mic, MicOff, AlertTriangle, Loader2 } from "lucide-react";

export default function AlwaysOn() {
  const { settings } = useSettings();
  const { contacts } = useContacts();
  const { toast } = useToast();
  const [isListening, setIsListening] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<VoiceKeywordSOSOutput | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isSendingSOS, setIsSendingSOS] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);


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

  const processAudio = async () => {
    if (audioChunksRef.current.length === 0) return;

    const audioBlob = new Blob(audioChunksRef.current, {
      type: "audio/webm",
    });
    audioChunksRef.current = [];

    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      try {
        const result = await voiceKeywordSOS({
          audioDataUri: base64Audio,
          keyword: settings.keyword,
        });
        if (result.sosTriggered) {
          setAnalysisResult(result);
          stopListening(); // Stop listening to show the dialog
          handleSOS();
        }
      } catch (error) {
        console.error("Error analyzing audio:", error);
      }
    };
  };

  const startListening = async () => {
    setPermissionDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream);

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = processAudio;

      // Record in 5-second chunks
      mediaRecorderRef.current.start(5000); 

      // When a chunk is ready, stop the recorder to trigger onstop, then restart.
      mediaRecorderRef.current.addEventListener('dataavailable', () => {
        if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        if (mediaRecorderRef.current?.state === 'inactive') {
            audioChunksRef.current = [];
            mediaRecorderRef.current.start(5000);
        }
      });


      setIsListening(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      setPermissionDenied(true);
      toast({
        variant: "destructive",
        title: "Microphone Access Denied",
        description:
          "Please allow microphone access in your browser settings to use this feature.",
      });
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current && isListening) {
      mediaRecorderRef.current.stop();
       // Stop all tracks in the stream.
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsListening(false);
    }
  };
  
  useEffect(() => {
    if (settings.backgroundListening) {
      startListening();
    } else {
      stopListening();
    }

    return () => {
      stopListening();
    };
  }, [settings.backgroundListening]);

  return (
    <>
      <div className="fixed bottom-4 right-4">
        {permissionDenied ? (
           <div className="flex items-center gap-2 rounded-full bg-destructive/10 p-3 text-destructive">
            <AlertTriangle className="h-6 w-6" />
            <span className="font-semibold">Mic Disabled</span>
          </div>
        ) : isListening ? (
          <div className="flex items-center gap-2 rounded-full bg-primary/10 p-3 text-primary animate-pulse">
            <Mic className="h-6 w-6" />
            <span className="font-semibold">Listening...</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full bg-muted p-3 text-muted-foreground">
            <MicOff className="h-6 w-6" />
             <span className="font-semibold">Not Listening</span>
          </div>
        )}
      </div>

      <AlertDialog
        open={!!analysisResult}
        onOpenChange={() => {
            if (isSendingSOS) return; // Prevent closing while sending
            setAnalysisResult(null);
            if (settings.backgroundListening) {
                startListening();
            }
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
                <span className="font-bold text-destructive">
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
                 <AlertDialogAction onClick={() => {
                    setAnalysisResult(null);
                    if (settings.backgroundListening) {
                        startListening();
                    }
                }}>
                Close
                </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
