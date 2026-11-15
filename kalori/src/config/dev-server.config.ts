/**
 * Local development addresses shared by vite.config.ts.
 *
 * Documented constants, not environment variables: the API always listens on
 * port 5000 in local development and the browser only ever talks to the dev
 * server, which proxies /api and /socket.io onwards.
 */
export const SERVER_PORT = 5000 as const;

export const SERVER_ORIGIN = `http://localhost:${SERVER_PORT}` as const;

export const CLIENT_DEV_PORT = 5173 as const;
