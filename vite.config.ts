import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  base: "/",
  clearScreen: false,
  logLevel: "info",
  plugins: [react()],
  optimizeDeps: {
    include: ["lucide-react"],
    exclude: ["@azure/msal-browser", "@azure/msal-react"],
    force: true,
  },
  server: {
    watch: {
      usePolling: true,
    },
    // proxy: {
    //   "/api": {
    //     target:
    //       "https://wa-api-emassist-dev02-b0emcpgbgfb0hyfe.southcentralus-01.azurewebsites.net",
    //     changeOrigin: true,
    //     secure: false,
    //   },
    // },
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
    rollupOptions: {
      external: ["canvg"],
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks(id) {
          if (id.includes("lucide-react")) return "vendor-lucide";
          if (id.includes("@mantine")) return "vendor-mantine";
          if (id.includes("msal")) return "vendor-msal";
        },
      },
    },
  },
  resolve: {
    alias: {
      jspdf: path.resolve(__dirname, "node_modules/jspdf/dist/jspdf.umd.js"),
    },
  },
});
