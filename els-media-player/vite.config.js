import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/els-player-entry.js"),
      name: "ELSPlayer",
      formats: ["iife"],
      fileName: () => "ELSPlayer.js",
    },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith(".css")) {
            return "ELSPlayer.css";
          }
          return "assets/[name]-[hash][extname]";
        },
      },
    },
    outDir: "dist",
    emptyOutDir: true,
  },
});
