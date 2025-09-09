// src/app/live-location/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Loader2, MapPin, Copy, Check, Share2 } from "lucide-react";
import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useContacts } from "@/hooks/use-contacts";

interface Location {
  latitude: number;
  longitude: number;
}

export default function LiveLocationPage() {
  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { contacts } = useContacts();

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });
        setShareUrl(
          `${window.location.origin}/location-viewer?lat=${latitude}&lon=${longitude}`
        );
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(`Unable to retrieve your location: ${err.message}`);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({
      title: "Copied to clipboard!",
      description: "You can now share your location link.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWithContacts = () => {
    if (contacts.length === 0) {
      toast({
        variant: "destructive",
        title: "No Emergency Contacts",
        description: "Please add emergency contacts in the settings to use this feature.",
      });
      return;
    }
    // In a real app, this would trigger sending the shareUrl via SMS/email
    // to the saved contacts. For this demo, we'll just show a notification.
    toast({
      title: "Location Shared!",
      description: `Your location has been sent to your ${contacts.length} emergency contact(s).`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Live Location</CardTitle>
              <CardDescription>
                Your real-time location coordinates. This page will continuously update your position.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {loading && (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="ml-4 text-muted-foreground">
                    Fetching your location...
                  </p>
                </div>
              )}
              {error && (
                <div className="text-destructive p-4 bg-destructive/10 rounded-md">
                  {error}
                </div>
              )}
              {location && (
                <div className="space-y-4">
                    <div className="p-4 border rounded-lg bg-muted/20">
                        <div className="flex items-center text-lg">
                            <MapPin className="w-6 h-6 mr-3 text-primary" />
                            <div className="flex flex-col">
                                <span className="font-semibold">Latitude: {location.latitude.toFixed(6)}</span>
                                <span className="font-semibold">Longitude: {location.longitude.toFixed(6)}</span>
                            </div>
                        </div>
                    </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Share this link to let others view your live location.
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        className="w-full p-2 border rounded-md bg-muted/50"
                      />
                      <Button onClick={handleCopyToClipboard} size="icon" variant="outline">
                        {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                      </Button>
                    </div>
                  </div>
                  <div className="pt-4 border-t">
                    <Button onClick={handleShareWithContacts} className="w-full">
                      <Share2 className="mr-2 h-4 w-4" />
                      Share with Emergency Contacts
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
