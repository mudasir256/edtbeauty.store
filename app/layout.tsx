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

// Runs before React: if a site file (/_next/…) fails to load, report it and reload once.
// Same loop guard as lib/recover.ts (key eb_auto_reload, once a minute).
const RECOVER_SCRIPT = `(function(){var K="eb_auto_reload";function rep(k,m,s){try{var b=JSON.stringify({kind:k,message:String(m).slice(0,500),stack:String(s||"").slice(0,1500),path:location.pathname,ua:navigator.userAgent.slice(0,300)});if(navigator.sendBeacon)navigator.sendBeacon("/api/client-error",b)}catch(e){}}function once(){try{var l=+sessionStorage.getItem(K)||0;if(Date.now()-l<6e4)return;sessionStorage.setItem(K,String(Date.now()));location.reload()}catch(e){}}addEventListener("error",function(e){var t=e.target,u=t&&(t.src||t.href)||"";if(t&&(t.tagName==="SCRIPT"||(t.tagName==="LINK"&&t.rel==="stylesheet"))&&u.indexOf("/_next/")>-1){rep("file-load",u);once()}else if(e.message&&e.filename&&e.filename.indexOf(location.origin)===0){rep("error",e.message,e.error&&e.error.stack)}},true);addEventListener("unhandledrejection",function(e){var r=e.reason||{},m=r.message||String(r);if(/ChunkLoadError|Loading chunk|Loading CSS chunk|dynamically imported module/i.test(m)){rep("chunk-load",m,r.stack);once()}})})();`;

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
      <head>
        <script dangerouslySetInnerHTML={{ __html: RECOVER_SCRIPT }} />
      </head>
      {/* Browser extensions can inject body attributes before React hydrates. */}
      <body className="font-sans" suppressHydrationWarning>{children}</body>
    </html>
  );
}
