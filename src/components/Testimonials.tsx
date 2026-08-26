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
    setCurrent((c) => (c === 0 ? testimonials.length - 1 : c + 1));

  const t = testimonials[current];

  return (
    <section className="py-20 bg-[var(--color-bg)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-[11px] font-bold text-[var(--color-primary-dark)] uppercase tracking-[0.2em] mb-2">
            Customer reviews
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text)]">
            What our customers{" "}
            <span className="font-accent font-normal text-[var(--color-primary-dark)]">
              dey say
            </span>
          </h2>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="relative bg-white border border-[var(--color-border)] rounded-2xl p-8 shadow-sm">
            {/* Stars */}
            <div className="flex items-center gap-1 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-5 h-5",
                    i < t.rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-[var(--color-border)]"
                  )}
                />
              ))}
            </div>

            {/* Quote */}
            <blockquote className="text-lg text-[var(--color-text)] leading-relaxed mb-6">
              &ldquo;{t.text}&rdquo;
            </blockquote>

            {/* Author */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#e5f5e9] flex items-center justify-center text-sm font-extrabold text-[var(--color-deep)]">
                {t.initials}
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--color-text)]">
                  {t.name}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Verified customer · {t.location}
                </p>
              </div>
            </div>

            {/* Nav */}
            <div className="absolute top-1/2 -translate-y-1/2 -left-4">
              <button
                onClick={prev}
                aria-label="Previous testimonial"
                className="w-8 h-8 rounded-full bg-white border border-[var(--color-border)] shadow-sm flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)]/50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 -right-4">
              <button
                onClick={next}
                aria-label="Next testimonial"
                className="w-8 h-8 rounded-full bg-white border border-[var(--color-border)] shadow-sm flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)]/50 transition-colors"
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
                aria-label={`Go to testimonial ${i + 1}`}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === current
                    ? "bg-[var(--color-deep)] w-6"
                    : "bg-[var(--color-border)] w-2 hover:bg-[var(--color-primary)]/40"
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
              className="text-center p-5 bg-white border border-[var(--color-border)] rounded-2xl shadow-sm"
            >
              <p className="font-display text-2xl font-extrabold text-[var(--color-deep)]">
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
