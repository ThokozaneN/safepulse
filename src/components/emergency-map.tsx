// src/components/emergency-map.tsx
"use client";

import { useState, useEffect } from "react";
import { Loader2, Map, AlertTriangle } from "lucide-react";
import { findNearbyPlaces } from "@/ai/flows/find-nearby-places";
import type { FindNearbyPlacesInput, Place, FindNearbyPlacesOutput } from "@/ai/flows/find-nearby-places";

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

interface Location {
    latitude: number;
    longitude: number;
}

export default function EmergencyMap() {
    const [location, setLocation] = useState<Location | null>(null);
    const [places, setPlaces] = useState<Place[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setLocation({ latitude, longitude });

                try {
                    const result: FindNearbyPlacesOutput = await findNearbyPlaces({
                        latitude,
                        longitude,
                        placeType: 'hospital,police',
                        radius: 5000, // 5km radius
                    });
                    setPlaces(result.places);
                    setError(null);
                } catch (e) {
                    console.error("Error finding nearby places:", e);
                    setError("Could not find nearby emergency services.");
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                setError(`Unable to retrieve your location: ${err.message}`);
                setLoading(false);
            },
            { enableHighAccuracy: true }
        );
    }, []);

    const mapSrc = location
        ? `https://www.google.com/maps/embed/v1/search?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=police,hospital&center=${location.latitude},${location.longitude}&zoom=13`
        : '';


    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Map />
                    Nearby Emergency Services
                </CardTitle>
                 <CardDescription>
                    Police stations and hospitals near your current location.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {loading && (
                    <div className="flex items-center justify-center p-8 h-64">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        <p className="ml-4 text-muted-foreground">Finding services...</p>
                    </div>
                )}
                {error && (
                    <div className="text-destructive p-4 bg-destructive/10 rounded-md h-64 flex flex-col items-center justify-center text-center">
                        <AlertTriangle className="w-8 h-8 mb-2" />
                        <p className="font-semibold">Error</p>
                        <p>{error}</p>
                    </div>
                )}
                {!loading && !error && location && (
                     <div className="aspect-video w-full bg-muted rounded-lg overflow-hidden border">
                        <iframe
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            loading="lazy"
                            allowFullScreen
                            src={mapSrc}>
                        </iframe>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
