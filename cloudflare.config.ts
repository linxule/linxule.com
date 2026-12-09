import { bindings, defineConfig } from "cf/config";
import { mcpWorker } from "./mcp/config.ts";

export default defineConfig(({ mode }) => {
  if (mode === "mcp" || mode === "mcp-local") {
    return { worker: mcpWorker(mode === "mcp-local") };
  }
  const preview = mode === "preview";
  return {
    worker: {
      name: preview ? "linxule-com-preview" : "linxule-com",
      entrypoint: "worker.ts",
      compatibilityDate: "2026-11-22",
      workersDev: preview,
      previewUrls: false,
      domains: preview ? [] : ["linxule.com", "www.linxule.com"],
      observability: { enabled: true, traces: { enabled: true } },
      env: { ASSETS: bindings.assets() },
      assets: {
        htmlHandling: "drop-trailing-slash",
        notFoundHandling: "404-page",
        runWorkerFirst: [
          "/*",
          "!/assets/css/*",
          "!/assets/fonts/*",
          "!/assets/images/*",
          "!/assets/js/*",
          "!/assets/og-cards/*",
          "!/assets/paper/*",
          "!/assets/slides/*",
          "!/assets/textures/*",
          "!/writing/attachments/*",
          "!/pagefind/*",
        ],
      },
    },
  };
});
