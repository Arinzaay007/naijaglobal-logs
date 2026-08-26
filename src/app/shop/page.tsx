"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { products, type Platform } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { cn } from "@/lib/utils";
import { Search, SlidersHorizontal } from "lucide-react";
import { Suspense } from "react";

const filters: ("All" | Platform)[] = [
  "All",
  "Facebook",
  "Instagram",
  "X (Twitter)",
  "LinkedIn",
  "TikTok",
  "Snapchat",
];

const sortOptions = [
  { value: "popular", label: "Most Popular" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "stock", label: "Most in Stock" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const platformParam = searchParams.get("platform");

  const [active, setActive] = useState<string>(
    platformParam && filters.includes(platformParam as Platform)
      ? platformParam
      : "All"
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");

  const filtered = useMemo(() => {
    let result = products.filter((p) => {
      const matchPlatform = active === "All" || p.platform === active;
      const matchQuery =
        !query ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.platform.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase());
      return matchPlatform && matchQuery;
    });

    switch (sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "stock":
        result.sort((a, b) => b.stock - a.stock);
        break;
      default:
        result.sort((a, b) => b.reviews - a.reviews);
    }

    return result;
  }, [active, query, sort]);

  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold">Shop All Logs</h1>
          <p className="mt-2 text-[var(--color-text-muted)]">
            Browse our full catalogue of verified social media accounts.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Search accounts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 transition-colors"
            />
          </div>

          {/* Platform filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActive(f)}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                  active === f
                    ? "bg-[var(--color-primary)] text-white"
                    : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-white hover:border-[var(--color-primary)]/30"
                )}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[var(--color-text-muted)]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white px-3 py-2 focus:outline-none focus:border-[var(--color-primary)]/50"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-[var(--color-text-muted)] mb-6">
          Showing {filtered.length} of {products.length} products
        </p>

        {/* Product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger-children">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-lg text-[var(--color-text-muted)]">
              No products found.
            </p>
            <p className="text-sm text-[var(--color-text-muted)] mt-2">
              Try adjusting your search or filters.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-[var(--color-text-muted)]">Loading...</div>}>
      <ShopContent />
    </Suspense>
  );
}
