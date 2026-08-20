import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 3001),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  openaiApiKey: process.env.OPENAI_API_KEY,
  sttModel: process.env.OPENAI_STT_MODEL || 'gpt-4o-mini-transcribe',
  llmModel: process.env.OPENAI_LLM_MODEL || 'gpt-4o-mini',
  ttsModel: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
  ttsVoice: process.env.OPENAI_TTS_VOICE || 'alloy'
};

if (!env.openaiApiKey) console.warn('OPENAI_API_KEY is not set. API calls will fail until it is configured.');
