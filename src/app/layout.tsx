import type { Metadata, Viewport } from "next";
import { DM_Serif_Display } from "next/font/google";
import { DESIGN_TOKENS } from "@/styles/design-tokens";
import "./globals.css";

const display = DM_Serif_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "TasteMate — Your Personal Food Companion",
  description:
    "Understand foreign menus, get personalized recommendations, order in the local language, and journal meals.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TasteMate",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: DESIGN_TOKENS.sunsetOrange,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${display.variable} h-full`}>
      <head>
        {/* Pretendard is not on Google Fonts — CDN load keeps KO body type easy */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
