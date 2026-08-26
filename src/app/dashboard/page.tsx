"use client";

import { useState } from "react";
import Link from "next/link";
import { useWallet } from "@/lib/use-wallet";
import { useOrders } from "@/lib/use-orders";
import { useAuth } from "@/lib/auth-context";
import { platformMeta, type Platform } from "@/lib/data";
import {
  Package,
  Clock,
  CheckCircle,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Coins,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  Wallet,
  User,
  Lock,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig = {
  delivered: {
    label: "Delivered",
    color: "text-green-400 bg-green-500/10",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  processing: {
    label: "Processing",
    color: "text-yellow-400 bg-yellow-500/10",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  pending: {
    label: "Pending",
    color: "text-[var(--color-text-muted)] bg-[var(--color-surface-2)]",
    icon: <Package className="w-3.5 h-3.5" />,
  },
  cancelled: {
    label: "Cancelled",
    color: "text-red-400 bg-red-500/10",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

const txnIcons = {
  deposit: <ArrowDownLeft className="w-4 h-4 text-green-400" />,
  purchase: <ArrowUpRight className="w-4 h-4 text-red-400" />,
  refund: <RotateCcw className="w-4 h-4 text-yellow-400" />,
};

const txnColors = {
  deposit: "text-green-400",
  purchase: "text-red-400",
  refund: "text-yellow-400",
};

type Tab = "orders" | "wallet";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>("orders");
  const [showDetails, setShowDetails] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string>("");

  const { user, loading: authLoading } = useAuth();
  const { balance, transactions, loading: walletLoading } = useWallet();
  const { orders, loading: ordersLoading } = useOrders();

  const loading = authLoading || walletLoading || ordersLoading;

  const deliveredCount = orders.filter((o) => o.status === "delivered").length;
  const processingCount = orders.filter((o) => o.status === "processing").length;

  const toggleDetails = (orderId: string) => {
    setShowDetails((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(""), 2000);
  };

  // Sign-in gate — the dashboard shows personal wallet & order data
  if (!authLoading && !user) {
    return (
      <section className="py-20">
        <div className="mx-auto max-w-md px-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
            <Lock className="w-7 h-7 text-[var(--color-primary)]" />
          </div>
          <h1 className="text-xl font-bold mb-2">Sign in to your dashboard</h1>
          <p className="text-sm text-[var(--color-text-muted)] mb-6">
            Your orders and wallet live here — sign in to see them.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/auth/login"
              className="w-full sm:w-auto px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
            >
              Log in
            </Link>
            <Link
              href="/auth/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] text-white font-semibold rounded-xl transition-all"
            >
              <User className="w-4 h-4" /> Create account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="py-24 flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-[var(--color-border)] border-t-[var(--color-primary)] rounded-full animate-spin" />
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">My Dashboard</h1>
            <p className="mt-1 text-[var(--color-text-muted)]">
              Manage your orders and wallet.
            </p>
          </div>
          <Link
            href="/coins"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 rounded-xl transition-colors"
          >
            <Coins className="w-4 h-4 text-[var(--color-primary)]" />
            <span className="text-sm font-semibold text-[var(--color-primary)]">
              {balance.toLocaleString()} NGC
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              · Top up →
            </span>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Wallet Balance",
              value: `${balance.toLocaleString()} NGC`,
              highlight: true,
            },
            { label: "Total Orders", value: String(orders.length) },
            { label: "Delivered", value: String(deliveredCount) },
            { label: "Processing", value: String(processingCount) },
          ].map((s) => (
            <div
              key={s.label}
              className={cn(
                "p-4 border rounded-xl text-center",
                s.highlight
                  ? "bg-[var(--color-primary)]/5 border-[var(--color-primary)]/20"
                  : "bg-[var(--color-surface)] border-[var(--color-border)]"
              )}
            >
              <p
                className={cn(
                  "text-2xl font-bold",
                  s.highlight
                    ? "text-[var(--color-primary)]"
                    : "text-white"
                )}
              >
                {s.value}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-1">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl mb-6 w-fit">
          {[
            { id: "orders" as Tab, label: "My Orders", icon: <Package className="w-4 h-4" /> },
            { id: "wallet" as Tab, label: "Wallet", icon: <Wallet className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all",
                activeTab === tab.id
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-white"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-10 text-center">
                <Package className="w-10 h-10 mx-auto text-[var(--color-text-muted)] mb-3" />
                <p className="text-sm font-semibold text-white mb-1">
                  No orders yet
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mb-4">
                  When you buy an account, it shows up here with its login
                  details.
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white text-sm font-semibold rounded-lg transition-all"
                >
                  Start shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const status = statusConfig[order.status] ?? statusConfig.pending;
                const isExpanded = showDetails[order.id];
                const platformIcon =
                  platformMeta[order.platform as Platform]?.icon ?? "•";
                const loginDetails = order.login_details;

                return (
                  <div
                    key={order.id}
                    className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden"
                  >
                    <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center text-sm font-bold text-[var(--color-text-muted)]">
                          {platformIcon}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white line-clamp-1">
                            {order.product_title}
                          </p>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            {order.platform} ·{" "}
                            {new Date(order.created_at).toLocaleDateString(
                              "en-NG"
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full",
                            status.color
                          )}
                        >
                          {status.icon}
                          {status.label}
                        </span>
                        <span className="text-sm font-bold text-[var(--color-primary)]">
                          {order.price.toLocaleString()} NGC
                        </span>
                        <span className="text-xs text-[var(--color-text-muted)]">
                          #{order.id}
                        </span>
                      </div>
                    </div>

                    {order.status === "delivered" && loginDetails && (
                      <>
                        <div className="px-5 pb-3">
                          <button
                            onClick={() => toggleDetails(order.id)}
                            className="flex items-center gap-2 text-sm text-[var(--color-primary)] hover:underline font-medium"
                          >
                            {isExpanded ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                            {isExpanded ? "Hide" : "View"} login details
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mx-5 mb-5 p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg">
                            <div className="space-y-3">
                              {[
                                { label: "Email", value: loginDetails.email },
                                { label: "Password", value: loginDetails.password },
                                ...(loginDetails.recovery
                                  ? [
                                      {
                                        label: "Recovery",
                                        value: loginDetails.recovery,
                                      },
                                    ]
                                  : []),
                              ].map((field) => (
                                <div
                                  key={field.label}
                                  className="flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <p className="text-[10px] uppercase text-[var(--color-text-muted)] font-medium mb-0.5">
                                      {field.label}
                                    </p>
                                    <p className="text-sm font-mono text-white">
                                      {field.value}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() =>
                                      copyToClipboard(
                                        field.value,
                                        `${order.id}-${field.label}`
                                      )
                                    }
                                    className="p-1.5 rounded-md hover:bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-white transition-colors"
                                  >
                                    {copied === `${order.id}-${field.label}` ? (
                                      <CheckCircle className="w-4 h-4 text-green-400" />
                                    ) : (
                                      <Copy className="w-4 h-4" />
                                    )}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Wallet Tab */}
        {activeTab === "wallet" && (
          <div>
            {/* Balance card */}
            <div className="bg-gradient-to-br from-[var(--color-primary)]/10 via-[var(--color-surface)] to-[var(--color-surface)] border border-[var(--color-primary)]/20 rounded-2xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-1">
                <Coins className="w-6 h-6 text-[var(--color-primary)]" />
                <span className="text-sm text-[var(--color-text-muted)]">
                  Current Balance
                </span>
              </div>
              <p className="text-4xl font-bold text-[var(--color-primary)]">
                {balance.toLocaleString()}{" "}
                <span className="text-lg text-[var(--color-text-muted)] font-medium">
                  NGC
                </span>
              </p>
              <Link
                href="/coins"
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white text-sm font-semibold rounded-lg transition-all"
              >
                <Coins className="w-4 h-4" /> Buy more coins
              </Link>
            </div>

            {/* Transaction history */}
            <h3 className="text-lg font-bold mb-4">Transaction History</h3>
            {transactions.length === 0 ? (
              <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-8 text-center">
                <Coins className="w-8 h-8 mx-auto text-[var(--color-text-muted)] mb-3" />
                <p className="text-sm font-semibold text-white mb-1">
                  No transactions yet
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mb-4">
                  Buy coins or place an order and your activity will show up
                  here.
                </p>
                <Link
                  href="/coins"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white text-sm font-semibold rounded-lg transition-all"
                >
                  Buy coins
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((txn) => (
                  <div
                    key={txn.id}
                    className="flex items-center gap-4 p-4 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--color-bg)] flex items-center justify-center">
                      {txnIcons[txn.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white line-clamp-1">
                        {txn.description}
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {txn.date}
                        {txn.order_id && ` · ${txn.order_id}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={cn(
                          "text-sm font-bold",
                          txnColors[txn.type]
                        )}
                      >
                        {txn.amount > 0 ? "+" : ""}
                        {txn.amount.toLocaleString()} NGC
                      </p>
                      <p className="text-[10px] text-[var(--color-text-muted)] capitalize">
                        {txn.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom link */}
        <div className="mt-8 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-primary)] hover:underline font-medium"
          >
            <ExternalLink className="w-4 h-4" /> Shop more accounts
          </Link>
        </div>
      </div>
    </section>
  );
}
