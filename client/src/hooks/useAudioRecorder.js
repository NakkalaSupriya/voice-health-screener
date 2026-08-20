import { useRef, useState } from 'react';

export function useAudioRecorder(onStop) {
  const recorder = useRef(null);
  const stream = useRef(null);
  const chunks = useRef([]);
  const [recording, setRecording] = useState(false);

  const start = async () => {
    stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks.current = [];
    recorder.current = new MediaRecorder(stream.current, { mimeType: 'audio/webm' });
    recorder.current.ondataavailable = e => { if (e.data.size) chunks.current.push(e.data); };
    recorder.current.onstop = async () => {
      const blob = new Blob(chunks.current, { type: 'audio/webm' });
      await onStop(blob);
      stream.current?.getTracks().forEach(t => t.stop());
    };
    recorder.current.start();
    setRecording(true);
  };

  const stop = () => {
    if (!recorder.current || !recording) return;
    recorder.current.stop();
    setRecording(false);
  };

  return { recording, start, stop };
}
