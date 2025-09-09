// src/ai/flows/voice-keyword-sos.ts
'use server';

/**
 * @fileOverview Implements the Voice Keyword SOS feature, which allows users to send an SOS by saying a predefined keyword.
 *
 * This file exports:
 * - `voiceKeywordSOS`: An async function that processes the voice input and triggers an SOS alert if a keyword is detected.
 * - `VoiceKeywordSOSInput`: The input type for the voiceKeywordSOS function.
 * - `VoiceKeywordSOSOutput`: The output type for the voiceKeywordSOS function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceKeywordSOSInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The audio data URI containing the user's voice input. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  keyword: z.string().optional().default('help'),
});
export type VoiceKeywordSOSInput = z.infer<typeof VoiceKeywordSOSInputSchema>;

const VoiceKeywordSOSOutputSchema = z.object({
  sosTriggered: z
    .boolean()
    .describe(
      'Indicates whether an SOS alert should be triggered based on the voice input analysis.'
    ),
  reason: z
    .string()
    .describe(
      'A brief explanation of why the SOS alert was triggered or not triggered.'
    ),
});
export type VoiceKeywordSOSOutput = z.infer<typeof VoiceKeywordSOSOutputSchema>;

export async function voiceKeywordSOS(input: VoiceKeywordSOSInput): Promise<VoiceKeywordSOSOutput> {
  return voiceKeywordSOSFlow(input);
}

const voiceAnalysisPrompt = ai.definePrompt({
  name: 'voiceAnalysisPrompt',
  input: {schema: VoiceKeywordSOSInputSchema},
  output: {schema: VoiceKeywordSOSOutputSchema},
  prompt: `You are an AI assistant designed to analyze audio and determine if an SOS alert needs to be triggered.

  Analyze the provided audio data for the presence of a distress keyword (the keyword is '{{keyword}}') or any indication of distress in the user's voice tone or background audio content.

  Consider the following factors:
  - Presence of the keyword:  If the keyword '{{keyword}}' is clearly spoken, it is a strong indicator of distress.
  - Tone of voice:  A panicked, fearful, or strained tone of voice suggests an emergency.
  - Background noise: Sounds of violence, shouting, or other alarming noises can indicate an emergency situation.

  Based on your analysis, determine whether an SOS alert should be triggered.

  Audio data: {{media url=audioDataUri}}

  Output a JSON object with the following structure:
  {
    "sosTriggered": true or false,
    "reason": "A brief explanation of why the SOS alert was triggered or not triggered."
  }

  If sosTriggered is true, make sure to include as much detail as possible, because it will be sent to law enforcement.
  `,
});

const voiceKeywordSOSFlow = ai.defineFlow(
  {
    name: 'voiceKeywordSOSFlow',
    inputSchema: VoiceKeywordSOSInputSchema,
    outputSchema: VoiceKeywordSOSOutputSchema,
  },
  async input => {
    const {output} = await voiceAnalysisPrompt(input);
    return output!;
  }
);
