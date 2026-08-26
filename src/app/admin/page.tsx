"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { AdminOrders } from "@/components/AdminOrders";
import { AdminDeposits } from "@/components/AdminDeposits";
import { cn } from "@/lib/utils";
import {
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  Package,
  AlertCircle,
  CheckCircle,
  Search,
} from "lucide-react";

interface Product {
  id: string;
  platform: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  rating: number;
  reviews: number;
  badge: string | null;
  features: string[];
  icon: string;
  active: boolean;
}

const emptyProduct: Omit<Product, "id"> = {
  platform: "",
  title: "",
  description: "",
  price: 0,
  stock: 0,
  rating: 4.5,
  reviews: 0,
  badge: null,
  features: [],
  icon: "f",
  active: true,
};

const platforms = [
  "Facebook",
  "Instagram",
  "X (Twitter)",
  "LinkedIn",
  "TikTok",
  "Snapchat",
];

const badgeOptions = ["Popular", "Hot", "Best value", "Verified", "Premium", "None"];

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<any>(emptyProduct);
  const [featureInput, setFeatureInput] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [filterPlatform, setFilterPlatform] = useState("All");
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [tab, setTab] = useState<"products" | "orders" | "deposits">("products");

  const fetchProducts = useCallback(async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("platform", { ascending: true });

    if (!error && data) {
      setProducts(
        data.map((p) => ({
          ...p,
          features: typeof p.features === "string" ? JSON.parse(p.features) : p.features || [],
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authenticated) fetchProducts();
  }, [authenticated, fetchProducts]);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSave = async () => {
    if (!form.title || !form.platform || form.price <= 0) {
      showMessage("error", "Please fill in title, platform, and price.");
      return;
    }

    const productData = {
      ...form,
      id: form.id || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      features: JSON.stringify(form.features),
      badge: form.badge === "None" ? null : form.badge,
    };

    if (editing) {
      const { error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editing);

      if (error) {
        showMessage("error", "Failed to update: " + error.message);
      } else {
        showMessage("success", "Product updated!");
        setEditing(null);
        fetchProducts();
      }
    } else {
      const { error } = await supabase.from("products").insert(productData);

      if (error) {
        showMessage("error", "Failed to add: " + error.message);
      } else {
        showMessage("success", "Product added!");
        setAdding(false);
        fetchProducts();
      }
    }

    setForm(emptyProduct);
    setFeatureInput("");
  };

  const handleEdit = (product: Product) => {
    setForm({ ...product });
    setEditing(product.id);
    setAdding(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      showMessage("error", "Failed to delete: " + error.message);
    } else {
      showMessage("success", "Product deleted.");
      fetchProducts();
    }
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    const { error } = await supabase
      .from("products")
      .update({ active: !current })
      .eq("id", id);

    if (!error) {
      showMessage("success", current ? "Product hidden" : "Product visible");
      fetchProducts();
    }
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setForm({ ...form, features: [...form.features, featureInput.trim()] });
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    setForm({
      ...form,
      features: form.features.filter((_: string, i: number) => i !== index),
    });
  };

  const filtered = products.filter((p) => {
    const matchPlatform = filterPlatform === "All" || p.platform === filterPlatform;
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.platform.toLowerCase().includes(search.toLowerCase());
    return matchPlatform && matchSearch;
  });

  // Simple admin auth (you can change this password)
  if (!authenticated) {
    return (
      <section className="py-20">
        <div className="mx-auto max-w-md px-4 text-center">
          <Package className="w-12 h-12 mx-auto text-[var(--color-primary)] mb-4" />
          <h1 className="text-2xl font-bold mb-2">Admin Access</h1>
          <p className="text-sm text-[var(--color-text-muted)] mb-6">
            Enter the admin key to manage products &amp; orders.
          </p>
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            onKeyDown={(e) => {
              if (adminKey === "naijaglobal2026") setAuthenticated(true);
            }}
            placeholder="Admin key"
            className="w-full px-4 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-white text-center placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 mb-3"
          />
          <button
            onClick={() => {
              if (adminKey === "naijaglobal2026") {
                setAuthenticated(true);
              } else {
                showMessage("error", "Invalid key");
              }
            }}
            className="w-full py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
          >
            Enter
          </button>
          {message && (
            <p className="mt-3 text-sm text-red-400">{message.text}</p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Admin Panel</h1>
            <p className="mt-1 text-[var(--color-text-muted)]">
              Manage your catalogue &amp; customer orders
            </p>
          </div>
          {tab === "products" && (
            <button
              onClick={() => {
                setAdding(true);
                setEditing(null);
                setForm(emptyProduct);
                setFeatureInput("");
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl mb-8 w-fit">
          {(
            [
              { id: "products" as const, label: "Products" },
              { id: "orders" as const, label: "Orders" },
              { id: "deposits" as const, label: "Deposits" },
            ]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "px-5 py-2 text-sm font-medium rounded-lg transition-all",
                tab === t.id
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "orders" ? (
          <AdminOrders />
        ) : tab === "deposits" ? (
          <AdminDeposits />
        ) : (
        <div>
        {/* Message */}
        {message && (
          <div
            className={cn(
              "flex items-center gap-2 p-3 rounded-lg mb-6",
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

        {/* Add/Edit Form */}
        {(adding || editing) && (
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">
                {editing ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={() => {
                  setAdding(false);
                  setEditing(null);
                  setForm(emptyProduct);
                }}
                className="p-2 rounded-lg hover:bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Title */}
              <div className="md:col-span-2">
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. USA Facebook · 0–100 friends · 2025/2026"
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                />
              </div>

              {/* Platform */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Platform *
                </label>
                <select
                  value={form.platform}
                  onChange={(e) =>
                    setForm({ ...form, platform: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white focus:outline-none focus:border-[var(--color-primary)]/50"
                >
                  <option value="">Select platform</option>
                  {platforms.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              {/* Icon */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Icon
                </label>
                <input
                  type="text"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="e.g. f, ◎, 𝕏, in, ♪, ◉"
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Short description of the product..."
                  rows={2}
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50 resize-none"
                />
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Price (NGC) *
                </label>
                <input
                  type="number"
                  value={form.price || ""}
                  onChange={(e) =>
                    setForm({ ...form, price: parseInt(e.target.value) || 0 })
                  }
                  placeholder="1500"
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                />
              </div>

              {/* Stock */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Stock
                </label>
                <input
                  type="number"
                  value={form.stock || ""}
                  onChange={(e) =>
                    setForm({ ...form, stock: parseInt(e.target.value) || 0 })
                  }
                  placeholder="50"
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                />
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Rating (0–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={form.rating || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      rating: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white focus:outline-none focus:border-[var(--color-primary)]/50"
                />
              </div>

              {/* Reviews */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Reviews count
                </label>
                <input
                  type="number"
                  value={form.reviews || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      reviews: parseInt(e.target.value) || 0,
                    })
                  }
                  placeholder="0"
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                />
              </div>

              {/* Badge */}
              <div>
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Badge
                </label>
                <select
                  value={form.badge || "None"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      badge: e.target.value === "None" ? null : e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white focus:outline-none focus:border-[var(--color-primary)]/50"
                >
                  {badgeOptions.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Features */}
              <div className="md:col-span-2">
                <label className="block text-sm text-[var(--color-text-muted)] mb-1.5">
                  Features (What&apos;s included)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())}
                    placeholder="e.g. Login email + password"
                    className="flex-1 px-4 py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg text-white text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="px-4 py-2.5 bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-lg text-sm font-medium hover:bg-[var(--color-primary)]/20 transition-colors"
                  >
                    Add
                  </button>
                </div>
                {form.features.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.features.map((f: string, i: number) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-full text-xs text-[var(--color-text-muted)]"
                      >
                        {f}
                        <button
                          onClick={() => removeFeature(i)}
                          className="hover:text-red-400 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Save button */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all"
              >
                <Save className="w-4 h-4" />
                {editing ? "Update Product" : "Add Product"}
              </button>
              <button
                onClick={() => {
                  setAdding(false);
                  setEditing(null);
                  setForm(emptyProduct);
                }}
                className="px-6 py-3 bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-muted)] font-medium rounded-xl transition-all hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-primary)]/50"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            {["All", ...platforms].map((p) => (
              <button
                key={p}
                onClick={() => setFilterPlatform(p)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                  filterPlatform === p
                    ? "bg-[var(--color-primary)] text-white"
                    : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-white"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Products table */}
        {loading ? (
          <div className="text-center py-16 text-[var(--color-text-muted)]">
            Loading products...
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((product) => (
              <div
                key={product.id}
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-[var(--color-surface)] border rounded-xl transition-all",
                  product.active
                    ? "border-[var(--color-border)]"
                    : "border-red-500/20 opacity-60"
                )}
              >
                {/* Icon + Info */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] flex items-center justify-center text-sm font-bold text-[var(--color-text-muted)]">
                    {product.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white line-clamp-1">
                      {product.title}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {product.platform} · {product.stock} in stock · ⭐{" "}
                      {product.rating} ({product.reviews})
                    </p>
                  </div>
                </div>

                {/* Price + Badge */}
                <div className="flex items-center gap-3">
                  {product.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-[var(--color-primary)] text-white rounded-full">
                      {product.badge}
                    </span>
                  )}
                  <span className="text-sm font-bold text-[var(--color-primary)]">
                    {product.price.toLocaleString()} NGC
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(product.id, product.active)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors",
                      product.active
                        ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                        : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    )}
                  >
                    {product.active ? "Live" : "Hidden"}
                  </button>
                  <button
                    onClick={() => handleEdit(product)}
                    className="p-2 rounded-lg hover:bg-[var(--color-surface-2)] text-[var(--color-text-muted)] hover:text-white transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-[var(--color-text-muted)] hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-16">
                <Package className="w-12 h-12 mx-auto text-[var(--color-border)] mb-4" />
                <p className="text-[var(--color-text-muted)]">
                  No products found.
                </p>
              </div>
            )}
          </div>
        )}
        </div>
        )}
      </div>
    </section>
  );
}
