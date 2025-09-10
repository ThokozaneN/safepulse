// src/ai/flows/find-nearby-places.ts
'use server';
/**
 * @fileOverview Implements a flow to find nearby places using Google Maps.
 *
 * This file exports:
 * - `findNearbyPlaces`: An async function that finds nearby places.
 * - `FindNearbyPlacesInput`: The input type for the findNearbyPlaces function.
 * - `FindNearbyPlacesOutput`: The output type for the findNearbyPlaces function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindNearbyPlacesInputSchema = z.object({
  latitude: z.number().describe('The latitude of the user.'),
  longitude: z.number().describe('The longitude of the user.'),
  placeType: z.string().describe('The type of place to search for (e.g., hospital, police).'),
  radius: z.number().describe('The search radius in meters.'),
});
export type FindNearbyPlacesInput = z.infer<typeof FindNearbyPlacesInputSchema>;

export const PlaceSchema = z.object({
  name: z.string().describe('The name of the place.'),
  address: z.string().describe('The address of the place.'),
  latitude: z.number().describe('The latitude of the place.'),
  longitude: z.number().describe('The longitude of the place.'),
});
export type Place = z.infer<typeof PlaceSchema>;

const FindNearbyPlacesOutputSchema = z.object({
  places: z.array(PlaceSchema).describe('A list of nearby places.'),
});
export type FindNearbyPlacesOutput = z.infer<typeof FindNearbyPlacesOutputSchema>;

export async function findNearbyPlaces(
  input: FindNearbyPlacesInput
): Promise<FindNearbyPlacesOutput> {
  return findNearbyPlacesFlow(input);
}

const findNearbyPlacesFlow = ai.defineFlow(
  {
    name: 'findNearbyPlacesFlow',
    inputSchema: FindNearbyPlacesInputSchema,
    outputSchema: FindNearbyPlacesOutputSchema,
  },
  async (input) => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      throw new Error("Google Maps API key is not configured.");
    }
    
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${input.latitude},${input.longitude}&radius=${input.radius}&type=${input.placeType}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Google Places API Error: ${data.status} - ${data.error_message || ''}`);
      }

      const places = data.results.map((result: any) => ({
        name: result.name,
        address: result.vicinity,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
      }));

      return { places };
    } catch (error) {
      console.error("Failed to fetch from Google Places API", error);
      throw new Error("Could not retrieve nearby places.");
    }
  }
);
