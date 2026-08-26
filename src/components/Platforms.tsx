import { platformMeta, type Platform } from "@/lib/data";
import Link from "next/link";

export function Platforms() {
  const platforms = Object.entries(platformMeta) as [
    Platform,
    (typeof platformMeta)[Platform]
  ][];

  return (
    <section className="py-20 bg-white border-y border-[var(--color-border)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-[11px] font-bold text-[var(--color-primary-dark)] uppercase tracking-[0.2em] mb-2">
            All your favourites
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text)]">
            One plug. Every platform.
          </h2>
          <p className="mt-3 text-[var(--color-text-muted)]">
            Whatever social account you need, we most likely have am.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {platforms.map(([name, meta]) => (
            <Link
              key={name}
              href={`/shop?platform=${encodeURIComponent(name)}`}
              className="group flex flex-col items-center gap-3 p-6 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-2xl hover:border-[var(--color-primary)]/50 hover:shadow-lg hover:shadow-[#0d5c2c]/5 hover:-translate-y-1 transition-all"
            >
              <span
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold transition-transform group-hover:scale-110"
                style={{
                  backgroundColor: `${meta.color}18`,
                  color: meta.color,
                }}
              >
                {meta.icon}
              </span>
              <div className="text-center">
                <p className="text-sm font-bold text-[var(--color-text)]">
                  {name}
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  {meta.productCount} product types
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
