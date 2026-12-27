import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The SQL lab's policy, comparator and runner live in the backend and are
// imported verbatim, so the browser's instant Run and the server's Submit
// grade with exactly the same code.
const sqlShared = fileURLToPath(new URL("../backend/src/sql/shared", import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@sql-shared": sqlShared } },
  server: { fs: { allow: [".", sqlShared] } },
  // PGlite ships its own WASM + data bundle; pre-bundling would break its asset URLs.
  optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  worker: { format: "es" },
});
