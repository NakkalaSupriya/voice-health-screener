import { useEffect, useRef, useState } from 'react';

export function useWebSocket() {
  const ws = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => () => ws.current?.close(), []);

  const connect = () => new Promise((resolve, reject) => {
    const socket = new WebSocket(import.meta.env.VITE_WS_URL || 'ws://localhost:3001');
    socket.onopen = () => { ws.current = socket; setConnected(true); resolve(socket); };
    socket.onerror = reject;
    socket.onclose = () => setConnected(false);
  });

  const send = payload => ws.current?.send(JSON.stringify(payload));
  return { ws, connected, connect, send };
}
