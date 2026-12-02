import { site } from "@/lib/site";
import { IconPlus } from "./Icons";

export const faq = [
  {
    q: "Order kaise karun?",
    a: "Package chunein, naam, mobile number aur address likhein aur “Confirm order” dabayein. Bas — koi account ya card nahi chahiye. Hum WhatsApp par confirm karte hain.",
  },
  {
    q: "Kya Cash on Delivery hai?",
    a: "Ji haan, poore Pakistan mein. Parcel milne par rider ko paise dein.",
  },
  {
    q: "Delivery kitne din mein hogi aur kitni charges hain?",
    a: `Aam taur par ${site.deliveryDays}. Delivery Rs ${site.deliveryFee} hai, aur Rs ${site.freeDeliveryFrom.toLocaleString("en-PK")} se upar ke order par free.`,
  },
  {
    q: "Kya ye products original hain?",
    a: "Ye wahi Edit Beauty range hai jo hamare Dubai store par bikti hai, sealed packing mein.",
  },
  {
    q: "Sensitive skin par use kar sakti hoon?",
    a: "Har skin alag hoti hai. Pehli dafa use se 24 ghante pehle kalai ke andar thori si laga kar patch-test karein. Irritation ho to use band kar dein.",
  },
  {
    q: "Order ke baad koi sawal ho to?",
    a: "WhatsApp par message karein — order ID bata dein, hum foran madad karenge.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-24" data-reveal>
      <p className="eyebrow text-center">Questions</p>
      <h2 className="mt-3 text-center font-display text-4xl sm:text-5xl">Aap ke sawal</h2>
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
