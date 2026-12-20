import { defineWranglerConfig } from "wrangler/experimental-config"

export default defineWranglerConfig({
  rules: [
    {
      type: "Text",
      fallthrough: true,
      globs: ["**/*.mustache"],
    },
  ],
  uploadSourceMaps: false,
  dev: { ip: "localhost" },
  assetsDirectory: "./public",
})
