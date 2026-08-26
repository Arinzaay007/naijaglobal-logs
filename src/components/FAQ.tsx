"use client";

import { useState } from "react";
import { faqs } from "@/lib/data";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-[var(--color-surface)]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-medium text-[var(--color-primary)] uppercase tracking-wide mb-2">
            Need help?
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold">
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
              className="border border-[var(--color-border)] rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-[var(--color-surface-2)] transition-colors"
              >
                <span className="font-medium text-white pr-4">{faq.q}</span>
                <ChevronDown
                  className={cn(
                    "w-5 h-5 shrink-0 text-[var(--color-text-muted)] transition-transform",
                    open === i && "rotate-180"
                  )}
                />
              </button>
              {open === i && (
                <div className="px-5 pb-5">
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
            className="inline-flex items-center gap-2 text-sm text-[var(--color-primary)] hover:underline font-medium"
          >
            Chat with support →
          </a>
        </div>
      </div>
    </section>
  );
}
