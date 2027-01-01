import type { MetadataRoute } from "next";

/** Lets phones add the app to the home screen and open it without browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Schedule Us",
    short_name: "Schedule Us",
    description: "Plan goals, break them into steps and keep them moving, alone or with a group.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0077c5",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
