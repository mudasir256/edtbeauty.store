"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { site, waLink } from "@/lib/site";
import { IconCash, IconTruck, IconWhatsApp, IconX } from "./Icons";
import { SocialLinks } from "./SocialLinks";

export type MenuItem = { slug: string; name: string; image: string; price: string; tag: string };

/** Phone navigation: a full-height drawer with every product, help links and WhatsApp. */
export function MobileMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  // Rendered into <body>: the sticky, blurred header would otherwise trap a fixed overlay inside itself.
  useEffect(() => setMounted(true), []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      openerRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="-ml-2 grid h-11 w-11 cursor-pointer place-items-center rounded-full transition hover:bg-cream md:hidden"
      >
        <span className="flex w-5 flex-col gap-[5px]" aria-hidden>
          <span className="h-px w-5 bg-ink" />
          <span className="h-px w-3.5 bg-ink" />
          <span className="h-px w-5 bg-ink" />
        </span>
      </button>

      {mounted
        ? createPortal(
            <div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`}
              aria-hidden={!open}
            >
              <button
                tabIndex={-1}
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className={`absolute inset-0 cursor-default bg-ink/45 backdrop-blur-[2px] transition-opacity duration-300 ${
                  open ? "opacity-100" : "opacity-0"
                }`}
              />
              <nav
                className={`absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-cream-light shadow-lift transition-transform duration-300 ease-out ${
                  open ? "translate-x-0" : "-translate-x-full"
                }`}
              >
                <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                  <img src="/brand/logo.png" alt="Edit Beauty" width={160} height={37} className="h-8 w-auto" />
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    aria-label="Close menu"
                    className="grid h-11 w-11 cursor-pointer place-items-center rounded-full hover:bg-cream"
                  >
                    <IconX className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-6">
                  <ul className="space-y-1 font-display text-[26px] leading-tight">
                    {[
                      ["Home", "/"],
                      ["Shop all", "/shop/"],
                      ["The ritual", "/#ritual"],
                      ["Questions", "/#faq"],
                    ].map(([label, href], i) => (
                      <li
                        key={href}
                        style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}
                        className={`transition duration-500 ${open ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"}`}
                      >
                        <Link
                          href={href}
                          tabIndex={open ? 0 : -1}
                          className="block cursor-pointer py-1.5 hover:text-gold-deep"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>

                  <p className="eyebrow mt-9">The collection</p>
                  <ul className="mt-3 divide-y divide-ink/[0.07]">
                    {items.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={`/products/${p.slug}/`}
                          tabIndex={open ? 0 : -1}
                          className="flex cursor-pointer items-center gap-3.5 py-3 transition hover:text-gold-deep"
                        >
                          <img
                            src={`${p.image}-640.webp`}
                            alt=""
                            width={52}
                            height={52}
                            loading="lazy"
                            className="h-[52px] w-[52px] shrink-0 rounded-2xl object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium">{p.name}</span>
                            <span className="text-xs text-stone">
                              {p.tag} · from {p.price}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 border-t border-ink/10 bg-cream px-5 py-5">
                  <p className="flex items-center gap-2 text-xs text-stone">
                    <IconCash className="h-4 w-4 text-gold-deep" /> Cash on delivery ·
                    <IconTruck className="h-4 w-4 text-gold-deep" /> {site.deliveryDays}
                  </p>
                  <a
                    href={waLink(site.whatsapp, "Assalam o Alaikum, Edit Beauty ke baare mein poochna tha.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={open ? 0 : -1}
                    className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-leaf text-sm font-medium text-white"
                  >
                    <IconWhatsApp className="h-5 w-5" /> Chat on WhatsApp
                  </a>
                  <div className="flex items-center justify-between pt-1">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-stone">Follow us</p>
                    <SocialLinks tone="light" tabIndex={open ? 0 : -1} />
                  </div>
                </div>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
