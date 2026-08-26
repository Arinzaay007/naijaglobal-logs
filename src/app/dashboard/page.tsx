"use client";

import { useState } from "react";
import Link from "next/link";
import { useWalletStore } from "@/lib/wallet";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Order {
  id: string;
  product: string;
  platform: string;
  icon: string;
  price: number;
  status: "delivered" | "processing" | "pending";
  date: string;
  loginDetails?: {
    email: string;
    password: string;
    recovery?: string;
  };
}

const mockOrders: Order[] = [
  {
    id: "NGL-2608431",
    product: "USA Facebook · 0–100 friends · 2025/2026",
    platform: "Facebook",
    icon: "f",
    price: 1500,
    status: "delivered",
    date: "2026-08-26",
    loginDetails: {
      email: "john.doe.fb@mail.com",
      password: "Fb$ecure2026!",
      recovery: "recovery.backup@mail.com",
    },
  },
  {
    id: "NGL-2508192",
    product: "Instagram profile · 5–7 years · 2FA",
    platform: "Instagram",
    icon: "◎",
    price: 3000,
    status: "delivered",
    date: "2026-08-25",
    loginDetails: {
      email: "insta.aged@proton.me",
      password: "Ig@ged5yr#",
    },
  },
  {
    id: "NGL-2408158",
    product: "LinkedIn profile · Complete starter setup",
    platform: "LinkedIn",
    icon: "in",
    price: 5500,
    status: "processing",
    date: "2026-08-24",
  },
];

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
  const { balance, transactions } = useWalletStore();

  const toggleDetails = (orderId: string) => {
    setShowDetails((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(""), 2000);
  };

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
            { label: "Total Orders", value: "3" },
            { label: "Delivered", value: "2" },
            { label: "Processing", value: "1" },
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
            {mockOrders.map((order) => {
              const status = statusConfig[order.status];
              const isExpanded = showDetails[order.id];

              return (
                <div
                  key={order.id}
                  className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden"
                >
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center text-sm font-bold text-[var(--color-text-muted)]">
                        {order.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white line-clamp-1">
                          {order.product}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {order.platform} · {order.date}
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

                  {order.status === "delivered" && order.loginDetails && (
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
                              { label: "Email", value: order.loginDetails.email },
                              { label: "Password", value: order.loginDetails.password },
                              ...(order.loginDetails.recovery
                                ? [{ label: "Recovery", value: order.loginDetails.recovery }]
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
            })}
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
                      {txn.orderId && ` · ${txn.orderId}`}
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
