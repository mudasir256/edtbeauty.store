import { socials, type SocialName } from "@/lib/site";
import { IconFacebook, IconInstagram, IconTikTok } from "./Icons";

const ICONS: Record<SocialName, (p: { className?: string }) => React.ReactElement> = {
  Instagram: IconInstagram,
  TikTok: IconTikTok,
  Facebook: IconFacebook,
};

/** Round icon links to the shop's Instagram, TikTok and Facebook. `tone` picks colours for a dark or light background. */
export function SocialLinks({ tone = "dark", tabIndex }: { tone?: "dark" | "light"; tabIndex?: number }) {
  const look =
    tone === "dark"
      ? "bg-white/[0.06] text-cream ring-white/15 hover:bg-gold hover:text-ink hover:ring-gold"
      : "bg-cream-light text-ink ring-gold/30 hover:bg-ink hover:text-gold-soft hover:ring-ink";
  return (
    <ul className="flex items-center gap-2.5">
      {socials.map((s) => {
        const Icon = ICONS[s.name];
        return (
          <li key={s.name}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer me"
              tabIndex={tabIndex}
              aria-label={`Edit Beauty on ${s.name} (${s.handle})`}
              title={`${s.name} · ${s.handle}`}
              className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full ring-1 transition duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${look}`}
            >
              <Icon className="h-[19px] w-[19px]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
