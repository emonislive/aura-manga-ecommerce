import { defineConfig, minimalPreset } from "@vite-pwa/assets-generator/config";

export default defineConfig({
  preset: {
    ...minimalPreset,
    png: {
      compressionLevel: 9,
      quality: 92,
    },
    assets: [
      {
        name: "pwa-192x192",
        src: "pwa-icon-source.svg",
        resize: [192],
      },
      {
        name: "pwa-512x512",
        src: "pwa-icon-source.svg",
        resize: [512],
      },
      {
        name: "pwa-maskable-512x512",
        src: "pwa-icon-source.svg",
        resize: [512],
        purpose: "maskable",
      },
      {
        name: "apple-touch-icon-180",
        src: "pwa-icon-source.svg",
        resize: [180],
      },
    ],
  },
  manifest: false,
  html: false,
  headLinkOptions: { preset: "minimal" },
  themeColor: "#09090b",
  appleMobileWebAppStatusBarStyle: "black-translucent",
});
