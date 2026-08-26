"use client";

import { useState } from "react";
import { testimonials } from "@/lib/data";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const [current, setCurrent] = useState(0);

  const prev = () =>
    setCurrent((c) => (c === 0 ? testimonials.length - 1 : c - 1));
  const next = () =>
    setCurrent((c) => (c === testimonials.length - 1 ? 0 : c + 1));

  const t = testimonials[current];

  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-medium text-[var(--color-primary)] uppercase tracking-wide mb-2">
            Customer reviews
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold">
            What our customers dey say
          </h2>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="relative bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8">
            {/* Stars */}
            <div className="flex items-center gap-1 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-5 h-5",
                    i < t.rating
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-[var(--color-border)]"
                  )}
                />
              ))}
            </div>

            {/* Quote */}
            <blockquote className="text-lg text-white leading-relaxed mb-6">
              &ldquo;{t.text}&rdquo;
            </blockquote>

            {/* Author */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/20 flex items-center justify-center text-sm font-bold text-[var(--color-primary)]">
                {t.initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Verified customer · {t.location}
                </p>
              </div>
            </div>

            {/* Nav */}
            <div className="absolute top-1/2 -translate-y-1/2 -left-4">
              <button
                onClick={prev}
                className="w-8 h-8 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center hover:border-[var(--color-primary)]/40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 -right-4">
              <button
                onClick={next}
                className="w-8 h-8 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center hover:border-[var(--color-primary)]/40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  i === current
                    ? "bg-[var(--color-primary)] w-6"
                    : "bg-[var(--color-border)]"
                )}
              />
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "2K+", label: "Happy customers" },
            { value: "4.9/5", label: "Average rating" },
            { value: "24/7", label: "Order availability" },
            { value: "< 5m", label: "Average delivery" },
          ].map((s, i) => (
            <div
              key={i}
              className="text-center p-5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl"
            >
              <p className="text-2xl font-bold text-[var(--color-primary)]">
                {s.value}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
