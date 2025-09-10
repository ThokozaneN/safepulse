// src/app/community/page.tsx
"use client";

import { useState } from 'react';
import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Users, ShieldCheck, Wifi } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function CommunityPage() {
    const { toast } = useToast();
    const [isAlerting, setIsAlerting] = useState(false);

    const handleAlertCommunity = () => {
        setIsAlerting(true);
        // In a real app, this would use a backend service to find and notify nearby users.
        // For this demo, we'll just simulate it with a toast.
        setTimeout(() => {
            toast({
                title: "Community Alert Sent",
                description: "An alert has been broadcast to nearby SafePulse users.",
            });
            setIsAlerting(false);
        }, 2000);
    };

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <PageHeader />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Community Mode</CardTitle>
                            <CardDescription>
                                Alert nearby SafePulse users if you need help. Your location will be shared with them.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-center space-y-6">
                            <div className="p-6 bg-primary/10 rounded-full w-40 h-40 mx-auto flex items-center justify-center">
                                <Users className="w-24 h-24 text-primary" />
                            </div>
                            <Button
                                onClick={handleAlertCommunity}
                                disabled={isAlerting}
                                size="lg"
                                className="w-full"
                            >
                                {isAlerting ? 'Alerting...' : 'Alert Community'}
                            </Button>
                        </CardContent>
                    </Card>
                     <Alert>
                        <ShieldCheck className="h-4 w-4" />
                        <AlertTitle>How Community Mode Works</AlertTitle>
                        <AlertDescription>
                            When you trigger a community alert, we notify other SafePulse users within a certain radius. This creates a local safety net, allowing nearby people to offer assistance quickly. Only your location and a request for help are shared.
                        </AlertDescription>
                    </Alert>
                </div>
            </main>
        </div>
    );
}