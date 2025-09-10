'use server';
/**
 * @fileOverview Implements a flow to send an SOS SMS to emergency contacts.
 *
 * This file exports:
 * - `sendSOSSMS`: An async function that sends an SOS message.
 * - `SendSOSSMSInput`: The input type for the sendSOSSMS function.
 * - `SendSOSSMSOutput`: The output type for the sendSOSSMS function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SendSOSSMSInputSchema = z.object({
  contacts: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      phone: z.string(),
    })
  ).describe('A list of emergency contacts to notify.'),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }).nullable().describe('The user\'s current location.'),
});
export type SendSOSSMSInput = z.infer<typeof SendSOSSMSInputSchema>;

const SendSOSSMSOutputSchema = z.object({
  success: z.boolean().describe('Whether the SMS was sent successfully.'),
  message: z.string().describe('A message indicating the result of the operation.'),
});
export type SendSOSSMSOutput = z.infer<typeof SendSOSSMSOutputSchema>;

export async function sendSOSSMS(
  input: SendSOSSMSInput
): Promise<SendSOSSMSOutput> {
  return sendSOSSMSFlow(input);
}

const sendSOSSMSFlow = ai.defineFlow(
  {
    name: 'sendSOSSMSFlow',
    inputSchema: SendSOSSMSInputSchema,
    outputSchema: SendSOSSMSOutputSchema,
  },
  async (input) => {
    console.log('SOS triggered. Input:', input);
    if (input.contacts.length === 0) {
      return {
        success: false,
        message: 'No emergency contacts are configured.',
      };
    }

    const locationUrl = input.location
      ? `https://www.google.com/maps?q=${input.location.latitude},${input.location.longitude}`
      : 'Location not available';

    const message = `SOS Alert! I need help. My current location is: ${locationUrl}`;

    // In a real application, you would integrate with an SMS gateway like Twilio here.
    // For this demo, we will just log the action to the console.
    console.log(`Simulating sending SMS to ${input.contacts.length} contact(s).`);
    input.contacts.forEach(contact => {
        console.log(`Message to ${contact.name} (${contact.phone}): ${message}`);
    });

    return {
      success: true,
      message: `SOS alert sent to ${input.contacts.length} emergency contact(s).`,
    };
  }
);
