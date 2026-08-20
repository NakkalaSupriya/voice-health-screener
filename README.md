# Voice Health Screener

A take-home-ready, JavaScript/TypeScript-stack voice health intake web app.

## Stack
- React + Vite frontend
- Node.js + Express backend
- `ws` WebSocket transport
- OpenAI APIs for STT, conversational LLM, TTS, and structured report generation
- No Python or other backend language

The app uses a push-to-talk turn model: the browser captures a user turn, sends the audio over WebSocket, the Node backend transcribes it, sends the transcript plus session history to the LLM, synthesizes the response to speech, and streams the result back. This matches the assignment's explicitly acceptable "user speaks their turn → processing → AI audio" approach.

## Setup

Requirements: Node.js 20+, npm, Chrome/Edge/Firefox with microphone support.

1. Copy `server/.env.example` to `server/.env`.
2. Add `OPENAI_API_KEY`.
3. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
4. Start backend:
   ```bash
   cd server
   npm run dev
   ```
5. Start frontend in a second terminal:
   ```bash
   cd client
   npm run dev
   ```
6. Open `http://localhost:5173` and allow microphone access.

## Pipeline

Browser MediaRecorder → WebSocket `AUDIO_CHUNK` → Node/OpenAI STT → conversation state → OpenAI LLM → OpenAI TTS → WebSocket `AGENT_AUDIO` → browser playback.

At `END_CALL`, the full transcript is sent to the report generator, which returns a structured JSON report. Empty/short calls are handled as `INCOMPLETE`.

## WebSocket events

Client → server:
- `START_CALL`
- `AUDIO_CHUNK`
- `END_CALL`

Server → client:
- `STATUS`
- `TRANSCRIPT_UPDATE`
- `AGENT_TEXT`
- `AGENT_AUDIO`
- `FINAL_REPORT`
- `ERROR`

## Scope / safety

This is a demonstration intake assistant, not a diagnostic system. The agent should not diagnose, prescribe, or replace professional medical care. Red-flag language is presented as a follow-up flag, not a diagnosis.

## Improvements with more time
- True streaming STT/TTS and interruption/barge-in
- Voice activity detection and silence/noise handling
- Persistent session store
- Authentication/rate limiting
- Schema validation with Zod
- Better audio codec normalization and observability/latency metrics
