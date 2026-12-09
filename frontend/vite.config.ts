import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const codespacesHost = process.env.CODESPACE_NAME && process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN
  ? `${process.env.CODESPACE_NAME}-5173.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`
  : undefined;

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ["terminal.local", ...(codespacesHost ? [codespacesHost] : [])],
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    clearMocks: true,
  },
});
