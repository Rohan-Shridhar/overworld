import { io, type Socket } from 'socket.io-client';
import { SOCKET_PATH } from '@/config/app.config';

/**
 * Creates a Socket.IO client for the current origin.
 *
 * No host is hardcoded: the dev server proxies `/socket.io` (including the
 * websocket upgrade) to the API, and production serves both from one origin.
 */
export function createSocketClient(): Socket {
  return io({
    path: SOCKET_PATH,
    transports: ['websocket', 'polling'],
    autoConnect: false,
    reconnectionDelay: 1_000,
    reconnectionDelayMax: 5_000,
  });
}
