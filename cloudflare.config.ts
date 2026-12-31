import { bindings, defineConfig } from "cf/config"

export default defineConfig({
  worker: {
    name: "daxduckdex",
    compatibilityDate: "2026-10-06",
    entrypoint: "src/index.js",
    assets: {
      runWorkerFirst: [
        "/*",
        "!/api-old/*",
        "!/css/*",
        "!/img/*",
        "!/js/*",
        "!/favicondex.ico",
        "!/holiday_logos.json",
      ],
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      issues: { enabled: true },
    },
    env: {
      DB: bindings.d1({
        name: "daxduckdex",
        id: "0cd7fbba-65ae-4b1e-801f-fec18b9c8c0a",
        dev: { remote: true },
      }),
      ASSETS: bindings.assets(),
    },
  },
})
