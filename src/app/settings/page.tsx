// src/app/settings/page.tsx
"use client";

import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/use-settings";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { settings, setSettings } = useSettings();
  const { toast } = useToast();

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPin = e.target.value.replace(/\D/g, '').slice(0, 4);
    setSettings({ ...settings, pin: newPin });
  }

  const handleSavePin = () => {
    if (settings.pin && settings.pin.length === 4) {
      toast({
        title: "PIN Saved",
        description: "Your new PIN for scheduled check-ins has been saved.",
      });
    } else {
       toast({
        variant: "destructive",
        title: "Invalid PIN",
        description: "Please enter a 4-digit PIN.",
      });
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>App Settings</CardTitle>
              <CardDescription>
                Manage your SafePulse application settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2 p-4 border rounded-lg">
                <div className="space-y-0.5">
                  <Label htmlFor="background-listening" className="text-base">
                    Background Listening
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Allow the app to listen for the keyword in the background.
                  </p>
                </div>
                <Switch
                  id="background-listening"
                  checked={settings.backgroundListening}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, backgroundListening: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="keyword" className="text-base">
                  SOS Keyword
                </Label>
                <Input
                  id="keyword"
                  value={settings.keyword}
                  onChange={(e) =>
                    setSettings({ ...settings, keyword: e.target.value })
                  }
                  placeholder="e.g., help"
                />
                <p className="text-sm text-muted-foreground">
                  The voice keyword to trigger an SOS alert.
                </p>
              </div>

              <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Heads up!</AlertTitle>
                <AlertDescription>
                  For background listening to work, this browser tab must remain open. The feature will be most reliable when the tab is active.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><KeyRound className="w-5 h-5"/> Security PIN</CardTitle>
              <CardDescription>
                Set a 4-digit PIN to cancel scheduled check-ins. Keep this PIN memorable but secure.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pin">Check-in PIN</Label>
                <div className="flex gap-2">
                  <Input
                    id="pin"
                    type="password"
                    maxLength={4}
                    value={settings.pin || ''}
                    onChange={handlePinChange}
                    placeholder="e.g., 1234"
                  />
                  <Button onClick={handleSavePin}>Save PIN</Button>
                </div>
                 <p className="text-sm text-muted-foreground">
                  This PIN is required to stop a scheduled check-in from sending an alert.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
