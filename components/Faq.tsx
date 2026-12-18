import { site } from "@/lib/site";
import { IconPlus } from "./Icons";

export const faq = [
  {
    q: "How do I place an order?",
    a: "Choose a package, enter your name, mobile number and address, and tap “Confirm order”. That’s it — no account or card needed. We confirm every order on WhatsApp.",
  },
  {
    q: "Is Cash on Delivery available?",
    a: "Yes, all over Pakistan. Pay the rider in cash when your parcel arrives.",
  },
  {
    q: "How long does delivery take, and what does it cost?",
    a: `Usually ${site.deliveryDays}. Delivery is completely free, all over Pakistan.`,
  },
  {
    q: "Are these products original?",
    a: "Yes. It is the same Edit Beauty range sold in our Dubai store, delivered in sealed packaging.",
  },
  {
    q: "Can I use it on sensitive skin?",
    a: "Every skin is different. Before first use, patch-test a little on the inside of your wrist 24 hours ahead. Stop using it if irritation occurs.",
  },
  {
    q: "What if I have a question after ordering?",
    a: "Message us on WhatsApp with your order ID and we’ll help you right away.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-24" data-reveal>
      <p className="eyebrow text-center">Questions</p>
      <h2 className="mt-3 text-center font-display text-4xl sm:text-5xl">Your questions</h2>
      <div className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
        {faq.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[15px] font-medium transition hover:text-gold-deep">
              {item.q}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/15 transition group-open:rotate-45 group-open:border-gold group-open:bg-gold-pale">
                <IconPlus className="h-4 w-4" />
              </span>
            </summary>
            <p className="pb-6 pr-12 text-[15px] leading-relaxed text-stone">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
