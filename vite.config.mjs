import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react({
      include: /\.(j|t)sx?$/,
    }),
  ],
  esbuild: {
    loader: "jsx",
    include: /src\/.*\.jsx?$/,
    exclude: [],
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        ".js": "jsx",
      },
    },
  },
  server: {
    port: 3000,
    // Match the same-origin Vercel function when running npm run dev.
    proxy: { "/api/v1": "http://127.0.0.1:4000" },
  },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash]-v2.js",
        chunkFileNames: "assets/[name]-[hash]-v2.js",
        assetFileNames: "assets/[name]-[hash]-v2.[ext]",
      },
    },
  },
});
