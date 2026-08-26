"use client";

import { useState } from "react";
import { faqs } from "@/lib/data";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-20 bg-white border-y border-[var(--color-border)]"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-[11px] font-bold text-[var(--color-primary-dark)] uppercase tracking-[0.2em] mb-2">
            Need help?
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text)]">
            Questions? We get answers.
          </h2>
          <p className="mt-3 text-[var(--color-text-muted)]">
            Everything you need to know before placing an order.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={cn(
                "border rounded-2xl overflow-hidden transition-colors bg-[var(--color-bg)]",
                open === i
                  ? "border-[var(--color-primary)]/40"
                  : "border-[var(--color-border)]"
              )}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-white transition-colors"
              >
                <span className="font-bold text-[var(--color-text)] pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  className={cn(
                    "w-5 h-5 shrink-0 text-[var(--color-text-muted)] transition-transform",
                    open === i && "rotate-180 text-[var(--color-primary-dark)]"
                  )}
                />
              </button>
              {open === i && (
                <div className="px-5 pb-5 bg-white">
                  <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <a
            href="https://wa.me/2347014841317"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-primary-dark)] hover:underline font-bold"
          >
            Chat with support →
          </a>
        </div>
      </div>
    </section>
  );
}
