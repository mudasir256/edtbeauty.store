/**
 * Local stand-in for the Google Apps Script web app.
 * It runs the REAL sheets/Code.gs with an in-memory "sheet", so you can test
 * the order form and the /admin page without touching Google.
 *
 *   npm run mock            → http://localhost:8787   (admin password: admin123)
 *   NEXT_PUBLIC_ORDER_ENDPOINT=http://localhost:8787 npm run dev
 */
import http from "node:http";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const PORT = Number(process.env.PORT || 8787);
const rows = [[]];
const cache = new Map();
const props = new Map([["ADMIN_PASSWORD", process.env.ADMIN_PASSWORD || "admin123"]]);

const sheet = {
  appendRow: (r) => rows.push(r.slice()),
  getLastRow: () => rows.length,
  getRange: (r, c, nr = 1, nc = 1) => ({
    getValues: () =>
      Array.from({ length: nr }, (_, i) =>
        Array.from({ length: nc }, (_, j) => (rows[r - 1 + i] || [])[c - 1 + j] ?? ""),
      ),
    setValue: (v) => {
      (rows[r - 1] ||= [])[c - 1] = v;
    },
    createTextFinder: (t) => ({
      matchEntireCell: () => ({
        findNext: () => {
          for (let i = r - 1; i < r - 1 + nr; i++)
            if (String((rows[i] || [])[c - 1]) === t) return { getRow: () => i + 1 };
          return null;
        },
      }),
    }),
  }),
};

const ctx = vm.createContext({
  console, JSON, Date, Number, String, Math, Object,
  SpreadsheetApp: { getActive: () => ({ getSheetByName: () => sheet }), flush() {} },
  CacheService: {
    getScriptCache: () => ({
      get: (k) => cache.get(k) ?? null,
      put: (k, v) => cache.set(k, v),
      remove: (k) => cache.delete(k),
    }),
  },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (k) => props.get(k) ?? null,
      setProperty: (k, v) => props.set(k, v),
    }),
  },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  Utilities: { sleep() {} },
  UrlFetchApp: { fetch() {} },
  MailApp: { getRemainingDailyQuota: () => 0 },
  ContentService: {
    createTextOutput: (s) => ({ setMimeType: () => s }),
    MimeType: { JSON: 1 },
  },
});
vm.runInContext(readFileSync(new URL("../sheets/Code.gs", import.meta.url), "utf8"), ctx);

// Demo rows so the admin is not empty locally (never sent anywhere).
const demo = [
  ["Ayesha", "Lahore", "Delivered", "TikTok", "2 Jars", 2, 2599],
  ["Sana", "Karachi", "Dispatched", "Facebook", "1 Jar", 1, 2250],
  ["Hira", "Islamabad", "Confirmed", "Instagram", "3 Jars", 3, 5999],
  ["Maham", "Multan", "Returned", "TikTok", "1 Jar", 1, 2250],
  ["Iqra", "Faisalabad", "Cancelled", "Direct", "2 Jars", 2, 2599],
  ["Zara", "Rawalpindi", "Delivered", "Facebook", "2 Jars", 2, 2599],
  ["Noor", "Peshawar", "Confirmed", "TikTok", "1 Jar", 1, 2250],
  ["Mahnoor", "Lahore", "New", "Instagram", "3 Jars", 3, 5999],
  ["Fiza", "Sialkot", "New", "TikTok", "2 Jars", 2, 2599],
];
let no = 10000;
const now = Date.now();
demo.forEach(([name, city, status, source, pkg, qty, price], i) => {
  const placed = new Date(now - (demo.length - i) * 3.7 * 3600 * 1000);
  const delivery = 0; // free delivery everywhere
  no++;
  rows.push([
    "EB-" + no, placed, status, name + " (demo)", "'0300" + String(1000000 + i * 1371).slice(0, 7),
    city, "House " + (10 + i) + ", Street " + (i + 2) + ", Block " + "ABCDEFGHJ"[i] + ", " + city,
    "GlutaWhite Advance Night Cream", pkg, qty, price, delivery, price + delivery, source,
    source === "Direct" ? "" : "pk_launch_" + (i % 3 + 1), "", status === "Dispatched" ? "TCS" : "",
    status === "Dispatched" ? "77123" + i : "", placed, "", "",
  ]);
});
props.set("LAST_ORDER_NO", String(no));

http
  .createServer((req, res) => {
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
    };
    if (req.method === "OPTIONS") return res.writeHead(204, headers).end();
    if (req.method === "GET") return res.writeHead(200, headers).end(ctx.doGet());
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const out = ctx.doPost({ postData: { contents: body } });
      // Simulate Google's typical 300–900 ms response time.
      setTimeout(() => res.writeHead(200, headers).end(out), 300 + Math.random() * 600);
    });
  })
  .listen(PORT, () =>
    console.log(`Mock order endpoint on http://localhost:${PORT} · admin password: ${props.get("ADMIN_PASSWORD")}`),
  );
