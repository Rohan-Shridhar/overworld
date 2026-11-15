/** Mirrors the payload returned by `GET /api/health` on the API server. */

export type HealthDetail = 'summary' | 'full';

export type SystemStatus = 'ok' | 'degraded';

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnecting' | 'disconnected';

export type ServiceState = 'ok' | 'degraded' | 'pending' | 'unknown';

export type RealtimeStatus = 'connected' | 'connecting' | 'disconnected';

export interface HealthReport {
  status: SystemStatus;
  app: {
    name: string;
    version: string;
    environment: string;
    startedAt: string;
  };
  uptimeSeconds: number;
  database: {
    status: DatabaseStatus;
    connected: boolean;
    latencyMs: number | null;
    scenarioCount: number | null;
    databaseName: string | null;
    lastError: string | null;
  };
  realtime: {
    transport: 'socket.io';
    path: string;
    connectedClients: number;
  };
  checkedAt: string;
}

export interface SystemHelloPayload {
  socketId: string;
  serverTime: string;
  version: string;
}
