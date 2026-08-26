"use client";

import { useParams } from "next/navigation";
import { products } from "@/lib/data";
import { useCartStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  Star,
  Check,
  Shield,
  Truck,
  Headphones,
  Minus,
  Plus,
  ArrowLeft,
} from "lucide-react";
import { useState } from "react";

export default function ProductPage() {
  const params = useParams();
  const product = products.find((p) => p.id === params.id);
  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const [justAdded, setJustAdded] = useState(false);

  if (!product) {
    return (
      <section className="py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Link
          href="/shop"
          className="text-[var(--color-primary)] hover:underline"
        >
          ← Back to shop
        </Link>
      </section>
    );
  }

  const cartItem = items.find((i) => i.product.id === product.id);

  const handleAdd = () => {
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to shop
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left: Product info */}
          <div>
            {/* Platform badge */}
            <div className="flex items-center gap-2 mb-4">
              <span className="w-10 h-10 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-lg font-bold text-[var(--color-text-muted)]">
                {product.icon}
              </span>
              <span className="text-sm font-medium text-[var(--color-text-muted)]">
                {product.platform}
              </span>
              {product.badge && (
                <span className="ml-2 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white bg-[var(--color-primary)] rounded-full">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "w-4 h-4",
                      i < Math.floor(product.rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-[var(--color-border)]"
                    )}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-white">
                {product.rating}
              </span>
              <span className="text-sm text-[var(--color-text-muted)]">
                ({product.reviews} reviews)
              </span>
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

            <p className="mt-6 text-[var(--color-text-muted)] leading-relaxed">
              {product.description}
            </p>

            {/* Features */}
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wide">
                What&apos;s included
              </h3>
              <ul className="space-y-3">
                {product.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
                      <Check className="w-3 h-3 text-[var(--color-primary)]" />
                    </div>
                    <span className="text-sm text-[var(--color-text-muted)]">
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Trust badges */}
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { icon: <Shield className="w-4 h-4" />, label: "Quality checked" },
                { icon: <Truck className="w-4 h-4" />, label: "Fast delivery" },
                { icon: <Headphones className="w-4 h-4" />, label: "24/7 support" },
              ].map((b, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-1.5 p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-center"
                >
                  <span className="text-[var(--color-primary)]">{b.icon}</span>
                  <span className="text-[10px] text-[var(--color-text-muted)] font-medium">
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Purchase card */}
          <div>
            <div className="sticky top-24 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
              <div className="mb-6">
                <span className="text-sm text-[var(--color-text-muted)]">
                  Price per quantity
                </span>
                <p className="text-3xl font-bold text-[var(--color-primary)] mt-1">
                  {product.price.toLocaleString()}{" "}
                  <span className="text-base font-medium text-[var(--color-text-muted)]">
                    NGC
                  </span>
                </p>
              </div>

              {/* Quantity */}
              {cartItem ? (
                <div className="mb-4">
                  <label className="text-sm text-[var(--color-text-muted)] mb-2 block">
                    Quantity
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        cartItem.quantity <= 1
                          ? removeItem(product.id)
                          : updateQuantity(product.id, cartItem.quantity - 1)
                      }
                      className="w-10 h-10 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center hover:border-[var(--color-primary)]/40 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-lg font-semibold w-12 text-center">
                      {cartItem.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(product.id, cartItem.quantity + 1)
                      }
                      className="w-10 h-10 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center hover:border-[var(--color-primary)]/40 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                    Subtotal:{" "}
                    <span className="text-white font-semibold">
                      {(product.price * cartItem.quantity).toLocaleString()} NGC
                    </span>
                  </p>
                </div>
              ) : null}

              {/* Add to cart */}
              <button
                onClick={handleAdd}
                className={cn(
                  "w-full py-3.5 rounded-xl font-semibold text-sm transition-all",
                  justAdded
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white"
                )}
              >
                {justAdded
                  ? "✓ Added to cart"
                  : cartItem
                  ? "Add another"
                  : "Add to cart"}
              </button>

              {/* Go to cart */}
              {cartItem && (
                <Link
                  href="/cart"
                  className="block w-full mt-3 py-3.5 text-center rounded-xl font-semibold text-sm bg-[var(--color-bg)] border border-[var(--color-border)] hover:border-[var(--color-primary)]/40 text-white transition-all"
                >
                  Go to cart ({cartItem.quantity})
                </Link>
              )}

              {/* WhatsApp */}
              <a
                href="https://wa.me/2347014841317"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full mt-3 py-3.5 text-center rounded-xl font-semibold text-sm text-[var(--color-text-muted)] hover:text-white transition-colors"
              >
                Questions? Chat with support →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
