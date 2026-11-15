import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

import { API_BASE_PATH, SOCKET_PATH } from "./src/config/app.config.ts"
import { CLIENT_DEV_PORT, SERVER_ORIGIN } from "./src/config/dev-server.config.ts"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: CLIENT_DEV_PORT,
    strictPort: false,
    proxy: {
      [API_BASE_PATH]: {
        target: SERVER_ORIGIN,
        changeOrigin: true,
      },
      [SOCKET_PATH]: {
        target: SERVER_ORIGIN,
        changeOrigin: true,
        ws: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
    restoreMocks: true,
  },
})
