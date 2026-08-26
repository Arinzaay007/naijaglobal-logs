"use client";

import { useCartStore } from "@/lib/store";
import { useWalletStore } from "@/lib/wallet";
import { generateOrderId } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Coins,
  CheckCircle,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

export default function CheckoutPage() {
  const { items, total, itemCount, clearCart } = useCartStore();
  const { balance, spendCoins, hasEnough } = useWalletStore();
  const [step, setStep] = useState<"review" | "success">("review");
  const [email, setEmail] = useState("");
  const [orderId] = useState(generateOrderId());
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const orderTotal = total();
  const canPay = hasEnough(orderTotal);

  if (items.length === 0 && step !== "success") {
    return (
      <section className="py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">No items in cart</h1>
        <Link
          href="/shop"
          className="text-[var(--color-primary)] hover:underline"
        >
          ← Go to shop
        </Link>
      </section>
    );
  }

  const handlePay = () => {
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setProcessing(true);

    setTimeout(() => {
      const success = spendCoins(
        orderTotal,
        `Order #${orderId} — ${itemCount()} item(s)`,
        orderId
      );

      if (success) {
        clearCart();
        setStep("success");
      } else {
        setError("Insufficient coin balance. Please top up your wallet.");
      }
      setProcessing(false);
    }, 1500);
  };

  if (step === "success") {
    return (
      <section className="py-20">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-[var(--color-primary)]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-3">
            Order Confirmed! 🎉
          </h1>
          <p className="text-[var(--color-text-muted)] mb-2">
            Paid with{" "}
            <span className="text-[var(--color-primary)] font-semibold">
              {orderTotal.toLocaleString()} NGC
            </span>{" "}
            from your wallet.
          </p>
          <p className="text-lg font-bold text-white mb-1">
            Order #{orderId}
          </p>
          <p className="text-sm text-[var(--color-text-muted)] mb-8">
            Login details will be delivered to your dashboard within minutes.
            Confirmation sent to{" "}
            <span className="text-white">{email}</span>.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
            >
              View my orders
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-white font-semibold rounded-xl transition-all"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to cart
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Wallet balance card */}
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Payment</h2>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-primary)]/10 rounded-full">
                  <Coins className="w-4 h-4 text-[var(--color-primary)]" />
                  <span className="text-sm font-semibold text-[var(--color-primary)]">
                    {balance.toLocaleString()} NGC
                  </span>
                </div>
              </div>

              <div className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                    <Coins className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">
                      Pay with NGC Coins
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {orderTotal.toLocaleString()} NGC will be deducted from
                      your wallet
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-[var(--color-primary)]" />
                </div>
              </div>

              {/* Balance check */}
              {canPay ? (
                <div className="flex items-center gap-2 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                  <p className="text-xs text-green-400">
                    Sufficient balance. After payment you&apos;ll have{" "}
                    <span className="font-semibold">
                      {(balance - orderTotal).toLocaleString()} NGC
                    </span>{" "}
                    remaining.
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-2 p-3 bg-red-500/5 border border-red-500/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-red-400 font-medium">
                      Insufficient balance
                    </p>
                    <p className="text-xs text-red-400/70 mt-0.5">
                      You need{" "}
                      {(orderTotal - balance).toLocaleString()} more NGC.
                    </p>
                    <Link
                      href="/coins"
                      className="inline-flex items-center gap-1 mt-2 text-xs text-[var(--color-primary)] hover:underline font-medium"
                    >
                      <ExternalLink className="w-3 h-3" /> Top up wallet
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Contact details */}
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Contact Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 transition-colors"
                  />
                  <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                    Order confirmation will be sent here.
                  </p>
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/5 border border-red-500/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Pay button */}
            <button
              onClick={handlePay}
              disabled={processing || !canPay}
              className="w-full py-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-lg"
            >
              {processing ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing payment...
                </>
              ) : (
                <>
                  <Coins className="w-5 h-5" />
                  Pay {orderTotal.toLocaleString()} NGC
                </>
              )}
            </button>
          </div>

          {/* Order summary */}
          <div>
            <div className="sticky top-24 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-[var(--color-text-muted)] line-clamp-1 flex-1">
                      {item.product.title} × {item.quantity}
                    </span>
                    <span className="text-white font-medium ml-4">
                      {(
                        item.product.price * item.quantity
                      ).toLocaleString()}{" "}
                      NGC
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-[var(--color-border)] pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">
                    Delivery
                  </span>
                  <span className="text-[var(--color-primary)]">Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="text-xl font-bold text-[var(--color-primary)]">
                    {orderTotal.toLocaleString()}{" "}
                    <span className="text-sm text-[var(--color-text-muted)] font-medium">
                      NGC
                    </span>
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">
                    Your balance
                  </span>
                  <span className="text-white font-medium">
                    {balance.toLocaleString()} NGC
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-[var(--color-text-muted)]">
                    After payment
                  </span>
                  <span
                    className={
                      canPay
                        ? "text-white font-medium"
                        : "text-red-400 font-medium"
                    }
                  >
                    {(balance - orderTotal).toLocaleString()} NGC
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
