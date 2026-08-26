"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { platformMeta, type Platform } from "@/lib/data";
import { cn } from "@/lib/utils";
import {
  Package,
  CheckCircle,
  AlertCircle,
  Clock,
  XCircle,
  Eye,
  EyeOff,
  Copy,
  Send,
  RotateCcw,
  RefreshCw,
  Search,
  User,
} from "lucide-react";

interface AdminOrder {
  id: string;
  product_title: string;
  platform: string;
  price: number;
  quantity: number;
  status: "pending" | "processing" | "delivered" | "cancelled";
  login_details: {
    email?: string;
    password?: string;
    recovery?: string;
  } | null;
  created_at: string;
  profiles: { email: string | null; full_name: string | null } | null;
}

const statusConfig = {
  pending: {
    label: "Pending",
    color: "text-[var(--color-text-muted)] bg-[var(--color-surface-2)]",
    icon: <Package className="w-3.5 h-3.5" />,
  },
  processing: {
    label: "Processing",
    color: "text-yellow-400 bg-yellow-500/10",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  delivered: {
    label: "Delivered",
    color: "text-green-400 bg-green-500/10",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  cancelled: {
    label: "Cancelled",
    color: "text-red-400 bg-red-500/10",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
} as const;

type StatusFilter = "all" | keyof typeof statusConfig;

export function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deliveringId, setDeliveringId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState("");
  const [form, setForm] = useState({ email: "", password: "", recovery: "" });

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3500);
  };

  const fetchOrders = useCallback(async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*, profiles(email, full_name)")
      .order("created_at", { ascending: false })
      .limit(200);

    if (!error && data) {
      setOrders(data as unknown as AdminOrder[]);
    } else if (error) {
      showMessage("error", "Couldn't load orders: " + error.message);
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
        .from("orders")
        .select("*, profiles(email, full_name)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (cancelled) return;
      if (!error && data) {
        setOrders(data as unknown as AdminOrder[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateOrder = async (
    id: string,
    fields: { status?: AdminOrder["status"]; login_details?: AdminOrder["login_details"] }
  ) => {
    setBusyId(id);
    const { error } = await supabase
      .from("orders")
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      showMessage("error", "Failed to update order: " + error.message);
    } else {
      await fetchOrders();
    }
    setBusyId(null);
  };

  const setStatus = (order: AdminOrder, status: AdminOrder["status"]) => {
    const labels: Record<AdminOrder["status"], string> = {
      pending: "moved to Pending",
      processing: "marked Processing",
      delivered: "marked Delivered",
      cancelled: "cancelled",
    };
    if (status === "cancelled" && !confirm(`Cancel order #${order.id}?`)) return;
    updateOrder(order.id, { status }).then(() =>
      showMessage("success", `Order #${order.id} ${labels[status]}.`)
    );
  };

  const openDeliver = (order: AdminOrder) => {
    setDeliveringId(order.id);
    setForm({
      email: order.login_details?.email || "",
      password: order.login_details?.password || "",
      recovery: order.login_details?.recovery || "",
    });
  };

  const handleDeliver = async (order: AdminOrder) => {
    if (!form.email.trim() || !form.password.trim()) {
      showMessage("error", "Email and password are required.");
      return;
    }
    const details = {
      email: form.email.trim(),
      password: form.password,
      ...(form.recovery.trim() ? { recovery: form.recovery.trim() } : {}),
    };
    setBusyId(order.id);
    const { error } = await supabase
      .from("orders")
      .update({
        login_details: details,
        status: "delivered",
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id);

    if (error) {
      showMessage("error", "Failed to save login details: " + error.message);
    } else {
      setDeliveringId(null);
      showMessage("success", `Order #${order.id} delivered — details are now visible on the customer's dashboard.`);
      await fetchOrders();
    }
    setBusyId(null);
  };

  const copyField = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(""), 2000);
  };

  const counts = orders.reduce(
    (acc, o) => {
      acc[o.status] += 1;
      return acc;
    },
    { all: orders.length, pending: 0, processing: 0, delivered: 0, cancelled: 0 }
  );

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.product_title.toLowerCase().includes(q) ||
      (o.profiles?.email || "").toLowerCase().includes(q) ||
      (o.profiles?.full_name || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "processing", label: "Processing" },
    { id: "delivered", label: "Delivered" },
    { id: "cancelled", label: "Cancelled" },
  ];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex gap-1 p-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl w-fit">
          {filterTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setStatusFilter(t.id)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                statusFilter === t.id
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-white"
              )}
            >
              {t.label} ({counts[t.id]})
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, product or customer…"
            className="w-full pl-9 pr-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
          />
        </div>
        <button
          onClick={fetchOrders}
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

      {/* Order list */}
      {loading ? (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          Loading orders...
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const status = statusConfig[order.status];
            const isBusy = busyId === order.id;
            const showForm = deliveringId === order.id;
            const isRevealed = revealed[order.id];
            const customer = order.profiles
              ? `${order.profiles.full_name || "Customer"} · ${order.profiles.email || "no email"}`
              : "Unknown customer";

            return (
              <div
                key={order.id}
                className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden"
              >
                <div className="p-5">
                  {/* Top row: info */}
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center text-sm font-bold text-[var(--color-text-muted)]">
                      {platformMeta[order.platform as Platform]?.icon ?? "•"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-white">
                          {order.product_title}
                        </p>
                        {order.quantity > 1 && (
                          <span className="text-xs text-[var(--color-text-muted)]">
                            × {order.quantity}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                        #{order.id} ·{" "}
                        {new Date(order.created_at).toLocaleString("en-NG", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)] mt-1 flex items-center gap-1">
                        <User className="w-3 h-3" /> {customer}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-[var(--color-primary)]">
                        {order.price.toLocaleString()} NGC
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

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 flex-wrap">
                    {order.status === "pending" && (
                      <>
                        <button
                          onClick={() => setStatus(order, "processing")}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Clock className="w-3.5 h-3.5 inline mr-1" />
                          Start processing
                        </button>
                        <button
                          onClick={() => openDeliver(order)}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5 inline mr-1" />
                          Deliver
                        </button>
                        <button
                          onClick={() => setStatus(order, "cancelled")}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          Cancel order
                        </button>
                      </>
                    )}

                    {order.status === "processing" && (
                      <>
                        <button
                          onClick={() => openDeliver(order)}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5 inline mr-1" />
                          Deliver
                        </button>
                        <button
                          onClick={() => setStatus(order, "pending")}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                          Back to pending
                        </button>
                        <button
                          onClick={() => setStatus(order, "cancelled")}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                        >
                          Cancel order
                        </button>
                      </>
                    )}

                    {order.status === "delivered" && (
                      <>
                        <button
                          onClick={() =>
                            setRevealed((p) => ({ ...p, [order.id]: !p[order.id] }))
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:text-white rounded-lg transition-colors"
                        >
                          {isRevealed ? (
                            <EyeOff className="w-3.5 h-3.5 inline mr-1" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 inline mr-1" />
                          )}
                          {isRevealed ? "Hide" : "View"} login details
                        </button>
                        <button
                          onClick={() => setStatus(order, "processing")}
                          disabled={isBusy}
                          className="px-3 py-1.5 text-xs font-medium bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                          <RotateCcw className="w-3.5 h-3.5 inline mr-1" />
                          Reopen
                        </button>
                      </>
                    )}

                    {order.status === "cancelled" && (
                      <button
                        onClick={() => setStatus(order, "pending")}
                        disabled={isBusy}
                        className="px-3 py-1.5 text-xs font-medium bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5 inline mr-1" />
                        Reopen
                      </button>
                    )}
                    {isBusy && (
                      <span className="w-4 h-4 border-2 border-[var(--color-border)] border-t-[var(--color-primary)] rounded-full animate-spin" />
                    )}
                  </div>
                </div>

                {/* Deliver form */}
                {showForm && (
                  <div className="mx-5 mb-5 p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg">
                    <h4 className="text-sm font-semibold text-white mb-3">
                      Login details — delivered to the customer&apos;s dashboard
                    </h4>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <input
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="Account email"
                        className="w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 font-mono"
                      />
                      <input
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder="Password"
                        className="w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 font-mono"
                      />
                      <input
                        value={form.recovery}
                        onChange={(e) => setForm({ ...form, recovery: e.target.value })}
                        placeholder="Recovery (optional)"
                        className="w-full px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => handleDeliver(order)}
                        disabled={isBusy}
                        className="px-4 py-2 text-xs font-semibold bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        Save &amp; mark delivered
                      </button>
                      <button
                        onClick={() => setDeliveringId(null)}
                        disabled={isBusy}
                        className="px-4 py-2 text-xs font-medium text-[var(--color-text-muted)] hover:text-white rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Delivered details */}
                {order.status === "delivered" &&
                  isRevealed &&
                  order.login_details && (
                    <div className="mx-5 mb-5 p-4 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg">
                      <div className="space-y-3">
                        {[
                          { label: "Email", value: order.login_details.email },
                          { label: "Password", value: order.login_details.password },
                          ...(order.login_details.recovery
                            ? [
                                {
                                  label: "Recovery",
                                  value: order.login_details.recovery,
                                },
                              ]
                            : []),
                        ]
                          .filter((f): f is { label: string; value: string } =>
                            Boolean(f.value)
                          )
                          .map((field) => (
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
                                copyField(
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
              </div>
            );
          })}

          {filtered.length === 0 && !loading && (
            <div className="text-center py-16">
              <Package className="w-12 h-12 mx-auto text-[var(--color-border)] mb-4" />
              <p className="text-[var(--color-text-muted)]">
                {orders.length === 0
                  ? "No orders yet — they'll appear here when customers check out."
                  : "No orders match your filters."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
