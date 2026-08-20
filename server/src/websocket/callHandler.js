import { WebSocketServer } from 'ws';
import { transcribeAudio } from '../services/sttService.js';
import { getAIResponse, generateGreeting } from '../services/llmService.js';
import { textToSpeech } from '../services/ttsService.js';
import { generateHealthReport } from '../services/reportService.js';

function send(ws, event, data = {}) {
  ws.send(JSON.stringify({ event, ...data }));
}

export function setupCallWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    const session = {
      history: [],
      audioParts: [],
      processing: false,
      started: false
    };

    ws.on('message', async (raw, isBinary) => {
      try {
        if (isBinary) {
          session.audioParts.push(Buffer.from(raw));
          return;
        }

        const payload = JSON.parse(raw.toString());

        if (payload.event === 'START_CALL') {
          session.history = [];
          session.audioParts = [];
          session.started = true;
          send(ws, 'STATUS', { data: 'CONNECTED' });

          const greeting = await generateGreeting();
          session.history.push({ role: 'assistant', content: greeting });
          send(ws, 'AGENT_TEXT', { text: greeting });
          send(ws, 'AGENT_AUDIO', { audio: await textToSpeech(greeting) });
          send(ws, 'STATUS', { data: 'LISTENING' });
          return;
        }

        if (payload.event === 'AUDIO_CHUNK') {
          if (!session.started || session.processing) return;
          if (payload.data) session.audioParts.push(Buffer.from(payload.data, 'base64'));
          return;
        }

        if (payload.event === 'PROCESS_TURN') {
          if (!session.started || session.processing) return;
          session.processing = true;
          send(ws, 'STATUS', { data: 'THINKING' });

          const audio = Buffer.concat(session.audioParts);
          session.audioParts = [];
          const transcript = await transcribeAudio(audio.toString('base64'), payload.mimeType || 'audio/webm');

          if (!transcript) {
            send(ws, 'STATUS', { data: 'LISTENING' });
            send(ws, 'ERROR', { message: 'I could not hear a useful response. Please try again.' });
            session.processing = false;
            return;
          }

          session.history.push({ role: 'user', content: transcript });
          send(ws, 'TRANSCRIPT_UPDATE', { role: 'user', text: transcript });

          const reply = await getAIResponse(session.history);
          session.history.push({ role: 'assistant', content: reply });
          send(ws, 'AGENT_TEXT', { text: reply });

          send(ws, 'STATUS', { data: 'SPEAKING' });
          send(ws, 'AGENT_AUDIO', { audio: await textToSpeech(reply) });
          send(ws, 'STATUS', { data: 'LISTENING' });
          session.processing = false;
          return;
        }

        if (payload.event === 'END_CALL') {
          session.started = false;
          send(ws, 'STATUS', { data: 'REPORTING' });
          const report = await generateHealthReport(session.history);
          send(ws, 'FINAL_REPORT', { report });
          send(ws, 'CALL_ENDED');
          return;
        }
      } catch (error) {
        console.error(error);
        session.processing = false;
        send(ws, 'ERROR', { message: 'Something went wrong while processing the turn. You can try again.' });
        send(ws, 'STATUS', { data: 'LISTENING' });
      }
    });
  });
}
