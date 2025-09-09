// src/app/settings/page.tsx
"use client";

import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/use-settings";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function SettingsPage() {
  const { settings, setSettings } = useSettings();

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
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
        </div>
      </main>
    </div>
  );
}
