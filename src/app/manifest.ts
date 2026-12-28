import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Stylo — Your Personal Fashion Companion",
    short_name: "Stylo",
    description:
      "Your wardrobe. Your lifestyle. Your personal stylist. Digital wardrobe, Style DNA, and AI outfit recommendations.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#3b2112",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/stylo-logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
