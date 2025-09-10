// src/app/siren/page.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function SirenPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(100);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create an AudioContext on user interaction
    const createAudioContext = () => {
      if (!audioRef.current) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime); // Start frequency
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        const audio = new Audio();
        const mediaStream = (audioContext as any).createMediaStreamDestination();
        oscillator.connect(mediaStream);
        audio.srcObject = mediaStream.stream;
        
        audioRef.current = audio;
        (audioRef.current as any).oscillator = oscillator;
        (audioRef.current as any).gainNode = gainNode;
        (audioRef.current as any).audioContext = audioContext;

        document.body.appendChild(audioRef.current);
      }
    };

    // Attach to a dummy event to be created on first interaction
    document.body.addEventListener('click', createAudioContext, { once: true });

    return () => {
        document.body.removeEventListener('click', createAudioContext);
        if (audioRef.current) {
            const audio = audioRef.current;
            if ((audio as any).oscillator) {
              (audio as any).oscillator.stop();
              (audio as any).audioContext.close();
            }
            audio.remove();
        }
    };
  }, []);

  const toggleSiren = () => {
    if (!audioRef.current) {
        // This should be created on first click, but as a fallback
        alert("Audio context not ready. Please click anywhere on the page and try again.");
        return;
    }
    const audio = audioRef.current as any;
    
    if (isPlaying) {
      audio.gainNode.gain.cancelScheduledValues(audio.audioContext.currentTime);
      audio.gainNode.gain.setValueAtTime(0, audio.audioContext.currentTime);
      audio.oscillator.stop();
      setIsPlaying(false);
    } else {
        // Re-create oscillator if stopped
       if(audio.audioContext.state === 'closed') {
           // Re-init context if it was closed
            const newAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            audio.audioContext = newAudioContext;
            audio.gainNode = newAudioContext.createGain();
            audio.gainNode.connect(newAudioContext.destination);
       }

       const newOscillator = audio.audioContext.createOscillator();
       newOscillator.type = 'sine';
       newOscillator.connect(audio.gainNode);
       audio.oscillator = newOscillator;


      audio.oscillator.frequency.setValueAtTime(600, audio.audioContext.currentTime); // Start frequency
      audio.oscillator.frequency.linearRampToValueAtTime(1200, audio.audioContext.currentTime + 0.5); // Ramp up
      audio.oscillator.frequency.linearRampToValueAtTime(600, audio.audioContext.currentTime + 1); // Ramp down
      
      audio.gainNode.gain.setValueAtTime(volume / 100, audio.audioContext.currentTime);
      audio.oscillator.start();
      setIsPlaying(true);
      
      // Loop the sound
      const interval = setInterval(() => {
          if(audio.audioContext.state === 'running') {
              audio.oscillator.frequency.setValueAtTime(600, audio.audioContext.currentTime);
              audio.oscillator.frequency.linearRampToValueAtTime(1200, audio.audioContext.currentTime + 0.5);
              audio.oscillator.frequency.linearRampToValueAtTime(600, audio.audioContext.currentTime + 1);
          } else {
              clearInterval(interval);
          }
      }, 1000);
      (audioRef.current as any).interval = interval;
    }
  };

   useEffect(() => {
    if (audioRef.current && (audioRef.current as any).gainNode) {
      (audioRef.current as any).gainNode.gain.setValueAtTime(volume / 100, (audioRef.current as any).audioContext.currentTime);
    }
  }, [volume]);


  useEffect(() => {
    // Cleanup on component unmount
    return () => {
        if(audioRef.current && (audioRef.current as any).interval){
            clearInterval((audioRef.current as any).interval)
        }
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto space-y-8 text-center">
          <Card>
            <CardHeader>
              <CardTitle>Siren</CardTitle>
              <CardDescription>
                Activate a loud alarm to attract attention in an emergency.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 flex flex-col items-center">
              <Button
                size="lg"
                className={`w-48 h-48 rounded-full text-2xl font-bold transition-all duration-300 ${isPlaying ? 'bg-destructive hover:bg-destructive/90 animate-pulse' : 'bg-primary hover:bg-primary/90'}`}
                onClick={toggleSiren}
              >
                {isPlaying ? (
                   <VolumeX className="w-24 h-24" />
                ) : (
                   <Volume2 className="w-24 h-24" />
                )}
              </Button>
              <div className="w-full max-w-sm space-y-4">
                  <Label htmlFor="volume">Volume: {volume}%</Label>
                   <Slider
                    id="volume"
                    min={0}
                    max={100}
                    step={1}
                    value={[volume]}
                    onValueChange={(value) => setVolume(value[0])}
                    disabled={isPlaying}
                    />
              </div>
            </CardContent>
          </Card>
           <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Warning!</AlertTitle>
            <AlertDescription>
              This feature produces a loud, high-pitched sound. Use it responsibly and be aware of your surroundings.
            </AlertDescription>
          </Alert>
        </div>
      </main>
    </div>
  );
}
