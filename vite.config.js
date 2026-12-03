import { svelte } from "@sveltejs/vite-plugin-svelte"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [svelte()],
  // Reachable from CodeSandbox's preview proxy
  server: { host: true, port: 5173, allowedHosts: [".csb.app"] },
})
