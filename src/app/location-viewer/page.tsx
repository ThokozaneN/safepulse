// src/app/location-viewer/page.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { Loader2, MapPin } from 'lucide-react';
import PageHeader from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function LocationViewerPage() {
  const searchParams = useSearchParams();
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  const latitude = lat ? parseFloat(lat) : null;
  const longitude = lon ? parseFloat(lon) : null;

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Shared Location</CardTitle>
              <CardDescription>
                Viewing a shared location from a SafePulse user.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!latitude || !longitude ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="ml-4 text-muted-foreground">
                    Waiting for location data...
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-muted/20">
                    <div className="flex items-center text-lg">
                      <MapPin className="w-6 h-6 mr-3 text-primary" />
                       <div className="flex flex-col">
                          <span className="font-semibold">Latitude: {latitude.toFixed(6)}</span>
                          <span className="font-semibold">Longitude: {longitude.toFixed(6)}</span>
                       </div>
                    </div>
                  </div>
                  <div className="aspect-video w-full bg-muted rounded-lg overflow-hidden">
                    <iframe
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        loading="lazy"
                        allowFullScreen
                        src={`https://www.google.com/maps/embed/v1/view?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&center=${latitude},${longitude}&zoom=15`}>
                    </iframe>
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
