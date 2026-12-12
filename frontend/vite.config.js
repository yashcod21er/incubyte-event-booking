import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    // Same origin as the API, so jsdom does not send CORS preflights.
    environmentOptions: { jsdom: { url: "http://localhost:5000" } },
    setupFiles: "./src/test/setup.js",
    restoreMocks: true,
    env: {
      TZ: "Asia/Kolkata",
      VITE_API_URL: "http://localhost:5000/api",
    },
  },
});
