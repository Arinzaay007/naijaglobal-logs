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
                <span className="font-accent font-normal text-[var(--color-lime)]">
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
              <div className="relative rotate-[3deg] rounded-[26px] overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/poster.jpg"
                  alt="Naijaglobal Logs poster — Bros, that social media account wey you dey find? E dey for here! We are always available 24/7. WhatsApp 07014841317"
                  className="w-full h-auto block"
                />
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
