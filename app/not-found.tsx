import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
      <div>
        <img src="/brand/logo.png" alt="Edit Beauty" className="mx-auto h-12 w-auto" />
        <p className="eyebrow mt-8">Page not found</p>
        <h1 className="mt-3 font-display text-5xl">This page has moved</h1>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 cursor-pointer items-center rounded-full bg-ink px-8 text-[12px] uppercase tracking-[0.2em] text-white"
        >
          Back to Edit Beauty
        </Link>
      </div>
    </main>
  );
}
