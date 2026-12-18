"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { IconCheck, IconWhatsApp } from "@/components/Icons";
import { formatPkr, site, waLink } from "@/lib/site";

function ThanksInner() {
  const q = useSearchParams();
  const id = q.get("id") || "";
  const name = q.get("name") || "";
  const total = Number(q.get("total") || 0);

  return (
    <main className="relative overflow-hidden bg-gradient-to-b from-cream to-cream-light">
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:py-28">
        <div className="mx-auto grid h-20 w-20 animate-rise place-items-center rounded-full border border-gold/50 bg-white shadow-lift">
          <IconCheck className="h-9 w-9 text-gold-deep" />
        </div>
        <p className="eyebrow mt-8">Order received</p>
        <h1 className="mt-3 font-display text-5xl">
          Thank you{name ? <span className="font-serif italic text-gold-deep">, {name}</span> : null}!
        </h1>
        <p className="mt-4 text-stone">
          Your cash on delivery order has been saved. We will confirm it shortly on WhatsApp or by call, then your parcel
          will be dispatched.
        </p>

        {id ? (
          <div className="mx-auto mt-8 max-w-sm rounded-3xl border border-gold/30 bg-white p-6 text-left shadow-card">
            <div className="flex justify-between text-sm">
              <span className="text-stone">Order ID</span>
              <span className="font-semibold tabular-nums">{id}</span>
            </div>
            {total ? (
              <div className="mt-2 flex justify-between text-sm">
                <span className="text-stone">Pay on delivery</span>
                <span className="font-semibold tabular-nums">{formatPkr(total)}</span>
              </div>
            ) : null}
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-stone">Delivery</span>
              <span>{site.deliveryDays}</span>
            </div>
          </div>
        ) : null}

        <ol className="mx-auto mt-10 max-w-sm space-y-4 text-left text-sm">
          {["Order saved", "We confirm on WhatsApp / call", "Parcel dispatched", "Pay cash at your door"].map((s, i) => (
            <li key={s} className="flex items-center gap-4">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display ${
                  i === 0 ? "bg-ink text-white" : "border border-gold/50 text-gold-deep"
                }`}
              >
                {i + 1}
              </span>
              <span className={i === 0 ? "font-medium" : "text-stone"}>{s}</span>
            </li>
          ))}
        </ol>

        <a
          href={waLink(site.whatsapp, `Hello! My order ID is ${id}. I would like to confirm it.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex h-14 cursor-pointer items-center gap-2 rounded-full bg-leaf px-8 text-[12px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-leaf-dark"
        >
          <IconWhatsApp className="h-5 w-5" /> Confirm on WhatsApp
        </a>
        <div className="mt-6">
          <Link href="/shop/" className="cursor-pointer text-sm underline decoration-gold underline-offset-4">
            Continue browsing
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense>
      <ThanksInner />
    </Suspense>
  );
}
