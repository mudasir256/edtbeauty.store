"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site, waLink } from "@/lib/site";
import {
  IconBell,
  IconCheck,
  IconCopy,
  IconDownload,
  IconLogout,
  IconPhone,
  IconRefresh,
  IconSearch,
  IconWhatsApp,
  IconX,
} from "@/components/Icons";
import {
  AuthError,
  COURIERS,
  NEXT_STEP,
  STATUSES,
  STATUS_STYLE,
  ago,
  call,
  confirmMessage,
  dispatchMessage,
  fmtDate,
  pkDayKey,
  toCsv,
  type Order,
  type Status,
} from "./api";

const KEY = "eb_admin_pw";
const POLL_MS = 30_000;
const PAGE = 60;

type Range = "today" | "7d" | "30d" | "all";

export function AdminApp() {
  const [password, setPassword] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPassword(localStorage.getItem(KEY) || sessionStorage.getItem(KEY));
    setReady(true);
  }, []);

  if (!ready) return null;
  if (!password)
    return (
      <Login
        onDone={(pw, remember) => {
          (remember ? localStorage : sessionStorage).setItem(KEY, pw);
          setPassword(pw);
        }}
      />
    );
  return (
    <Dashboard
      password={password}
      onLogout={() => {
        localStorage.removeItem(KEY);
        sessionStorage.removeItem(KEY);
        setPassword(null);
      }}
    />
  );
}

// ---------------------------------------------------------------------------

