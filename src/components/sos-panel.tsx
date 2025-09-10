
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSettings } from "@/hooks/use-settings";

export default function SOSPanel() {
  const { settings } = useSettings();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <Card className="overflow-hidden shadow-lg">
      <CardContent className="p-6 md:p-8 text-center space-y-6 bg-card">
        <div className="relative w-48 h-48 md:w-56 md:h-56 mx-auto">
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-slow"></div>
          <div className="absolute inset-2 rounded-full bg-primary/30 animate-pulse-slower"></div>
          <Button
            aria-label="Send SOS Alert"
            className="relative w-full h-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground text-4xl font-bold shadow-2xl transition-transform duration-300 hover:scale-105"
          >
            SOS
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
