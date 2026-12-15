import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Stylo — Your Personal Fashion Companion",
    template: "%s | Stylo",
  },
  description:
    "Your wardrobe. Your lifestyle. Your personal stylist. Organize what you own, understand your personal style, and make more intentional fashion decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
