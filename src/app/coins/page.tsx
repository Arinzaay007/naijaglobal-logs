"use client";

import { useState } from "react";
import { coinPackages } from "@/lib/data";
import { useWallet } from "@/lib/use-wallet";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import {
  Coins,
  Check,
  ArrowRight,
  CreditCard,
  Wallet,
  Shield,
  Zap,
  Star,
  User,
  Lock,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

type PaymentMethod = "card" | "transfer";

export default function CoinsPage() {
  const { balance, requestDeposit } = useWallet();
  const { user, loading: authLoading } = useAuth();
  const [selected, setSelected] = useState<string>("standard");
  const [customAmount, setCustomAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("transfer");
  const [reference, setReference] = useState("");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [creditedAmount, setCreditedAmount] = useState(0);
  const [error, setError] = useState("");

  const selectedPkg = coinPackages.find((p) => p.id === selected);
  const isCustom = selected === "custom";
  const customCoins = parseInt(customAmount) || 0;

  const handlePurchase = async () => {
    if (!user) return;
    const coins = isCustom
      ? customCoins
      : (selectedPkg?.coins || 0) + (selectedPkg?.bonus || 0);
    if (coins <= 0) return;

    setError("");
    setProcessing(true);

    const baseDescription = isCustom
      ? "Coin deposit — Custom amount"
      : `Coin deposit — ${selectedPkg?.id} package${selectedPkg?.bonus ? ` (+${selectedPkg.bonus} bonus)` : ""}`;

    const ok = await requestDeposit(
      coins,
      baseDescription,
      reference.trim() || undefined
    );

    if (ok) {
      setCreditedAmount(coins);
      setSuccess(true);
    } else {
      setError(
        "We couldn't record your payment. Make sure your account is set up, then try again."
      );
    }
    setProcessing(false);
  };

  if (success) {
    return (
      <section className="py-20">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-6">
            <Coins className="w-10 h-10 text-[var(--color-primary)]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-3">
            Payment Submitted! ⏳
          </h1>
          <p className="text-[var(--color-text-muted)] mb-2">
            <span className="text-2xl font-bold text-[var(--color-primary)]">
              +{creditedAmount.toLocaleString()} NGC
            </span>{" "}
            is being verified.
          </p>
          <p className="text-sm text-[var(--color-text-muted)] mb-8">
            We&apos;ll confirm your payment and credit your wallet shortly.
            Your current balance is{" "}
            <span className="text-white font-semibold">
              {balance.toLocaleString()} NGC
            </span>
            — you can track the deposit in your wallet.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
            >
              Start shopping
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-white font-semibold rounded-xl transition-all"
            >
              View wallet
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
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)]/10 rounded-full mb-4">
            <Coins className="w-5 h-5 text-[var(--color-primary)]" />
            <span className="text-sm font-semibold text-[var(--color-primary)]">
              {balance.toLocaleString()} NGC
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              current balance
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold">Buy Coins</h1>
          <p className="mt-3 text-[var(--color-text-muted)] max-w-lg mx-auto">
            Fund your wallet with NGC coins and use them to purchase any account
            on the platform. 1 NGN = 1 NGC.
          </p>
        </div>

        {/* How it works */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: <Wallet className="w-5 h-5" />, title: "Buy coins", desc: "Deposit Naira and get NGC coins" },
            { icon: <Coins className="w-5 h-5" />, title: "Coins credited", desc: "Added to your wallet instantly" },
            { icon: <Zap className="w-5 h-5" />, title: "Shop freely", desc: "Use coins to buy any account" },
          ].map((s, i) => (
            <div
              key={i}
              className="text-center p-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl"
            >
              <div className="w-10 h-10 mx-auto rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] mb-2">
                {s.icon}
              </div>
              <p className="text-sm font-semibold text-white">{s.title}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                {s.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Coin packages */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold mb-4">Choose a package</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {coinPackages
                .filter((p) => p.id !== "custom")
                .map((pkg) => (
                  <button
                    key={pkg.id}
                    onClick={() => setSelected(pkg.id)}
                    className={cn(
                      "relative p-4 rounded-xl border text-left transition-all",
                      selected === pkg.id
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                        : "border-[var(--color-border)] hover:border-[var(--color-primary)]/30 bg-[var(--color-surface)]"
                    )}
                  >
                    {pkg.popular && (
                      <span className="absolute -top-2 left-3 px-2 py-0.5 text-[9px] font-bold uppercase bg-[var(--color-primary)] text-white rounded-full flex items-center gap-1">
                        <Star className="w-2.5 h-2.5" /> Popular
                      </span>
                    )}
                    <div className="flex items-center gap-1.5 mb-2">
                      <Coins className="w-4 h-4 text-[var(--color-primary)]" />
                      <span className="text-lg font-bold text-white">
                        {pkg.coins.toLocaleString()}
                      </span>
                    </div>
                    {pkg.bonus && (
                      <p className="text-xs text-[var(--color-primary)] font-medium mb-1">
                        + {pkg.bonus.toLocaleString()} bonus coins
                      </p>
                    )}
                    <p className="text-sm text-[var(--color-text-muted)]">
                      ₦{pkg.price.toLocaleString()}
                    </p>
                    {selected === pkg.id && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}

              {/* Custom amount */}
              <button
                onClick={() => setSelected("custom")}
                className={cn(
                  "relative p-4 rounded-xl border text-left transition-all",
                  selected === "custom"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/30 bg-[var(--color-surface)]"
                )}
              >
                <p className="text-sm font-semibold text-white mb-2">
                  Custom amount
                </p>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-sm text-[var(--color-text-muted)]">
                    ₦
                  </span>
                  <input
                    type="number"
                    placeholder="0"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setSelected("custom");
                    }}
                    onClick={() => setSelected("custom")}
                    className="w-full pl-7 pr-2 py-2 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                  />
                </div>
                {selected === "custom" && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            </div>

            {/* Payment method */}
            <h2 className="text-lg font-bold mb-4">Payment method</h2>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                {
                  id: "transfer" as const,
                  icon: <Wallet className="w-5 h-5" />,
                  label: "Bank Transfer",
                  desc: "Transfer to our account, coins credited on confirmation",
                },
                {
                  id: "card" as const,
                  icon: <CreditCard className="w-5 h-5" />,
                  label: "Card Payment",
                  desc: "Pay with debit/credit card, verified within minutes",
                },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-xl border text-left transition-all",
                    paymentMethod === m.id
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                      : "border-[var(--color-border)] hover:border-[var(--color-primary)]/30"
                  )}
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                      paymentMethod === m.id
                        ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                        : "bg-[var(--color-bg)] text-[var(--color-text-muted)]"
                    )}
                  >
                    {m.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {m.label}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {m.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Bank details for transfer */}
            {paymentMethod === "transfer" && (
              <div className="p-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl mb-6">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Transfer to:
                </h3>
                <div className="space-y-2">
                  {[
                    { label: "Bank", value: "Opay" },
                    { label: "Account Name", value: "Toheeb Damilare Lamido" },
                    { label: "Account Number", value: "7061356504" },
                  ].map((d) => (
                    <div key={d.label} className="flex justify-between text-sm">
                      <span className="text-[var(--color-text-muted)]">
                        {d.label}
                      </span>
                      <span className="text-white font-mono font-medium">
                        {d.value}
                      </span>
                    </div>
                  ))}
                </div>
                {/* Transfer reference */}
                <div className="mt-3">
                  <label className="block text-xs text-[var(--color-text-muted)] mb-1.5">
                    Transfer reference (optional — helps us find your payment faster)
                  </label>
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. OPAY 4821 9932 or your transfer ID"
                    className="w-full px-3 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 font-mono"
                  />
                </div>
                <p className="mt-3 text-xs text-[var(--color-text-muted)]">
                  After transferring, click &quot;Confirm Payment&quot; below.
                  We&apos;ll verify the transfer and credit your coins shortly.
                </p>
              </div>
            )}
          </div>

          {/* Summary */}
          <div>
            <div className="sticky top-24 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4">Order Summary</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">
                    Package
                  </span>
                  <span className="text-white font-medium">
                    {isCustom
                      ? "Custom"
                      : `${selectedPkg?.coins.toLocaleString()} NGC`}
                  </span>
                </div>
                {selectedPkg?.bonus && !isCustom && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--color-text-muted)]">
                      Bonus
                    </span>
                    <span className="text-[var(--color-primary)] font-medium">
                      + {selectedPkg.bonus.toLocaleString()} NGC
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">
                    You pay
                  </span>
                  <span className="text-white font-medium">
                    ₦
                    {isCustom
                      ? customCoins.toLocaleString()
                      : (selectedPkg?.price || 0).toLocaleString()}
                  </span>
                </div>
                <div className="border-t border-[var(--color-border)] pt-3 flex justify-between">
                  <span className="font-semibold">You receive</span>
                  <span className="text-xl font-bold text-[var(--color-primary)]">
                    {isCustom
                      ? customCoins.toLocaleString()
                      : (
                          (selectedPkg?.coins || 0) +
                          (selectedPkg?.bonus || 0)
                        ).toLocaleString()}{" "}
                    <span className="text-sm text-[var(--color-text-muted)] font-medium">
                      NGC
                    </span>
                  </span>
                </div>
              </div>

              {!authLoading && !user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
                    <Lock className="w-4 h-4 text-yellow-400 shrink-0" />
                    <p className="text-xs text-yellow-400">
                      Sign in to buy coins — your wallet is linked to your
                      account.
                    </p>
                  </div>
                  <Link
                    href="/auth/login"
                    className="w-full py-3.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    Log in <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[var(--color-surface)] border border-[var(--color-border)] text-white font-semibold rounded-xl transition-all"
                  >
                    <User className="w-4 h-4" /> Create account
                  </Link>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="flex items-start gap-2 p-3 bg-red-500/5 border border-red-500/20 rounded-lg mb-3">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-red-400">{error}</p>
                    </div>
                  )}

                  <button
                    onClick={handlePurchase}
                    disabled={
                      processing ||
                      (isCustom ? customCoins <= 0 : !selectedPkg)
                    }
                    className="w-full py-3.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    {processing ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {paymentMethod === "transfer"
                          ? "Confirm Payment"
                          : "Pay Now"}{" "}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center gap-2 justify-center">
                    <Shield className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                    <span className="text-xs text-[var(--color-text-muted)]">
                      Secure payment · Verified within minutes
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
