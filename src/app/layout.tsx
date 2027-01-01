import type { Metadata } from "next";
import {
  Anton,
  Bodoni_Moda,
  Fraunces,
  Gloock,
  WindSong,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SuppressInstallPrompt } from "@/components/shared/suppress-install-prompt";
import "./globals.css";

const SITE_URL = "https://www.yourstylo.online";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const gloock = Gloock({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-gloock",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bodoni",
});

const windSong = WindSong({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-windsong",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-anton",
});

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Stylo",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/stylo-logo.png`,
        width: 512,
        height: 512,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Stylo",
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Stylo — Your Personal Fashion Companion",
    template: "%s | Stylo",
  },
  description:
    "Your wardrobe. Your lifestyle. Your personal stylist. Organize what you own, understand your personal style, and make more intentional fashion decisions.",
  applicationName: "Stylo",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
      { url: "/images/stylo-logo.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Stylo",
    title: "Stylo — Your Personal Fashion Companion",
    description:
      "Your wardrobe. Your lifestyle. Your personal stylist. Organize what you own, understand your personal style, and make more intentional fashion decisions.",
    images: [
      {
        url: "/images/stylo-logo.png",
        width: 512,
        height: 512,
        alt: "Stylo logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Stylo — Your Personal Fashion Companion",
    description:
      "Your wardrobe. Your lifestyle. Your personal stylist.",
    images: ["/images/stylo-logo.png"],
  },
  other: {
    "mitgo-verification": "814fc6c1-231a-4aee-9384-ad6aa238685d",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${gloock.variable} ${bodoniModa.variable} ${windSong.variable} ${anton.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <SuppressInstallPrompt />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
