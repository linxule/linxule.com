import { bindings, triggers } from "cf/config";

export function mcpWorker(local: boolean) {
  return {
    name: local ? "linxule-mcp-local" : "linxule-mcp",
    entrypoint: "mcp/worker.mjs",
    compatibilityDate: "2026-11-22",
    workersDev: false,
    previewUrls: false,
    observability: { enabled: true, traces: { enabled: true } },
    triggers: local ? [] : [
      triggers.fetch({ pattern: "linxule.com/mcp", zone: "linxule.com" }),
      triggers.fetch({ pattern: "linxule.com/mcp/*", zone: "linxule.com" }),
    ],
    env: {
      ALLOWED_HOSTS: bindings.text(local ? "127.0.0.1:8788" : "linxule.com"),
      SITE_ORIGIN: bindings.text("https://linxule.com"),
      MCP_ENABLED: bindings.text("1"),
      ...(!local && { SITE: bindings.worker({ worker: "linxule-com" }) }),
    },
  };
}
