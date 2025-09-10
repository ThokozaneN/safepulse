// src/app/scheduled-checkin/page.tsx
"use client";

import { useState, useEffect, useRef } from 'react';
import PageHeader from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSettings } from '@/hooks/use-settings';
import { useContacts } from '@/hooks/use-contacts';
import { useToast } from '@/hooks/use-toast';
import { sendSOSSMS } from '@/ai/flows/send-sos-sms';
import { Timer, Play, Pause, X, ShieldCheck } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const timeOptions = [
  { label: '15 Min', value: 15 * 60 },
  { label: '30 Min', value: 30 * 60 },
  { label: '1 Hour', value: 60 * 60 },
  { label: '2 Hours', value: 120 * 60 },
];

export default function ScheduledCheckinPage() {
  const { settings } = useSettings();
  const { contacts } = useContacts();
  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const triggerSOS = () => {
    toast({
      variant: 'destructive',
      title: 'Check-in Time Expired!',
      description: 'Sending SOS to emergency contacts.',
    });
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await sendSOSSMS({ contacts, location: { latitude, longitude } });
      },
      async () => {
        await sendSOSSMS({ contacts, location: null });
      },
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    if (isActive && !isPaused && timeLeft !== null) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev !== null && prev > 1) {
            return prev - 1;
          } else {
            clearInterval(intervalRef.current!);
            setIsActive(false);
            triggerSOS();
            return 0;
          }
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, isPaused, contacts, toast]);

  const startTimer = (seconds: number) => {
    if (!settings.pin || settings.pin.length !== 4) {
      toast({
        variant: 'destructive',
        title: 'PIN Not Set',
        description: 'Please set a 4-digit PIN in settings before starting a check-in.',
      });
      return;
    }
     if (contacts.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Emergency Contacts',
        description: 'Please add emergency contacts before starting a check-in.',
      });
      return;
    }
    setTimeLeft(seconds);
    setIsActive(true);
    setIsPaused(false);
  };

  const handleCancel = () => {
    if (pinInput === settings.pin) {
      setIsActive(false);
      setTimeLeft(null);
      setIsPaused(false);
      setPinInput('');
      setIsCancelDialogOpen(false);
      toast({
        title: 'Check-in Cancelled',
        description: 'Your scheduled check-in has been successfully cancelled.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Incorrect PIN',
        description: 'The PIN you entered is incorrect. Please try again.',
      });
      setPinInput('');
    }
  };

  const formatTime = (seconds: number | null) => {
    if (seconds === null) return '00:00:00';
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Check-in</CardTitle>
              <CardDescription>
                Set a timer. If you don&apos;t check in before it ends, an alert is sent to your contacts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-center">
              {isActive ? (
                <div className="space-y-6">
                  <div className="text-6xl font-bold font-mono text-primary">{formatTime(timeLeft)}</div>
                  <div className="flex justify-center gap-4">
                    <Button variant="outline" onClick={() => setIsPaused(!isPaused)}>
                      {isPaused ? <Play className="mr-2" /> : <Pause className="mr-2" />}
                      {isPaused ? 'Resume' : 'Pause'}
                    </Button>
                    <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="destructive">
                          <X className="mr-2" />
                          Cancel
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Confirm Cancellation</DialogTitle>
                          <DialogDescription>
                            Please enter your 4-digit PIN to cancel the check-in.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <Input
                            type="password"
                            value={pinInput}
                            onChange={(e) => setPinInput(e.target.value)}
                            maxLength={4}
                            placeholder="****"
                            className="text-center text-2xl font-mono"
                          />
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)}>Back</Button>
                          <Button onClick={handleCancel}>Confirm</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  {isPaused && (
                     <p className="text-amber-500 font-semibold animate-pulse">Timer is paused</p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                   <div className="text-6xl font-bold font-mono text-muted-foreground">00:00:00</div>
                  <p className="text-muted-foreground">Select a duration to start the timer.</p>
                  <div className="grid grid-cols-2 gap-4">
                    {timeOptions.map((option) => (
                      <Button key={option.value} variant="secondary" onClick={() => startTimer(option.value)}>
                        <Timer className="mr-2" />
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Alert>
            <ShieldCheck className="h-4 w-4" />
            <AlertTitle>How it works</AlertTitle>
            <AlertDescription>
              A scheduled check-in is a safety net. If the timer runs out without you cancelling it, we assume you might need help and will automatically notify your emergency contacts with your last known location.
            </AlertDescription>
          </Alert>
        </div>
      </main>
    </div>
  );
}
