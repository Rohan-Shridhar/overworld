import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { SOCKET_EVENTS } from '@/config/app.config';
import { createSocketClient } from '@/lib/socket';
import type { RealtimeStatus, SystemHelloPayload } from '@/types/health';

export interface SocketConnection {
  status: RealtimeStatus;
  socketId: string | null;
  serverTime: string | null;
  version: string | null;
}

/**
 * Owns one Socket.IO connection for the lifetime of the calling component and
 * reports its transport state, so the architecture sheet can show realtime
 * readiness rather than a hardcoded label.
 */
export function useSocketConnection(): SocketConnection {
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState<RealtimeStatus>(
    import.meta.env.DEV ? 'connecting' : 'disconnected',
  );
  const [hello, setHello] = useState<SystemHelloPayload | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const socket = createSocketClient();
    socketRef.current = socket;

    socket.on('connect', () => setStatus('connected'));
    socket.on('disconnect', () => setStatus('disconnected'));
    socket.on('connect_error', () => setStatus('disconnected'));

    socket.on(SOCKET_EVENTS.SYSTEM_HELLO, (payload: SystemHelloPayload) => {
      setHello(payload);
    });

    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  return {
    status,
    socketId: hello?.socketId ?? null,
    serverTime: hello?.serverTime ?? null,
    version: hello?.version ?? null,
  };
}
