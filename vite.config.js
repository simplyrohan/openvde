import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";
import { viteStaticCopy } from "vite-plugin-static-copy";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

import process from "node:process";

const host = process.env.TAURI_DEV_HOST;

function getPyodideCopyPlugin() {
  const pyodideDir = dirname(fileURLToPath(import.meta.resolve("pyodide")));
  return viteStaticCopy({
    targets: [
      {
        src: `${pyodideDir}/*.{js,mjs,wasm,zip,json}`,
        dest: "assets/pyodide",
        rename: { stripBase: true },
      },
    ],
  });
}
// https://vite.dev/config/
export default defineConfig(() => ({
  optimizeDeps: {
    exclude: ["pyodide"],
  },
  plugins: [sveltekit(), getPyodideCopyPlugin()],

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || "127.0.0.1",
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
}));