function Login({ onDone }: { onDone: (pw: string, remember: boolean) => void }) {
  const [pw, setPw] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await call("login", pw);
      onDone(pw, remember);
    } catch (err) {
      setError(err instanceof AuthError ? "Password galat hai." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-[28px] border border-ink/10 bg-white p-8 shadow-lift"
      >
        <img src="/brand/logo.png" alt="Edit Beauty" className="mx-auto h-10 w-auto" />
        <h1 className="mt-5 text-center font-display text-3xl">Orders console</h1>
        <p className="mt-1 text-center text-sm text-stone">Edit Beauty · Pakistan</p>
        <label className="mt-8 block text-sm font-medium" htmlFor="pw">
          Admin password
        </label>
        <input
          id="pw"
          type="password"
          autoComplete="current-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          className="input mt-2"
          required
          autoFocus
        />
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-stone">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-[#16140F]"
          />
          Is device par signed in rakhein
        </label>
        {error ? (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <button
          disabled={busy}
          className="mt-6 w-full cursor-pointer rounded-full bg-ink py-3.5 text-sm font-medium text-white transition hover:bg-ink-soft disabled:opacity-60"
        >
          {busy ? "Checking…" : "Sign in"}
        </button>
        {!site.orderEndpoint ? (
          <p className="mt-4 text-center text-xs text-red-700">
            NEXT_PUBLIC_ORDER_ENDPOINT set nahi hai.
          </p>
        ) : null}
      </form>
    </main>
  );
}

// ---------------------------------------------------------------------------

function Dashboard({ password, onLogout }: { password: string; onLogout: () => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [lastSync, setLastSync] = useState<number>(0);
  const [now, setNow] = useState(Date.now());
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState("");

  const [status, setStatus] = useState<Status | "All">("All");
  const [range, setRange] = useState<Range>("all");
  const [source, setSource] = useState("All");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState<string | null>(null);

  const seen = useRef<Set<string> | null>(null);

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setSyncing(true);
      try {
        const data = await call<{ orders: Order[] }>("list", password);
        const list = data.orders;
        if (seen.current) {
          const added = list.filter((o) => !seen.current!.has(o.id));
          if (added.length) {
            setFresh((s) => new Set([...s, ...added.map((o) => o.id)]));
            notify(added);
            setToast(`${added.length} new order${added.length > 1 ? "s" : ""}`);
          }
        }
        seen.current = new Set(list.map((o) => o.id));
        setOrders(list);
        setLastSync(Date.now());
        setError("");
      } catch (err) {
        if (err instanceof AuthError) return onLogout();
        setError((err as Error).message || "Could not load orders");
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [password, onLogout],
  );

  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 15_000);
    const onVis = () => document.visibilityState === "visible" && load(true);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(t);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const newCount = orders.filter((o) => o.status === "New" || o.status === "Check").length;
  useEffect(() => {
    document.title = newCount ? `(${newCount}) Orders · Edit Beauty` : "Orders · Edit Beauty";
  }, [newCount]);

  // ---- derived data ------------------------------------------------------
  const today = pkDayKey(new Date(now));
  const inRange = useCallback(
    (o: Order) => {
      if (range === "all") return true;
      if (range === "today") return pkDayKey(o.placed) === today;
      const days = range === "7d" ? 7 : 30;
      return now - new Date(o.placed).getTime() < days * 86400_000;
    },
    [range, today, now],
  );

  const sources = useMemo(
    () => ["All", ...Array.from(new Set(orders.map((o) => o.source || "Direct"))).sort()],
    [orders],
  );

  const scoped = useMemo(
    () => orders.filter((o) => inRange(o) && (source === "All" || o.source === source)),
    [orders, inRange, source],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: scoped.length };
    for (const s of STATUSES) c[s] = 0;
    for (const o of scoped) c[o.status] = (c[o.status] || 0) + 1;
    return c;
  }, [scoped]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const digits = term.replace(/\D/g, "");
    return scoped.filter((o) => {
      if (status !== "All" && o.status !== status) return false;
      if (!term) return true;
      return (
        o.id.toLowerCase().includes(term) ||
        o.name.toLowerCase().includes(term) ||
        o.city.toLowerCase().includes(term) ||
        o.address.toLowerCase().includes(term) ||
        (digits.length >= 3 && o.phone.includes(digits)) ||
        o.tracking.toLowerCase().includes(term)
      );
    });
  }, [scoped, status, q]);

  const kpi = useMemo(() => {
    const todays = orders.filter((o) => pkDayKey(o.placed) === today && o.status !== "Cancelled");
    const delivered = orders.filter((o) => o.status === "Delivered");
    const returned = orders.filter((o) => o.status === "Returned").length;
    const settled = delivered.length + returned;
    return {
      todayCount: todays.length,
      todayValue: todays.reduce((a, o) => a + o.total, 0),
      toConfirm: orders.filter((o) => o.status === "New" || o.status === "Check").length,
      toDispatch: orders.filter((o) => o.status === "Confirmed").length,
      inTransit: orders.filter((o) => o.status === "Dispatched").length,
      transitValue: orders.filter((o) => o.status === "Dispatched").reduce((a, o) => a + o.total, 0),
      deliveredValue: delivered.reduce((a, o) => a + o.total, 0),
      success: settled ? Math.round((delivered.length / settled) * 100) : null,
    };
  }, [orders, today]);

  // ---- mutations ----------------------------------------------------------
  async function update(id: string, patch: Partial<Pick<Order, "status" | "courier" | "tracking" | "note">>) {
    const before = orders;
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));
    setFresh((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
    try {
      await call("update", password, { id, ...patch });
      setToast(patch.status ? `${id} → ${patch.status}` : `${id} saved`);
    } catch (err) {
      setOrders(before);
      if (err instanceof AuthError) return onLogout();
      setToast(`Not saved: ${(err as Error).message}`);
    }
  }

  function exportCsv() {
    const blob = new Blob([toCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `edit-beauty-orders-${today}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const open = orders.find((o) => o.id === openId) || null;

  return (
    <div className="pb-16">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-ink text-cream-light">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <img src="/brand/logo.png" alt="" className="h-8 w-auto rounded bg-cream-light p-1" />
          <div className="min-w-0">
            <p className="font-display text-lg leading-none">Orders console</p>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-cream/60">
              <span
                className={`h-1.5 w-1.5 rounded-full ${error ? "bg-red-400" : "animate-pulseDot bg-emerald-400"}`}
              />
              {error ? "Offline — retrying" : lastSync ? `Live · synced ${ago(new Date(lastSync).toISOString(), now)}` : "Connecting…"}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <NotifyButton />
            <button
              onClick={() => load()}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-cream/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Refresh orders"
              title="Refresh"
            >
              <IconRefresh className={`h-[18px] w-[18px] ${syncing ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onLogout}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-cream/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Sign out"
              title="Sign out"
            >
              <IconLogout className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* KPIs */}
        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Kpi label="Today" value={String(kpi.todayCount)} sub={`Rs ${kpi.todayValue.toLocaleString("en-PK")} COD`} accent />
          <Kpi
            label="To confirm"
            value={String(kpi.toConfirm)}
            sub="Call / WhatsApp"
            onClick={() => setStatus("New")}
            alert={kpi.toConfirm > 0}
          />
          <Kpi label="To dispatch" value={String(kpi.toDispatch)} sub="Confirmed, pack now" onClick={() => setStatus("Confirmed")} />
          <Kpi
            label="In transit"
            value={String(kpi.inTransit)}
            sub={`Rs ${kpi.transitValue.toLocaleString("en-PK")} pending`}
            onClick={() => setStatus("Dispatched")}
          />
          <Kpi
            label="Delivered"
            value={`Rs ${compact(kpi.deliveredValue)}`}
            sub={kpi.success === null ? "No returns yet" : `${kpi.success}% delivery success`}
            className="col-span-2 lg:col-span-1"
          />
        </section>

        {/* Toolbar */}
        <section className="mt-6 rounded-3xl border border-ink/10 bg-white p-3 shadow-card sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search orders</span>
              <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setLimit(PAGE);
                }}
                placeholder="Search name, phone, order ID, city, tracking"
                className="input !rounded-full !pl-10"
              />
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Date range"
                value={range}
                onChange={(e) => setRange(e.target.value as Range)}
                className="input !w-auto cursor-pointer !rounded-full !py-2.5"
              >
                <option value="today">Today</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="all">All time</option>
              </select>
              <select
                aria-label="Traffic source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="input !w-auto cursor-pointer !rounded-full !py-2.5"
              >
                {sources.map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All sources" : s}
                  </option>
                ))}
              </select>
              <button
                onClick={exportCsv}
                className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-ink/15 px-4 text-sm transition hover:border-ink hover:bg-cream-light"
                title="Download the filtered list as CSV (opens in Excel)"
              >
                <IconDownload />
                <span className="hidden sm:inline">CSV</span>
              </button>
            </div>
          </div>

          <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter by status">
            {(["All", ...STATUSES] as const).map((s) => (
              <button
                key={s}
                role="tab"
                aria-selected={status === s}
                onClick={() => {
                  setStatus(s);
                  setLimit(PAGE);
                }}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-[13px] transition ${
                  status === s ? "bg-ink text-white" : "bg-cream-light text-stone hover:bg-cream"
                }`}
              >
                {s}
                <span
                  className={`min-w-[1.5rem] rounded-full px-1.5 text-center text-[11px] tabular-nums ${
                    status === s ? "bg-white/15" : "bg-ink/5"
                  }`}
                >
                  {counts[s] ?? 0}
                </span>
              </button>
            ))}
          </div>
        </section>

        {error && !orders.length ? (
          <p role="alert" className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {/* List */}
        <section className="mt-4">
          {loading ? (
            <Skeleton />
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink/15 bg-white/60 px-6 py-16 text-center">
              <p className="font-display text-2xl">No orders here</p>
              <p className="mt-2 text-sm text-stone">
                {orders.length ? "Try another filter or clear the search." : "New orders will appear here automatically."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-card md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-ink/10 bg-cream-light text-[11px] uppercase tracking-[0.12em] text-stone">
                    <tr>
                      <th className="px-5 py-3.5 font-medium">Order</th>
                      <th className="px-3 py-3.5 font-medium">Customer</th>
                      <th className="px-3 py-3.5 font-medium">Item</th>
                      <th className="px-3 py-3.5 text-right font-medium">COD</th>
                      <th className="px-3 py-3.5 font-medium">Source</th>
                      <th className="px-3 py-3.5 font-medium">Status</th>
                      <th className="px-5 py-3.5 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/[0.06]">
                    {filtered.slice(0, limit).map((o) => (
                      <tr
                        key={o.id}
                        onClick={() => setOpenId(o.id)}
                        className={`cursor-pointer transition hover:bg-cream-light ${fresh.has(o.id) ? "bg-gold-pale/50" : ""}`}
                      >
                        <td className="px-5 py-3.5 align-top">
                          <p className="flex items-center gap-2 font-semibold tabular-nums">
                            {o.id}
                            {fresh.has(o.id) ? (
                              <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-medium uppercase text-white">
                                new
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 text-xs text-stone-muted" title={fmtDate(o.placed)}>
                            {ago(o.placed, now)}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <p className="font-medium">{o.name}</p>
                          <p className="mt-0.5 text-xs text-stone tabular-nums">
                            {o.phone} · {o.city}
                          </p>
                        </td>
                        <td className="max-w-[240px] px-3 py-3.5 align-top">
                          <p className="truncate">{o.product}</p>
                          <p className="mt-0.5 text-xs text-stone">{o.pkg}</p>
                        </td>
                        <td className="px-3 py-3.5 text-right align-top font-semibold tabular-nums">
                          Rs {o.total.toLocaleString("en-PK")}
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <SourceTag s={o.source} />
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <Chip s={o.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right align-top" onClick={(e) => e.stopPropagation()}>
                          <RowActions o={o} onUpdate={update} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <ul className="space-y-2.5 md:hidden">
                {filtered.slice(0, limit).map((o) => (
                  <li
                    key={o.id}
                    className={`rounded-3xl border bg-white p-4 shadow-card ${fresh.has(o.id) ? "border-gold" : "border-ink/10"}`}
                  >
                    <button onClick={() => setOpenId(o.id)} className="block w-full cursor-pointer text-left">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold tabular-nums">
                            {o.id} <span className="font-normal text-stone-muted">· {ago(o.placed, now)}</span>
                          </p>
                          <p className="mt-1 truncate font-medium">{o.name}</p>
                          <p className="text-xs text-stone tabular-nums">
                            {o.phone} · {o.city}
                          </p>
                        </div>
                        <Chip s={o.status} />
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-3 border-t border-ink/[0.06] pt-3">
                        <p className="min-w-0 truncate text-sm text-stone">
                          {o.pkg} · <SourceTag s={o.source} plain />
                        </p>
                        <p className="shrink-0 font-semibold tabular-nums">Rs {o.total.toLocaleString("en-PK")}</p>
                      </div>
                    </button>
                    <div className="mt-3">
                      <RowActions o={o} onUpdate={update} wide />
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between text-sm text-stone">
                <span>
                  Showing {Math.min(limit, filtered.length)} of {filtered.length}
                </span>
                {filtered.length > limit ? (
                  <button
                    onClick={() => setLimit((l) => l + PAGE)}
                    className="cursor-pointer rounded-full border border-ink/15 bg-white px-5 py-2.5 text-ink transition hover:border-ink"
                  >
                    Load more
                  </button>
                ) : null}
              </div>
            </>
          )}
        </section>
      </main>

      {open ? <Drawer o={open} onClose={() => setOpenId(null)} onUpdate={update} /> : null}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        {toast ? (
          <p className="animate-rise rounded-full bg-ink px-5 py-3 text-sm text-white shadow-lift">{toast}</p>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

function RowActions({
  o,
  onUpdate,
  wide,
}: {
  o: Order;
  onUpdate: (id: string, p: Partial<Order>) => void;
  wide?: boolean;
}) {
  const next = NEXT_STEP[o.status];
  return (
    <div className={`flex items-center gap-2 ${wide ? "" : "justify-end"}`}>
      <a
        href={waLink(o.phone, o.status === "Dispatched" ? dispatchMessage(o) : confirmMessage(o))}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-leaf px-3 text-sm text-white transition hover:bg-leaf-dark ${wide ? "flex-1" : "w-10 px-0"}`}
        aria-label={`WhatsApp ${o.name}`}
        title="Open WhatsApp with a ready message"
      >
        <IconWhatsApp className="h-[18px] w-[18px]" />
        {wide ? "WhatsApp" : null}
      </a>
      {next ? (
        <button
          onClick={() => onUpdate(o.id, { status: next })}
          className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-sm text-white transition hover:bg-ink-soft ${wide ? "flex-1" : ""}`}
        >
          <IconCheck />
          {next === "Confirmed" ? "Confirm" : next === "Dispatched" ? "Dispatch" : "Delivered"}
        </button>
      ) : null}
    </div>
  );
}

function Drawer({
  o,
  onClose,
  onUpdate,
}: {
  o: Order;
  onClose: () => void;
  onUpdate: (id: string, p: Partial<Order>) => void;
}) {
  const [courier, setCourier] = useState(o.courier);
  const [tracking, setTracking] = useState(o.tracking);
  const [note, setNote] = useState(o.note);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setCourier(o.courier);
    setTracking(o.tracking);
    setNote(o.note);
  }, [o.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const dirty = courier !== o.courier || tracking !== o.tracking || note !== o.note;
  const slip = `${o.name}\n${o.phone}\n${o.address}, ${o.city}\nCOD Rs ${o.total}\n${o.id} · ${o.pkg}`;

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button className="absolute inset-0 cursor-default bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close" tabIndex={-1} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-rise flex-col bg-cream-light shadow-lift">
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 bg-white px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-stone">{fmtDate(o.placed)}</p>
            <h2 id="drawer-title" className="mt-1 font-display text-3xl tabular-nums">
              {o.id}
            </h2>
            <div className="mt-2 flex items-center gap-2">
              <Chip s={o.status} />
              <SourceTag s={o.source} />
            </div>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-cream"
            aria-label="Close details"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <Block title="Customer">
            <p className="text-lg font-medium">{o.name}</p>
            <p className="tabular-nums text-stone">{o.phone}</p>
            <p className="mt-2 leading-relaxed">
              {o.address}
              <br />
              <span className="font-medium">{o.city}</span>
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <a
                href={waLink(o.phone, confirmMessage(o))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-leaf text-sm text-white hover:bg-leaf-dark"
              >
                <IconWhatsApp className="h-4 w-4" /> Confirm
              </a>
              <a
                href={`tel:${o.phone}`}
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white text-sm hover:border-ink"
              >
                <IconPhone /> Call
              </a>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(slip);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-white text-sm hover:border-ink"
              >
                {copied ? <IconCheck /> : <IconCopy />} {copied ? "Copied" : "Slip"}
              </button>
            </div>
          </Block>

          <Block title="Order">
            <p className="font-medium">{o.product}</p>
            <dl className="mt-3 space-y-1.5 text-sm">
              <Line k="Package" v={`${o.pkg} (×${o.qty})`} />
              <Line k="Subtotal" v={`Rs ${o.subtotal.toLocaleString("en-PK")}`} />
              <Line k="Delivery" v={o.delivery ? `Rs ${o.delivery}` : "Free"} />
              <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-semibold">
                <dt>Cash on delivery</dt>
                <dd className="tabular-nums">Rs {o.total.toLocaleString("en-PK")}</dd>
              </div>
              {o.campaign ? <Line k="Campaign" v={o.campaign} /> : null}
            </dl>
          </Block>

          <Block title="Status">
            <div className="grid grid-cols-3 gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => onUpdate(o.id, { status: s })}
                  aria-pressed={o.status === s}
                  className={`h-10 cursor-pointer rounded-full text-[13px] ring-1 transition ${
                    o.status === s ? `${STATUS_STYLE[s]} font-semibold ring-2` : "bg-white ring-ink/10 hover:ring-ink/40"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </Block>

          <Block title="Shipping">
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Courier"
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                className="input cursor-pointer"
              >
                <option value="">Courier…</option>
                {COURIERS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                aria-label="Tracking number"
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="Tracking no."
                className="input"
              />
            </div>
            <textarea
              aria-label="Internal note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (customer said call after 5pm…)"
              rows={2}
              className="input mt-2 resize-none"
            />
            <div className="mt-3 flex gap-2">
              <button
                disabled={!dirty}
                onClick={() => onUpdate(o.id, { courier, tracking, note })}
                className="h-11 flex-1 cursor-pointer rounded-full bg-ink text-sm text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save shipping
              </button>
              <a
                href={waLink(o.phone, dispatchMessage({ ...o, courier, tracking }))}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-leaf text-sm text-leaf hover:bg-leaf hover:text-white"
              >
                <IconWhatsApp className="h-4 w-4" /> Send tracking
              </a>
            </div>
          </Block>
        </div>
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------------

function NotifyButton() {
  const [perm, setPerm] = useState<NotificationPermission | "na">("na");
  useEffect(() => {
    setPerm(typeof Notification === "undefined" ? "na" : Notification.permission);
  }, []);
  if (perm === "na" || perm === "granted") return null;
  return (
    <button
      onClick={async () => setPerm(await Notification.requestPermission())}
      className="hidden h-10 cursor-pointer items-center gap-2 rounded-full border border-white/20 px-3 text-xs text-cream/90 transition hover:bg-white/10 sm:flex"
      title="Get a desktop notification when a new order arrives"
    >
      <IconBell /> Alerts
    </button>
  );
}

function notify(added: Order[]) {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.16);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.16 + 0.35);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.16);
      o.stop(ctx.currentTime + i * 0.16 + 0.4);
    });
  } catch {
    /* audio blocked until the page is clicked once */
  }
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    const o = added[0];
    new Notification(added.length > 1 ? `${added.length} new orders` : `New order ${o.id}`, {
      body: `${o.name} · ${o.city} · Rs ${o.total.toLocaleString("en-PK")}`,
      icon: "/favicon.png",
    });
  }
}

