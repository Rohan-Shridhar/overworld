/**
 * Frontend application configuration.
 *
 * This is a normal, source-controlled module rather than an environment file:
 * the frontend must never require secrets, and every address it talks to goes
 * through the same origin the Vite dev proxy owns.
 */
export const APP_NAME = 'Geopolitical Sandbox' as const;

/** Keep in sync with `version` in client/package.json and server/package.json. */
export const APP_VERSION = '0.1.0' as const;

/** Prefix for every HTTP API route; proxied to the API server in development. */
export const API_BASE_PATH = '/api' as const;

/** Health endpoint consumed by the architecture sheet. */
export const HEALTH_ENDPOINT = `${API_BASE_PATH}/health` as const;

/** Socket.IO mount path; proxied (including websockets) to the API server. */
export const SOCKET_PATH = '/socket.io' as const;

/** How often the health report is re-fetched while the page is open. */
export const HEALTH_POLL_INTERVAL_MS = 30_000;

/** How long a command block shows its copied confirmation. */
export const COPY_FEEDBACK_DURATION_MS = 2_000;

/** Event names emitted by the API server. */
export const SOCKET_EVENTS = {
  SYSTEM_HELLO: 'system:hello',
} as const;
