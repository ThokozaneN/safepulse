
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSettings } from "@/hooks/use-settings";
import { useContacts } from "@/hooks/use-contacts";
import { sendSOSSMS } from "@/ai/flows/send-sos-sms";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function SOSPanel() {
  const { settings } = useSettings();
  const { contacts } = useContacts();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleSOS = async () => {
    if (contacts.length === 0) {
      toast({
        variant: "destructive",
        title: "No Emergency Contacts",
        description: "Please add contacts on the Emergency Contacts page.",
      });
      return;
    }

    setIsSending(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const result = await sendSOSSMS({
          contacts,
          location: { latitude, longitude },
        });

        if (result.success) {
          toast({
            title: "SOS Alert Sent",
            description: result.message,
          });
        } else {
          toast({
            variant: "destructive",
            title: "SOS Failed",
            description: result.message,
          });
        }
        setIsSending(false);
      },
      async (error) => {
        console.error("Error getting location for SOS:", error);
        // Still send SOS without location
        const result = await sendSOSSMS({ contacts, location: null });
         if (result.success) {
          toast({
            title: "SOS Alert Sent",
            description: "Location could not be determined, but alert was sent.",
          });
        } else {
          toast({
            variant: "destructive",
            title: "SOS Failed",
            description: result.message,
          });
        }
        setIsSending(false);
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <Card className="overflow-hidden shadow-lg border-primary/20">
      <CardContent className="p-6 md:p-8 text-center space-y-6 bg-card">
        <div className="relative w-48 h-48 md:w-56 md:h-56 mx-auto">
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-slower"></div>
          <div className="absolute inset-2 rounded-full bg-primary/30 animate-pulse-slow"></div>
          <Button
            aria-label="Send SOS Alert"
            className="relative w-full h-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground text-4xl font-bold shadow-2xl transition-transform duration-300 hover:scale-105"
            onClick={handleSOS}
            disabled={isSending}
          >
            {isSending ? <Loader2 className="animate-spin" /> : 'SOS'}
          </Button>
        </div>
        <div className="space-y-2">
          <p className="text-muted-foreground">
            In an emergency, press the button above
            {isClient && !settings.backgroundListening ? ' or use your voice' : ''}.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
