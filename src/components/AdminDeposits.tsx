"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import {
  Coins,
  CheckCircle,
  AlertCircle,
  Clock,
  XCircle,
  RefreshCw,
  User,
} from "lucide-react";

interface AdminDeposit {
  id: string;
  user_id: string;
  amount: number;
  description: string;
  status: "pending" | "completed" | "failed";
  created_at: string;
  profiles: { email: string | null; full_name: string | null } | null;
}

const statusConfig = {
  pending: {
    label: "Pending",
    color: "text-yellow-400 bg-yellow-500/10",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  completed: {
    label: "Credited",
    color: "text-green-400 bg-green-500/10",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  failed: {
    label: "Rejected",
    color: "text-red-400 bg-red-500/10",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
} as const;

type DepositFilter = "pending" | "all" | "completed" | "failed";

export function AdminDeposits() {
  const [deposits, setDeposits] = useState<AdminDeposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DepositFilter>("pending");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3500);
  };

  const fetchDeposits = useCallback(async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("coin_transactions")
      .select("id, user_id, amount, description, status, created_at, profiles(email, full_name)")
      .eq("type", "deposit")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      showMessage("error", "Couldn't load deposits: " + error.message);
    } else if (data) {
      setDeposits(data as unknown as AdminDeposit[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("coin_transactions")
        .select("id, user_id, amount, description, status, created_at, profiles(email, full_name)")
        .eq("type", "deposit")
        .order("created_at", { ascending: false })
        .limit(100);
      if (cancelled) return;
      if (!error && data) setDeposits(data as unknown as AdminDeposit[]);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Mark a pending deposit as paid: flip status first (pending -> completed,
  // guarded so double-clicks can't credit twice), then credit the balance.
  const markPaid = async (deposit: AdminDeposit) => {
    setBusyId(deposit.id);

    const { data, error } = await supabase
      .from("coin_transactions")
      .update({ status: "completed" })
      .eq("id", deposit.id)
      .eq("status", "pending")
      .select();

    if (error) {
      showMessage("error", "Failed to update deposit: " + error.message);
      setBusyId(null);
      return;
    }
    if (!data || data.length === 0) {
      showMessage("error", "Deposit was already processed.");
      await fetchDeposits();
      setBusyId(null);
      return;
    }

    const { error: rpcError } = await supabase.rpc("increment_balance", {
      p_user_id: deposit.user_id,
      p_amount: deposit.amount,
    });

    if (rpcError) {
      // Status flipped but credit failed — flag it for a manual retry
      showMessage(
        "error",
        "Status updated but balance credit failed. Fix it manually in the Supabase dashboard."
      );
    } else {
      showMessage(
        "success",
        `+${deposit.amount.toLocaleString()} NGC credited to ${
          deposit.profiles?.email || "customer"
        }.`
      );
    }

    await fetchDeposits();
    setBusyId(null);
  };

  const reject = async (deposit: AdminDeposit) => {
    if (!confirm(`Reject this deposit? The customer will not be credited.`)) return;
    setBusyId(deposit.id);

    const { error } = await supabase
      .from("coin_transactions")
      .update({ status: "failed" })
      .eq("id", deposit.id)
      .eq("status", "pending")
      .select();

    if (error) {
      showMessage("error", "Failed to reject deposit: " + error.message);
    } else {
      showMessage("success", "Deposit rejected.");
      await fetchDeposits();
    }
    setBusyId(null);
  };

  const counts = deposits.reduce(
    (acc, d) => {
      acc.all += 1;
      if (d.status === "pending") acc.pending += 1;
      if (d.status === "completed") acc.completed += 1;
      if (d.status === "failed") acc.failed += 1;
      return acc;
    },
    { all: 0, pending: 0, completed: 0, failed: 0 }
  );

  const filtered = filter === "all" ? deposits : deposits.filter((d) => d.status === filter);

  const filterTabs: { id: DepositFilter; label: string }[] = [
    { id: "pending", label: "Pending" },
    { id: "all", label: "All" },
    { id: "completed", label: "Credited" },
    { id: "failed", label: "Rejected" },
  ];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex gap-1 p-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl w-fit">
          {filterTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                filter === t.id
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-white"
              )}
            >
              {t.label} ({counts[t.id]})
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <button
          onClick={fetchDeposits}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-[var(--color-text-muted)] hover:text-white transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={cn(
            "flex items-center gap-2 p-3 rounded-lg mb-4",
            message.type === "success"
              ? "bg-green-500/10 border border-green-500/20"
              : "bg-red-500/10 border border-red-500/20"
          )}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-4 h-4 text-green-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400" />
          )}
          <p
            className={cn(
              "text-sm",
              message.type === "success" ? "text-green-400" : "text-red-400"
            )}
          >
            {message.text}
          </p>
        </div>
      )}

      {/* Deposit list */}
      {loading ? (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          Loading deposits...
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((deposit) => {
            const status = statusConfig[deposit.status];
            const isBusy = busyId === deposit.id;
            const customer = deposit.profiles
              ? `${deposit.profiles.full_name || "Customer"} · ${deposit.profiles.email || "no email"}`
              : "Unknown customer";

            return (
              <div
                key={deposit.id}
                className={cn(
                  "bg-[var(--color-surface)] border rounded-xl p-5",
                  deposit.status === "pending"
                    ? "border-[var(--color-primary)]/30"
                    : "border-[var(--color-border)]"
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                    <Coins className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white line-clamp-2">
                      {deposit.description}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5 flex items-center gap-1">
                      <User className="w-3 h-3" /> {customer}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                      {new Date(deposit.created_at).toLocaleString("en-NG", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-[var(--color-primary)]">
                      +{deposit.amount.toLocaleString()} NGC
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full",
                        status.color
                      )}
                    >
                      {status.icon}
                      {status.label}
                    </span>
                  </div>
                </div>

                {deposit.status === "pending" && (
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => markPaid(deposit)}
                      disabled={isBusy}
                      className="px-3 py-1.5 text-xs font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                      Mark paid &amp; credit
                    </button>
                    <button
                      onClick={() => reject(deposit)}
                      disabled={isBusy}
                      className="px-3 py-1.5 text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                    >
                      Reject
                    </button>
                    {isBusy && (
                      <span className="w-4 h-4 border-2 border-[var(--color-border)] border-t-[var(--color-primary)] rounded-full animate-spin" />
                    )}
                    <span className="text-[10px] text-[var(--color-text-muted)]">
                      Check your Opay/bank app before marking paid
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && !loading && (
            <div className="text-center py-16">
              <Coins className="w-12 h-12 mx-auto text-[var(--color-border)] mb-4" />
              <p className="text-[var(--color-text-muted)]">
                {deposits.length === 0
                  ? "No deposits yet — they'll appear here when customers buy coins."
                  : "No deposits match this filter."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
