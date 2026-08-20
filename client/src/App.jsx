import { useEffect, useRef, useState } from 'react';
import { useWebSocket } from './hooks/useWebSocket.js';
import { useAudioRecorder } from './hooks/useAudioRecorder.js';
import CallControls from './components/CallControls.jsx';
import HealthReport from './components/HealthReport.jsx';

export default function App() {
  const { ws, connected, connect, send } = useWebSocket();
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState('IDLE');
  const [messages, setMessages] = useState([]);
  const [report, setReport] = useState(null);
  const audio = useRef(new Audio());

  const recorder = useAudioRecorder(async blob => {
    const data = await blob.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(data)));
    send({ event: 'AUDIO_CHUNK', data: base64, mimeType: blob.type });
    send({ event: 'PROCESS_TURN', mimeType: blob.type });
  });

  useEffect(() => {
    if (!ws.current) return;
    const socket = ws.current;
    socket.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.event === 'STATUS') setStatus(msg.data);
      if (msg.event === 'TRANSCRIPT_UPDATE') setMessages(m => [...m, { role: 'user', text: msg.text }]);
      if (msg.event === 'AGENT_TEXT') setMessages(m => [...m, { role: 'assistant', text: msg.text }]);
      if (msg.event === 'AGENT_AUDIO') {
        audio.current.src = `data:audio/mp3;base64,${msg.audio}`;
        audio.current.play().catch(() => {});
      }
      if (msg.event === 'FINAL_REPORT') setReport(msg.report);
      if (msg.event === 'CALL_ENDED') { setActive(false); setStatus('ENDED'); }
      if (msg.event === 'ERROR') setMessages(m => [...m, { role: 'error', text: msg.message }]);
    };
    return () => { socket.onmessage = null; };
  }, [ws.current, connected]);

  const startCall = async () => {
    setReport(null); setMessages([]);
    await connect();
    send({ event: 'START_CALL' });
    setActive(true);
  };

  const endCall = () => send({ event: 'END_CALL' });

  return <main>
    <header><div><p className="eyebrow">AI VOICE INTAKE</p><h1>Health Screener</h1><p className="sub">A simple conversational intake assistant in English or Hindi.</p></div><div className="status"><i /> {status}</div></header>
    <section className="callCard">
      <div className="orb">{active ? '🎧' : '🩺'}</div>
      <h2>{active ? 'Live intake' : 'Ready to screen'}</h2>
      <p>{active ? 'Press Speak, answer naturally, then stop to send your turn.' : 'Start a call to begin.'}</p>
      <CallControls active={active} recording={recorder.recording} onStart={startCall} onEnd={endCall} onRecordStart={recorder.start} onRecordStop={recorder.stop} />
    </section>
    <section className="conversation"><h2>Conversation</h2>{messages.length === 0 && <p className="muted">Your conversation will appear here.</p>}{messages.map((m,i)=><div key={i} className={`bubble ${m.role}`}><b>{m.role === 'user' ? 'You' : m.role === 'assistant' ? 'AI' : 'System'}</b><span>{m.text}</span></div>)}</section>
    <HealthReport report={report} />
    <footer>Demo only • Not a diagnostic tool</footer>
  </main>;
}
