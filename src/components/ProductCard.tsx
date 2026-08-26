"use client";

import Link from "next/link";
import { useCartStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/data";
import { Star, Plus, Check } from "lucide-react";
import { useState } from "react";

const badgeClass: Record<string, string> = {
  Popular: "badge-popular",
  Hot: "badge-hot",
  "Best value": "badge-best",
  Verified: "badge-verified",
  Premium: "badge-premium",
};

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const inCart = items.some((i) => i.product.id === product.id);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <Link
      href={`/product/${product.id}`}
      className="group relative flex flex-col bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden hover:border-[var(--color-primary)]/40 transition-all hover:shadow-lg hover:shadow-[var(--color-primary)]/5"
    >
      {/* Badge */}
      {product.badge && (
        <span
          className={cn(
            "absolute top-3 left-3 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white rounded-full z-10",
            badgeClass[product.badge] || "bg-gray-600"
          )}
        >
          {product.badge}
        </span>
      )}

      {/* Header area */}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[var(--color-surface-2)] flex items-center justify-center text-sm font-bold text-[var(--color-text-muted)]">
              {product.icon}
            </span>
            <span className="text-xs font-medium text-[var(--color-text-muted)]">
              {product.platform}
            </span>
          </div>
          <span
            className={cn(
              "text-xs font-medium px-2 py-0.5 rounded-full",
              product.stock > 50
                ? "bg-green-500/10 text-green-400"
                : product.stock > 20
                ? "bg-yellow-500/10 text-yellow-400"
                : "bg-red-500/10 text-red-400"
            )}
          >
            {product.stock} in stock
          </span>
        </div>

        <div className="flex items-center gap-1.5 mb-2">
          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-medium text-white">
            {product.rating}
          </span>
          <span className="text-xs text-[var(--color-text-muted)]">
            ({product.reviews})
          </span>
        </div>

        <h3 className="text-[15px] font-semibold text-white leading-snug group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
          {product.title}
        </h3>
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)] leading-relaxed line-clamp-2">
          {product.description}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-auto p-5 pt-3 flex items-center justify-between border-t border-[var(--color-border)]">
        <div>
          <span className="text-xs text-[var(--color-text-muted)]">
            Per quantity
          </span>
          <p className="text-lg font-bold text-[var(--color-primary)]">
            {product.price.toLocaleString()}{" "}
            <span className="text-xs font-medium text-[var(--color-text-muted)]">
              NGC
            </span>
          </p>
        </div>
        <button
          onClick={handleAdd}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all",
            justAdded
              ? "bg-green-500/20 text-green-400"
              : inCart
              ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20"
              : "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]"
          )}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" /> Added
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" /> Add
            </>
          )}
        </button>
      </div>
    </Link>
  );
}
