"use client";

import { useCartStore } from "@/lib/store";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, total, itemCount } =
    useCartStore();

  if (items.length === 0) {
    return (
      <section className="py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-[var(--color-border)] mb-6" />
          <h1 className="text-2xl font-bold mb-3">Your cart is empty</h1>
          <p className="text-[var(--color-text-muted)] mb-8">
            Browse our catalogue and add some accounts to get started.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
          >
            Browse logs
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-white transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Continue shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Your Cart{" "}
              <span className="text-[var(--color-text-muted)] font-normal text-lg">
                ({itemCount()} {itemCount() === 1 ? "item" : "items"})
              </span>
            </h1>
          </div>
          <button
            onClick={clearCart}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            Clear all
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div
                key={item.product.id}
                className="flex gap-4 p-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl"
              >
                {/* Icon */}
                <div className="w-14 h-14 shrink-0 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center text-lg font-bold text-[var(--color-text-muted)]">
                  {item.product.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] mb-0.5">
                        {item.product.platform}
                      </p>
                      <h3 className="text-sm font-semibold text-white line-clamp-1">
                        {item.product.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--color-text-muted)] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {/* Quantity */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          item.quantity <= 1
                            ? removeItem(item.product.id)
                            : updateQuantity(
                                item.product.id,
                                item.quantity - 1
                              )
                        }
                        className="w-8 h-8 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center hover:border-[var(--color-primary)]/40 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-semibold w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        className="w-8 h-8 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center hover:border-[var(--color-primary)]/40 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Price */}
                    <p className="text-sm font-bold text-[var(--color-primary)]">
                      {(item.product.price * item.quantity).toLocaleString()}{" "}
                      <span className="text-xs text-[var(--color-text-muted)] font-medium">
                        NGC
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div>
            <div className="sticky top-24 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4">Order Summary</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">
                    Subtotal ({itemCount()} items)
                  </span>
                  <span className="text-white font-medium">
                    {total().toLocaleString()} NGC
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">
                    Delivery
                  </span>
                  <span className="text-[var(--color-primary)] font-medium">
                    Free
                  </span>
                </div>
                <div className="border-t border-[var(--color-border)] pt-3 flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold text-[var(--color-primary)]">
                    {total().toLocaleString()}{" "}
                    <span className="text-sm text-[var(--color-text-muted)] font-medium">
                      NGC
                    </span>
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="block w-full py-3.5 text-center bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-[var(--color-primary)]/20"
              >
                Proceed to checkout
              </Link>

              <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">
                Secure payment · Instant delivery
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
