import { config } from 'dotenv';
config();

import '@/ai/flows/voice-keyword-sos.ts';
import '@/ai/flows/send-sos-sms.ts';
import '@/ai/flows/find-nearby-places.ts';
