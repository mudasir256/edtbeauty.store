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
    default: "Edit Beauty Pakistan | GlutaWhite Night Cream, Cash on Delivery",
    template: "%s · Edit Beauty Pakistan",
  },
  description:
    "Edit Beauty from Dubai, now in Pakistan: GlutaWhite night cream, Moroccan face mask, hair oil & KAMIRA gold care. Cash on delivery, free delivery nationwide.",
  applicationName: "Edit Beauty Pakistan",
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  formatDetection: { telephone: false },
  openGraph: {
    title: "Edit Beauty Pakistan — Radiance, by ritual",
    description: "Premium skincare from Edit Beauty Dubai. Cash on delivery and free delivery all over Pakistan.",
    url: site.url,
    siteName: "Edit Beauty Pakistan",
    locale: "en_PK",
    type: "website",
    images: [{ url: "/products/glutawhite/1-1200.webp", width: 1200, height: 1200, alt: "GlutaWhite Advance Night Cream by Edit Beauty" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Edit Beauty Pakistan — Radiance, by ritual",
    description: "Premium skincare from Edit Beauty Dubai. Cash on delivery, free delivery all over Pakistan.",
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
    <html lang="en-PK" className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      {/* Browser extensions can inject body attributes before React hydrates. */}
      <body className="font-sans" suppressHydrationWarning>{children}</body>
    </html>
  );
}
