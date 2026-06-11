import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Vite proxy config — dev server routes all API calls
 * to the correct backend service without CORS issues.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Auth Gateway
      "/auth": {
        target: "http://localhost:9000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth/, ""),
      },
      // Central OMS — REST
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      // Central OMS — WebSocket
      "/ws": {
        target: "ws://localhost:8000",
        ws: true,
        changeOrigin: true,
      },
      // Strategy Automation
      "/sb": {
        target: "http://localhost:8080",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/sb/, ""),
      },
    },
  },
});
