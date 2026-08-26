"use client";

import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  Star,
  Package,
  ShieldCheck,
  Zap,
  BadgeCheck,
  Headphones,
} from "lucide-react";

/* Decorative mini-QR for the poster (purely visual) */
function MiniQR() {
  const cells = [
    1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0,
    1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1,
    0,
  ];
  return (
    <div className="bg-white rounded-[4px] p-1 grid grid-cols-7 gap-[1px] w-8 h-8 shrink-0">
      {cells.map((c, i) => (
        <span
          key={i}
          className={c ? "bg-[#101410]" : "bg-white"}
          style={{ width: "100%", height: "100%" }}
        />
      ))}
    </div>
  );
}

const features = [
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    label: "Secure checkout",
    sub: "Your payment stays protected",
  },
  {
    icon: <Zap className="w-5 h-5" />,
    label: "Fast delivery",
    sub: "Details sent in minutes",
  },
  {
    icon: <BadgeCheck className="w-5 h-5" />,
    label: "Quality checked",
    sub: "Every log is reviewed",
  },
  {
    icon: <Headphones className="w-5 h-5" />,
    label: "Naija support",
    sub: "Real help when you need it",
  },
];

export function Hero() {
  return (
    <section id="top">
      {/* ===== Green hero ===== */}
      <div className="relative overflow-hidden hero-bg text-white">
        {/* Decorative rings */}
        <div className="absolute -top-48 -right-48 w-[560px] h-[560px] rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute -bottom-64 -left-56 w-[640px] h-[640px] rounded-full border border-white/10 pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-2 gap-14 lg:gap-8 items-center">
            {/* ===== Left: copy ===== */}
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-lime)]/35 bg-white/5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-lime)]">
                <span className="w-1.5 h-1.5 bg-[var(--color-lime)] rounded-full animate-pulse" />
                Nigeria&apos;s social account marketplace
              </div>

              <h1 className="font-display mt-6 text-[44px] sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.03em] leading-[1.02]">
                The social logs
                <br />
                you need.
                <br />
                <span className="text-[var(--color-lime)]">
                  E dey for here.
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-white/70 max-w-md leading-relaxed">
                Get quality Facebook, Instagram, LinkedIn, TikTok, X and
                Snapchat accounts with fast delivery and real human support.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[var(--color-lime)] hover:bg-[#b8f04a] text-[#0c2b12] font-bold rounded-xl transition-all shadow-lg shadow-black/20"
                >
                  Browse available logs
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="https://wa.me/2347014841317"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  Talk to support
                </a>
              </div>

              {/* Social proof */}
              <div className="mt-9 flex items-center gap-3">
                <div className="flex -space-x-1.5">
                  {[
                    { t: "JD", c: "bg-[#14532d]" },
                    { t: "AO", c: "bg-[#a13b2a]" },
                    { t: "KM", c: "bg-[#5b21b6]" },
                  ].map((a) => (
                    <div
                      key={a.t}
                      className={`w-8 h-8 rounded-full ${a.c} border-2 border-[#0a4d24] flex items-center justify-center text-[9px] font-bold text-white`}
                    >
                      {a.t}
                    </div>
                  ))}
                  <div className="w-8 h-8 rounded-full bg-[var(--color-lime)] border-2 border-[#0a4d24] flex items-center justify-center">
                    <Star className="w-3.5 h-3.5 fill-[#0c2b12] text-[#0c2b12]" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-[var(--color-lime)] text-[var(--color-lime)]"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-white/60 mt-0.5">
                    Loved by 2,000+ happy customers
                  </p>
                </div>
              </div>
            </div>

            {/* ===== Right: tilted poster ===== */}
            <div className="relative mx-auto w-full max-w-[360px] lg:max-w-[380px] animate-fade-in">
              <div className="relative rotate-[3deg] rounded-[26px] overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-black/40 bg-gradient-to-b from-[#128a41] to-[#07401e]">
                {/* Poster header */}
                <div className="pt-7 pb-4 text-center px-6">
                  <p className="font-display text-2xl font-extrabold tracking-tight text-white">
                    Naija<span className="text-[var(--color-lime)]">g</span>lobal
                  </p>
                  <p className="mt-1 text-[9px] font-bold tracking-[0.45em] text-white/70">
                    <span className="text-[var(--color-lime)]">—</span> LOGS{" "}
                    <span className="text-[var(--color-lime)]">—</span>
                  </p>
                  <p className="mt-3 text-[13px] font-semibold text-white/90 leading-snug">
                    Bros, that social media account
                    <br />
                    wey you dey find?
                  </p>
                </div>

                {/* Poster headline + platforms */}
                <div className="flex items-start justify-between px-6 pb-3">
                  <p className="font-display font-black leading-[0.95] text-[38px] tracking-tight">
                    E DEY
                    <br />
                    <span className="text-[var(--color-lime)]">FOR</span>
                    <br />
                    HERE!
                  </p>
                  <div className="text-right text-[10px] font-semibold text-white/80 leading-relaxed pt-1">
                    LinkedIn{" "}
                    <span className="text-[var(--color-lime)]">{"//"}</span>{" "}
                    Facebook
                    <br />
                    Instagram{" "}
                    <span className="text-[var(--color-lime)]">{"//"}</span>{" "}
                    TikTok
                    <br />
                    Snapchat{" "}
                    <span className="text-[var(--color-lime)]">{"//"}</span>{" "}
                    X(Twitter)
                  </div>
                </div>

                {/* Poster art */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/poster-art.jpg"
                  alt="Happy customer pointing at available social accounts"
                  className="w-full h-[300px] object-cover object-top"
                />

                {/* Poster bottom bar */}
                <div className="flex items-center justify-between gap-3 px-5 py-3 bg-black/30">
                  <p className="text-[10px] font-semibold text-white/80">
                    We are always available{" "}
                    <span className="text-[var(--color-lime)] font-bold">
                      24/7
                    </span>
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="bg-[var(--color-lime)] rounded-md px-2.5 py-1.5 text-center leading-none">
                      <p className="text-[6px] font-extrabold tracking-widest text-[#0c2b12]">
                        WHATSAPP
                      </p>
                      <p className="text-[10px] font-extrabold text-[#0c2b12] mt-0.5">
                        07014841317
                      </p>
                    </div>
                    <MiniQR />
                  </div>
                </div>
              </div>

              {/* Floating chip: stock */}
              <div className="absolute -top-3 -right-3 sm:-right-8 bg-white rounded-xl shadow-xl shadow-black/20 px-4 py-2.5 flex items-center gap-2.5 animate-fade-in">
                <span className="w-2 h-2 bg-[var(--color-primary)] rounded-full animate-pulse" />
                <div>
                  <p className="text-xs font-bold text-[var(--color-text)]">
                    267 available
                  </p>
                  <p className="text-[10px] text-[var(--color-text-muted)]">
                    Popular logs in stock
                  </p>
                </div>
              </div>

              {/* Floating chip: delivery */}
              <div className="absolute bottom-24 -left-4 sm:-left-14 bg-white rounded-xl shadow-xl shadow-black/20 px-4 py-3 flex items-center gap-3 animate-fade-in">
                <span className="w-9 h-9 rounded-lg bg-[#e5f5e9] text-[var(--color-deep)] flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--color-text)]">
                    Instant delivery
                  </p>
                  <p className="text-[10px] text-[var(--color-text-muted)]">
                    Right after payment
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Feature strip ===== */}
      <div className="bg-white border-b border-[var(--color-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <div
                key={f.label}
                className={`flex items-center gap-3.5 py-6 px-2 lg:px-6 ${
                  i > 0 ? "lg:border-l lg:border-[var(--color-border)]" : ""
                }`}
              >
                <span className="w-10 h-10 shrink-0 rounded-lg bg-[#e5f5e9] text-[var(--color-deep)] flex items-center justify-center">
                  {f.icon}
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--color-text)]">
                    {f.label}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    {f.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
