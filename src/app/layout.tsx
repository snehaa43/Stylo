import type { Metadata } from "next";
import {
  Anton,
  Bodoni_Moda,
  Fraunces,
  Gloock,
  WindSong,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const gloock = Gloock({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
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
  variable: "--font-windsong",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-anton",
});

export const metadata: Metadata = {
  title: {
    default: "Stylo — Your Personal Fashion Companion",
    template: "%s | Stylo",
  },
  description:
    "Your wardrobe. Your lifestyle. Your personal stylist. Organize what you own, understand your personal style, and make more intentional fashion decisions.",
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
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
