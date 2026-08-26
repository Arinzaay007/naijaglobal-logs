"use client";

import { useState } from "react";
import { products, type Platform } from "@/lib/data";
import { ProductCard } from "./ProductCard";
import { cn } from "@/lib/utils";
import { Search, ArrowRight } from "lucide-react";
import Link from "next/link";

const filters: ("All" | Platform)[] = [
  "All",
  "Facebook",
  "Instagram",
  "X (Twitter)",
  "LinkedIn",
  "TikTok",
  "Snapchat",
];

export function ShopPreview() {
  const [active, setActive] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = products.filter((p) => {
    const matchPlatform = active === "All" || p.platform === active;
    const matchQuery =
      !query ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.platform.toLowerCase().includes(query.toLowerCase());
    return matchPlatform && matchQuery;
  });

  return (
    <section id="shop" className="py-20 bg-[var(--color-bg)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-10">
          <p className="text-[11px] font-bold text-[var(--color-primary-dark)] uppercase tracking-[0.2em] mb-2">
            Shop the catalogue
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text)]">
            Find your next account
          </h2>
          <p className="mt-3 text-[var(--color-text-muted)]">
            Choose a platform, check what is in stock, and get started.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Search accounts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[var(--color-border)] rounded-lg text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/60 focus:ring-2 focus:ring-[var(--color-primary)]/15 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full sm:w-auto">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActive(f)}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition-all",
                  active === f
                    ? "bg-[var(--color-deep)] text-white shadow-sm"
                    : "bg-white border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-primary)]/40"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger-children">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-[var(--color-text-muted)]">
              No products found. Try a different filter.
            </p>
          </div>
        )}

        {/* View all */}
        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-[var(--color-border)] hover:border-[var(--color-primary)]/50 text-[var(--color-text)] font-bold rounded-xl shadow-sm transition-all"
          >
            View all {products.length} products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
