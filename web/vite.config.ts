import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, /api/rpc is forwarded to the public Onyx RPC so the browser
// never makes a cross-origin request. In production the same path is served by
// the Vercel function in api/rpc.js.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/rpc": {
        target: "https://rpc.onyx.testnets.gno.land",
        changeOrigin: true,
        rewrite: () => "/",
      },
    },
  },
});
