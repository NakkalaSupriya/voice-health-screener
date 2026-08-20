import OpenAI from 'openai';
import { toFile } from 'openai/uploads';
import { env } from '../config/env.js';

const openai = new OpenAI({ apiKey: env.openaiApiKey });

export async function transcribeAudio(base64Audio, mimeType = 'audio/webm') {
  const buffer = Buffer.from(base64Audio, 'base64');
  if (!buffer.length) return '';

  const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('ogg') ? 'ogg' : 'webm';
  const file = await toFile(buffer, `turn.${ext}`, { type: mimeType });
  const result = await openai.audio.transcriptions.create({
    file,
    model: env.sttModel,
    prompt: 'Health intake conversation. Preserve names, symptoms, duration, severity, and related symptoms accurately.'
  });
  return (result.text || '').trim();
}
