"use client";

import Link from "next/link";
import { Star, Truck, Shield, Headphones, Zap, CheckCircle } from "lucide-react";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-primary)]/5 via-transparent to-transparent pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20">
        {/* Top banner */}
        <div className="flex justify-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-full text-xs">
            <span className="w-2 h-2 bg-[var(--color-primary)] rounded-full animate-pulse" />
            <span className="text-[var(--color-text-muted)]">
              Instant delivery after payment
            </span>
            <span className="text-[var(--color-text-muted)]">·</span>
            <span className="text-[var(--color-text-muted)]">
              Trusted access. Fast support. Naija prices.
            </span>
            <a
              href="https://wa.me/2347014841317"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-primary)] hover:underline font-medium ml-1"
            >
              Chat with us
            </a>
          </div>
        </div>

        {/* Main hero */}
        <div className="text-center max-w-3xl mx-auto animate-slide-up">
          <p className="text-sm font-medium text-[var(--color-primary)] mb-4 tracking-wide uppercase">
            Nigeria&apos;s social account marketplace
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
            The social logs you need.{" "}
            <em className="gradient-text not-italic">E dey for here.</em>
          </h1>
          <p className="mt-6 text-lg text-[var(--color-text-muted)] max-w-xl mx-auto leading-relaxed">
            Get quality Facebook, Instagram, LinkedIn, TikTok, X and Snapchat
            accounts with fast delivery and real human support.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="px-8 py-3.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-[var(--color-primary)]/20"
            >
              Browse available logs
            </Link>
            <a
              href="https://wa.me/2347014841317"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-primary)]/40 text-white font-semibold rounded-xl transition-all"
            >
              Talk to support
            </a>
          </div>
        </div>

        {/* Social proof */}
        <div className="mt-12 flex justify-center animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {["J", "D", "A", "O", "K", "M"].map((initial, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-[var(--color-surface-2)] border-2 border-[var(--color-bg)] flex items-center justify-center text-[10px] font-bold text-[var(--color-text-muted)]"
                >
                  {initial}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-yellow-400 text-yellow-400"
                />
              ))}
            </div>
            <span className="text-sm text-[var(--color-text-muted)]">
              Loved by 2,000+ happy customers
            </span>
          </div>
        </div>

        {/* Feature pills */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 stagger-children">
          {[
            { icon: <Zap className="w-4 h-4" />, label: "Instant delivery", sub: "Right after payment" },
            { icon: <CheckCircle className="w-4 h-4" />, label: "267 available", sub: "Popular logs in stock" },
            { icon: <Shield className="w-4 h-4" />, label: "Secure checkout", sub: "Your payment stays protected" },
            { icon: <Truck className="w-4 h-4" />, label: "Fast delivery", sub: "Details sent in minutes" },
            { icon: <CheckCircle className="w-4 h-4" />, label: "Quality checked", sub: "Every log is reviewed" },
            { icon: <Headphones className="w-4 h-4" />, label: "Naija support", sub: "Real help when you need it" },
          ].map((f, i) => (
            <div
              key={i}
              className="flex flex-col items-center text-center p-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl hover:border-[var(--color-primary)]/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] mb-3">
                {f.icon}
              </div>
              <p className="text-sm font-semibold text-white">{f.label}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                {f.sub}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
