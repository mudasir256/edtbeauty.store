import { site } from "@/lib/site";

export type Status =
  | "New"
  | "Check"
  | "Confirmed"
  | "Dispatched"
  | "Delivered"
  | "Returned"
  | "Cancelled";

export const STATUSES: Status[] = [
  "New",
  "Check",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Returned",
  "Cancelled",
];

export type Order = {
  id: string;
  placed: string;
  status: Status;
  name: string;
  phone: string;
  city: string;
  address: string;
  product: string;
  pkg: string;
  qty: number;
  subtotal: number;
  delivery: number;
  total: number;
  source: string;
  campaign: string;
  note: string;
  courier: string;
  tracking: string;
  updated: string;
};

export class AuthError extends Error {}

export async function call<T = Record<string, unknown>>(
  action: string,
  password: string,
  extra: Record<string, unknown> = {},
): Promise<T> {
  if (!site.orderEndpoint) throw new Error("NEXT_PUBLIC_ORDER_ENDPOINT is not set.");
  const res = await fetch(site.orderEndpoint, {
    method: "POST",
    // text/plain keeps this a "simple" request, which Apps Script accepts cross-site.
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action, password, ...extra }),
    cache: "no-store",
  });
  const data = await res.json();
  if (data.auth === false) throw new AuthError(data.error || "Wrong password");
  if (!data.ok) throw new Error(data.error || "Request failed");
  return data as T;
}

export const NEXT_STEP: Partial<Record<Status, Status>> = {
  New: "Confirmed",
  Check: "Confirmed",
  Confirmed: "Dispatched",
  Dispatched: "Delivered",
};

export const STATUS_STYLE: Record<Status, string> = {
  New: "bg-[#F6E7C1] text-[#6B4E0E] ring-[#E6CD8E]",
  Check: "bg-[#FDE68A] text-[#7C2D12] ring-[#F59E0B]/40",
  Confirmed: "bg-[#DCFCE7] text-[#166534] ring-[#86EFAC]",
  Dispatched: "bg-[#DBEAFE] text-[#1E3A8A] ring-[#93C5FD]",
  Delivered: "bg-[#E7E5E4] text-[#292524] ring-[#D6D3D1]",
  Returned: "bg-[#FFEDD5] text-[#9A3412] ring-[#FDBA74]",
  Cancelled: "bg-[#FEE2E2] text-[#991B1B] ring-[#FCA5A5]",
};

export const COURIERS = [
  "TCS",
  "Leopards",
  "M&P",
  "PostEx",
  "Trax",
  "Call Courier",
  "BlueEx",
  "Rider",
  "Other",
];

const pkDate = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  day: "2-digit",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
const pkDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" });

export function fmtDate(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : pkDate.format(d);
}

/** yyyy-mm-dd in Pakistan time — used for "today" and range filters. */
export function pkDayKey(iso: string | Date) {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return isNaN(d.getTime()) ? "" : pkDay.format(d);
}

export function ago(iso: string, now = Date.now()) {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function confirmMessage(o: Order) {
  return [
    `Assalam o Alaikum ${o.name.split(" ")[0]}! 🌸`,
    `Edit Beauty se aapka order *${o.id}* mil gaya hai:`,
    ``,
    `• ${o.product} — ${o.pkg}`,
    `• Cash on Delivery: *Rs ${o.total.toLocaleString("en-PK")}*`,
    `• Address: ${o.address}, ${o.city}`,
    ``,
    `Order confirm karne ke liye *YES* reply karein. Shukriya!`,
  ].join("\n");
}

export function dispatchMessage(o: Order) {
  return [
    `Assalam o Alaikum ${o.name.split(" ")[0]}! 📦`,
    `Aapka Edit Beauty order *${o.id}* dispatch ho gaya hai.`,
    o.courier ? `Courier: ${o.courier}` : "",
    o.tracking ? `Tracking: ${o.tracking}` : "",
    `COD amount: Rs ${o.total.toLocaleString("en-PK")}`,
    ``,
    `Parcel 2–5 working days mein pohnch jayega. Shukriya!`,
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
}

export function toCsv(orders: Order[]) {
  const cols: (keyof Order)[] = [
    "id",
    "placed",
    "status",
    "name",
    "phone",
    "city",
    "address",
    "product",
    "pkg",
    "qty",
    "subtotal",
    "delivery",
    "total",
    "source",
    "campaign",
    "courier",
    "tracking",
    "note",
  ];
  const esc = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [cols.join(",")];
  for (const o of orders)
    lines.push(cols.map((c) => esc(c === "placed" ? fmtDate(o.placed) : o[c])).join(","));
  return "﻿" + lines.join("\n");
}
