// src/app/medical-profile/page.tsx
"use client";

import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMedicalProfile } from "@/hooks/use-medical-profile";
import { useToast } from "@/hooks/use-toast";
import { Save, HeartPulse } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function MedicalProfilePage() {
  const { profile, setProfile } = useMedicalProfile();
  const { toast } = useToast();

  const handleSave = () => {
    setProfile(profile); // The hook handles saving to localStorage
    toast({
      title: "Profile Saved",
      description: "Your medical profile has been updated.",
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HeartPulse /> Medical Profile
              </CardTitle>
              <CardDescription>
                This information can be vital for emergency responders. It is stored securely on your device.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    placeholder="e.g., Jane Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bloodType">Blood Type</Label>
                  <Input
                    id="bloodType"
                    value={profile.bloodType}
                    onChange={(e) => setProfile({ ...profile, bloodType: e.target.value })}
                    placeholder="e.g., O+"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="allergies">Allergies</Label>
                <Textarea
                  id="allergies"
                  value={profile.allergies}
                  onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
                  placeholder="e.g., Penicillin, Peanuts"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="conditions">Medical Conditions</Label>
                <Textarea
                  id="conditions"
                  value={profile.medicalConditions}
                  onChange={(e) => setProfile({ ...profile, medicalConditions: e.target.value })}
                  placeholder="e.g., Asthma, Diabetes"
                  rows={3}
                />
              </div>

               <div className="space-y-2">
                <Label htmlFor="medications">Current Medications</Label>
                <Textarea
                  id="medications"
                  value={profile.medications}
                  onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
                  placeholder="e.g., Ventolin Inhaler, Metformin"
                  rows={3}
                />
              </div>
              
              <Button onClick={handleSave} className="w-full">
                <Save className="mr-2" />
                Save Profile
              </Button>
            </CardContent>
          </Card>

           <Alert variant="destructive">
              <AlertTitle>Privacy Notice</AlertTitle>
              <AlertDescription>
                Your medical information is only stored locally on this device and is not uploaded to any server. It will only be accessible from this browser.
              </AlertDescription>
          </Alert>
        </div>
      </main>
    </div>
  );
}
