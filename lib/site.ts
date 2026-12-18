export const site = {
  name: "Edit Beauty",
  domain: "edtbeauty.store",
  url: "https://edtbeauty.store",
  tagline: "Radiance, by ritual.",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "923334715487",
  orderEndpoint: process.env.NEXT_PUBLIC_ORDER_ENDPOINT || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  tiktokPixelId: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "",
  gaId: process.env.NEXT_PUBLIC_GA_ID || "",
  deliveryFee: 0, // free delivery on every order, all over Pakistan
  freeDeliveryFrom: 0,
  deliveryDays: "2–5 working days",
  currency: "PKR" as const,
};

/** Official social profiles: footer, phone menu and Google's business data (sameAs). */
export const socials = [
  { name: "Instagram", handle: "@edit_beauty_pk", url: "https://www.instagram.com/edit_beauty_pk/" },
  { name: "TikTok", handle: "@edit.beauty6", url: "https://www.tiktok.com/@edit.beauty6" },
  { name: "Facebook", handle: "Edit Beauty", url: "https://www.facebook.com/profile.php?id=61597954641185" },
] as const;
export type SocialName = (typeof socials)[number]["name"];

export const cities = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
  "Hyderabad",
  "Bahawalpur",
  "Sargodha",
  "Sukkur",
  "Abbottabad",
  "Mardan",
  "Sahiwal",
  "Okara",
  "Rahim Yar Khan",
  "Gujrat",
  "Jhelum",
  "Larkana",
  "Sheikhupura",
  "Dera Ghazi Khan",
  "Mirpur (AJK)",
  "Muzaffarabad",
];

export function formatPkr(amount: number) {
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function deliveryFor(subtotal: number) {
  return subtotal >= site.freeDeliveryFrom ? 0 : site.deliveryFee;
}

/** Accepts 03XX…, +92 3XX…, 92 3XX…; returns 03XXXXXXXXX or "". */
export function normalizePhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(4);
  if (d.startsWith("92") && d.length === 12) d = d.slice(2);
  if (d.length === 10 && d.startsWith("3")) d = "0" + d;
  return /^03\d{9}$/.test(d) ? d : "";
}

export function waLink(phone: string, text?: string) {
  const d = phone.replace(/\D/g, "");
  const intl = d.startsWith("0") ? "92" + d.slice(1) : d;
  return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Estimated delivery window in Pakistan time, skipping Sundays: [from, to] working days. */
export function deliveryWindow(now = new Date(), fromDays = 2, toDays = 5) {
  const pk = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
  const add = (n: number) => {
    const d = new Date(pk);
    let left = n;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) left--;
    }
    return d;
  };
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return `${fmt(add(fromDays))} – ${fmt(add(toDays))}`;
}
