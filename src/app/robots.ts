import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/features", "/privacy", "/terms", "/images/stylo-logo.png", "/icon.png", "/favicon.ico"],
        disallow: [
          "/api/",
          "/admin",
          "/dashboard",
          "/wardrobe",
          "/stylist",
          "/discover",
          "/style-dna",
          "/outfits",
          "/outfit-rescue",
          "/outfit-check",
          "/smart-buy",
          "/wardrobe-insights",
          "/calendar",
          "/history",
          "/style-evolution",
          "/chat",
          "/profile",
          "/settings",
          "/onboarding",
        ],
      },
    ],
    sitemap: "https://www.yourstylo.online/sitemap.xml",
  };
}
