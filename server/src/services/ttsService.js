import OpenAI from 'openai';
import { env } from '../config/env.js';

const openai = new OpenAI({ apiKey: env.openaiApiKey });

export async function textToSpeech(text) {
  const response = await openai.audio.speech.create({
    model: env.ttsModel,
    voice: env.ttsVoice,
    input: text,
    response_format: 'mp3'
  });
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer).toString('base64');
}