function Kpi({
  label,
  value,
  sub,
  accent,
  alert,
  onClick,
  className = "",
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
  alert?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`relative rounded-3xl border p-4 text-left transition sm:p-5 ${
        accent ? "border-ink bg-ink text-cream-light" : "border-ink/10 bg-white shadow-card"
      } ${onClick ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-lift" : ""} ${className}`}
    >
      <p className={`text-[11px] uppercase tracking-[0.16em] ${accent ? "text-gold-soft" : "text-stone"}`}>
        {label}
        {alert ? <span className="ml-2 inline-block h-2 w-2 animate-pulseDot rounded-full bg-gold align-middle" /> : null}
      </p>
      <p className="mt-2 font-display text-3xl tabular-nums sm:text-4xl">{value}</p>
      <p className={`mt-1 text-xs ${accent ? "text-cream/70" : "text-stone"}`}>{sub}</p>
    </Tag>
  );
}

function Chip({ s }: { s: Status }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${STATUS_STYLE[s] || STATUS_STYLE.New}`}>
      {s}
    </span>
  );
}

const SOURCE_DOT: Record<string, string> = {
  TikTok: "bg-[#111]",
  Facebook: "bg-[#1877F2]",
  Instagram: "bg-[#E1306C]",
  Google: "bg-[#34A853]",
  Direct: "bg-stone-muted",
};

function SourceTag({ s, plain }: { s: string; plain?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${plain ? "" : "text-sm text-stone"}`}>
      <span className={`h-2 w-2 rounded-full ${SOURCE_DOT[s] || "bg-gold"}`} />
      {s || "Direct"}
    </span>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-white p-5">
      <h3 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-stone">{title}</h3>
      {children}
    </section>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-stone">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-white" />
      ))}
    </div>
  );
}

function compact(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 100_000) return Math.round(n / 1000) + "k";
  return n.toLocaleString("en-PK");
}
