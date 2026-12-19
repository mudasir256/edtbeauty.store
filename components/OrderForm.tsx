"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/products";
import { cities, deliveryFor, formatPkr, normalizePhone, site, waLink } from "@/lib/site";
import { readAttribution, track, identifyBuyer } from "@/lib/tracking";
import { DeliveryEstimate } from "./DeliveryEstimate";
import { IconCash, IconShield, IconTruck, IconWhatsApp } from "./Icons";

type Errors = Partial<Record<"name" | "phone" | "email" | "city" | "address", string>>;

const EMAIL_RE = /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z]{2,}$/i;

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function OrderForm({ product, compact = false }: { product: Product; compact?: boolean }) {
  const router = useRouter();
  const defaultPkg = product.packages[0].id; // 1 jar is pre-selected; bigger sets are an upgrade the customer picks
  const [pkgId, setPkgId] = useState(defaultPkg);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [more, setMore] = useState(false); // email + note, folded away to keep the form short
  const started = useRef(Date.now());
  const key = useRef(newKey());
  const checkoutFired = useRef(false);

  const selected = useMemo(
    () => product.packages.find((p) => p.id === pkgId) || product.packages[0],
    [pkgId, product.packages],
  );
  const delivery = deliveryFor(selected.price);
  const total = selected.price + delivery;
  const saving = selected.compareAt - selected.price;

  useEffect(() => {
    track("ViewContent", {
      content_name: product.name,
      content_ids: [product.slug],
      content_type: "product",
      currency: "PKR",
      value: product.packages[0].price,
    });
  }, [product]);

  function onFirstInput() {
    if (checkoutFired.current) return;
    checkoutFired.current = true;
    track("InitiateCheckout", {
      content_name: product.name,
      content_ids: [product.slug],
      content_type: "product",
      value: total,
      currency: "PKR",
    });
  }

  function validate(): Errors {
    const e: Errors = {};
    if (name.trim().length < 3) e.name = "Please enter your full name.";
    if (!normalizePhone(phone)) e.phone = "Please enter a valid mobile number, e.g. 0300 1234567.";
    if (email.trim() && !EMAIL_RE.test(email.trim())) e.email = "Please enter a valid email, or leave it blank.";
    if (city.trim().length < 2) e.city = "Please select or type your city.";
    if (address.trim().length < 10) e.address = "Please enter house no., street and area so the rider can find you easily.";
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (busy) return;
    setFailure("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      if (first === "email") setMore(true);
      setTimeout(() => document.getElementById(`f-${first}`)?.focus(), 0);
      return;
    }
    if (!site.orderEndpoint) {
      setFailure("Online ordering is closed right now. Please order using the WhatsApp button below.");
      return;
    }

    const attr = readAttribution();
    const payload = {
      action: "order",
      key: key.current,
      name: name.trim(),
      phone: normalizePhone(phone),
      email: email.trim(),
      city: city.trim(),
      address: address.trim(),
      note: note.trim(),
      sku: product.slug,
      pkg: selected.id,
      source: attr.source,
      campaign: attr.campaign,
      page: window.location.pathname,
      ms: Date.now() - started.current,
      website,
    };

    setBusy(true);
    let lastErr = "We couldn't save your order. Please check your internet and try again.";
    for (let i = 0; i < 4; i++) {
      setAttempt(i);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      try {
        const res = await fetch(site.orderEndpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
          signal: ctrl.signal,
        });
        const data = await res.json();
        clearTimeout(timer);
        if (data.ok) {
          const orderId = String(data.orderId || "");
          const value = Number(data.total) || total;
          const firedKey = `eb_purchase_${orderId}`;
          if (!data.repeat && !data.spam && !sessionStorage.getItem(firedKey)) {
            sessionStorage.setItem(firedKey, "1");
            await Promise.race([identifyBuyer(payload.phone, payload.email), new Promise((r) => setTimeout(r, 1500))]);
            track(
              "Purchase",
              {
                value,
                currency: "PKR",
                content_name: product.name,
                content_ids: [product.slug],
                content_type: "product",
                num_items: selected.qty,
                order_id: orderId,
              },
              orderId,
            );
          }
          key.current = newKey();
          const q = new URLSearchParams({ id: orderId, total: String(value), name: payload.name.split(" ")[0] });
          router.push(`/thank-you/?${q.toString()}`);
          return;
        }
        // A clear "no" from the server (bad phone etc.) — do not retry.
        lastErr = data.error || lastErr;
        if (!/busy|try again|dobara/i.test(lastErr)) break;
      } catch {
        clearTimeout(timer);
      }
      await new Promise((r) => setTimeout(r, 800 * 2 ** i));
    }
    setBusy(false);
    setFailure(lastErr);
  }

  const waText = [
    `Order: ${product.name} — ${selected.label}`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    `City: ${city}`,
    `Address: ${address}`,
    `COD total: ${formatPkr(total)}`,
  ].join("\n");

  return (
    <form
      id="order"
      onSubmit={submit}
      onInput={onFirstInput}
      noValidate
      className={`relative rounded-[32px] border border-gold/30 bg-white shadow-lift ${compact ? "p-5 sm:p-6" : "p-5 sm:p-8"}`}
    >
      <div className="text-center">
        <p className="eyebrow">Cash on delivery</p>
        <h2 className="mt-2 font-display text-3xl sm:text-[34px]">Place your order</h2>
        <p className="mt-2 text-sm text-stone">Pay when your parcel arrives. We confirm every order on WhatsApp.</p>
      </div>

      <fieldset className="mt-6">
        <legend className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
          1 · Choose your set
        </legend>
        <div className="space-y-2.5">
          {product.packages.map((pkg) => {
            const on = pkgId === pkg.id;
            const off = Math.round((1 - pkg.price / pkg.compareAt) * 100);
            return (
              <label
                key={pkg.id}
                className={`relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition ${
                  on ? "border-ink bg-cream shadow-card" : "border-ink/15 bg-cream-light hover:border-ink/40"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="pkg"
                    value={pkg.id}
                    checked={on}
                    onChange={() => setPkgId(pkg.id)}
                    className="h-[18px] w-[18px] accent-[#16140F]"
                  />
                  <span>
                    <span className="block font-medium">{pkg.label}</span>
                    <span className="text-xs text-stone">
                      {pkg.qty > 1 ? `${formatPkr(Math.round(pkg.price / pkg.qty))} each · ` : ""}
                      {deliveryFor(pkg.price) === 0 ? "Free delivery" : `+ ${formatPkr(site.deliveryFee)} delivery`}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-right">
                  <span className="block font-semibold tabular-nums">{formatPkr(pkg.price)}</span>
                  <span className="text-xs tabular-nums text-stone-muted line-through">{formatPkr(pkg.compareAt)}</span>
                </span>
                {pkg.badge ? (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
                    {pkg.badge}
                  </span>
                ) : off >= 30 ? (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                    {off}% off
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-6 grid gap-3.5">
        <legend className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
          2 · Delivery details
        </legend>
        <Field id="name" label="Full name" error={errors.name}>
          <input
            id="f-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="input"
            autoComplete="name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "e-name" : undefined}
            maxLength={80}
          />
        </Field>
        <Field id="phone" label="Mobile number (WhatsApp)" error={errors.phone}>
          <input
            id="f-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03XX XXXXXXX"
            inputMode="tel"
            type="tel"
            className="input tabular-nums"
            autoComplete="tel"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "e-phone" : undefined}
            maxLength={16}
          />
        </Field>
        <Field id="city" label="City" error={errors.city}>
          <input
            id="f-city"
            list="pk-cities"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Lahore, Karachi…"
            className="input"
            autoComplete="address-level2"
            aria-invalid={!!errors.city}
            aria-describedby={errors.city ? "e-city" : undefined}
            maxLength={60}
          />
          <datalist id="pk-cities">
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field id="address" label="Complete address" error={errors.address}>
          <textarea
            id="f-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House no., street, area / mohalla, nearby landmark"
            rows={3}
            className="input resize-none"
            autoComplete="street-address"
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? "e-address" : undefined}
            maxLength={400}
          />
        </Field>
        {more ? (
          <>
            <Field id="email" label="Email (for your order confirmation)" error={errors.email}>
              <input
                id="f-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                type="email"
                inputMode="email"
                className="input"
                autoComplete="email"
                autoCapitalize="off"
                spellCheck={false}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "e-email" : undefined}
                maxLength={120}
              />
            </Field>
            <Field id="note" label="Note (optional)">
              <input
                id="f-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. call before delivery"
                className="input"
                maxLength={300}
              />
            </Field>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setMore(true)}
            className="-mt-1 cursor-pointer justify-self-start text-[13px] text-stone underline decoration-gold underline-offset-4 hover:text-ink"
          >
            + Add email or delivery note (optional)
          </button>
        )}
        {/* Honeypot — hidden from people, bots fill it. */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
      </fieldset>

      <dl className="mt-6 space-y-2 rounded-2xl bg-cream-light p-4 text-sm">
        <Row k={`${product.shortName} · ${selected.label}`} v={formatPkr(selected.price)} />
        <Row k="Delivery" v={delivery === 0 ? "Free" : formatPkr(delivery)} />
        {saving > 0 ? <Row k="You save" v={formatPkr(saving)} gold /> : null}
        <div className="flex items-baseline justify-between border-t border-ink/10 pt-3">
          <dt className="font-medium">Total · pay on delivery</dt>
          <dd className="shrink-0 whitespace-nowrap font-display text-2xl tabular-nums">{formatPkr(total)}</dd>
        </div>
      </dl>

      {failure ? (
        <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {failure}
          <a
            href={waLink(site.whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex cursor-pointer items-center gap-2 font-medium text-leaf underline"
          >
            <IconWhatsApp className="h-4 w-4" /> Send this order on WhatsApp instead
          </a>
        </div>
      ) : null}

      <DeliveryEstimate className="mt-5 justify-center" />

      <button
        type="submit"
        disabled={busy}
        className="group relative mt-4 flex h-14 w-full cursor-pointer items-center justify-center overflow-hidden rounded-full bg-ink text-[13px] font-medium uppercase tracking-[0.2em] text-white transition hover:bg-ink-soft disabled:cursor-wait disabled:opacity-80"
      >
        <span className="absolute inset-0 animate-shine bg-[linear-gradient(110deg,transparent_35%,rgba(230,205,142,.28)_50%,transparent_65%)] bg-[length:200%_100%] motion-reduce:hidden" />
        <span className="relative">
          {busy ? (attempt > 0 ? "Connecting again…" : "Saving your order…") : `Confirm order · ${formatPkr(total)}`}
        </span>
      </button>

      <ul className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] leading-tight text-stone">
        <li className="flex flex-col items-center gap-1.5">
          <IconCash className="h-5 w-5 text-gold-deep" /> Pay on delivery
        </li>
        <li className="flex flex-col items-center gap-1.5">
          <IconTruck className="h-5 w-5 text-gold-deep" /> {site.deliveryDays}
        </li>
        <li className="flex flex-col items-center gap-1.5">
          <IconShield className="h-5 w-5 text-gold-deep" /> WhatsApp confirm
        </li>
      </ul>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="mb-1.5 block text-[13px] font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`e-${id}`} className="mt-1.5 text-[13px] text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Row({ k, v, gold }: { k: string; v: string; gold?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-stone">{k}</dt>
      <dd className={`shrink-0 whitespace-nowrap tabular-nums ${gold ? "font-medium text-gold-deep" : ""}`}>{v}</dd>
    </div>
  );
}
