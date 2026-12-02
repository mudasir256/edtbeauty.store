import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Marcellus } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Self-hosted at build time: no request to Google Fonts, no layout jump.
const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const serif = Cormorant_Garamond({
  weight: ["500", "600"],
  style: ["italic", "normal"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Edit Beauty Pakistan — Premium Skincare, Cash on Delivery",
    template: "%s · Edit Beauty Pakistan",
  },
  description:
    "Edit Beauty, now in Pakistan. GlutaWhite Advance Night Cream, Moroccan face mask, hair elixir and luxury KAMIRA care. Cash on delivery nationwide.",
  icons: { icon: "/favicon.png" },
  openGraph: {
    title: "Edit Beauty Pakistan",
    description: "Radiance, by ritual. Cash on delivery across Pakistan.",
    url: site.url,
    siteName: "Edit Beauty",
    locale: "en_PK",
    type: "website",
    images: ["/products/glutawhite/1-1200.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#16140F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      {/* Browser extensions can inject body attributes before React hydrates. */}
      <body className="font-sans" suppressHydrationWarning>{children}</body>
    </html>
  );
}
