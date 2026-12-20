// FILE PATH: app/manifest.ts   (NEW)
// Phone par "Add to Home screen" ka naam, rang aur icon.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Season Marketing",
    short_name: "Season",
    description: "Verified homes, plots, societies and new projects across Pakistan.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1311",
    theme_color: "#0f1311",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}