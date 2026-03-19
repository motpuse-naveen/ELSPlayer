import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig(({ mode }) => {
  const isDebug = mode === "debug";

  return {
    build: {
      lib: {
        entry: resolve(__dirname, "src/els-player-entry.js"),
        name: "ELSPlayer",
        formats: ["iife"],
        fileName: () =>
          isDebug ? "els-media-player.js" : "els-media-player.min.js",
      },
      cssCodeSplit: false,
      minify: isDebug ? false : "esbuild",
      sourcemap: isDebug,
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            if (assetInfo.name && assetInfo.name.endsWith(".css")) {
              return isDebug
                ? "els-media-player.css"
                : "els-media-player.min.css";
            }
            return "assets/[name]-[hash][extname]";
          },
        },
      },
      outDir: "dist",
      // Keep minified build artifacts when running debug build next.
      emptyOutDir: !isDebug,
      copyPublicDir: false,
    },
  };
});
