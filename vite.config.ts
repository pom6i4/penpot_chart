import { defineConfig } from "vite";
import { resolve } from "path";

function normalizeBase(raw?: string): string {
  const trimmed = (raw || "/").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLead = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

const pluginBase = normalizeBase(process.env.PLUGIN_BASE);

// Two separate builds: UI (standard) and Plugin (lib/iife, no code-splitting)
export default defineConfig(() => {
  // Plugin sandbox build — single self-contained IIFE file
  if (process.env.BUILD_TARGET === "plugin") {
    return {
      define: {
        __PLUGIN_BASE__: JSON.stringify(pluginBase),
      },
      build: {
        lib: {
          entry: resolve(__dirname, "src/plugin.ts"),
          name: "PenpotChart",
          fileName: () => "plugin.js",
          formats: ["iife"],
        },
        outDir: "dist",
        emptyOutDir: false,
      },
    };
  }

  // UI build — standard HTML entry
  return {
    base: "./",
    build: {
      rollupOptions: {
        input: {
          index: "./index.html",
        },
        output: {
          entryFileNames: "[name].js",
        },
      },
    },
    preview: {
      port: 4401,
      cors: true,
    },
  };
});
