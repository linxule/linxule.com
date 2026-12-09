import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig(({ mode }) => ({
  assetsDirectory: mode === "mcp" || mode === "mcp-local" ? undefined : "./_site",
  uploadSourceMaps: true,
}));
