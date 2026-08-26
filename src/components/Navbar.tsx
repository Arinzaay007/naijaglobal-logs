"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCartStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/use-wallet";
import { cn } from "@/lib/utils";
import { ShoppingCart, Menu, X, Coins, User, LogOut, LayoutDashboard } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/coins", label: "Buy Coins" },
  { href: "/#how-it-works", label: "How it Works" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const itemCount = useCartStore((s) => s.itemCount());
  const { user, signOut, loading } = useAuth();
  const { balance } = useWallet();

  return (
    <header className="sticky top-0 z-50 glass border-b border-[var(--color-border)]">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-lg font-bold tracking-tight">
            <span className="text-[var(--color-primary)]">N</span>
            <span className="text-white group-hover:text-[var(--color-primary)] transition-colors">
              Naijaglobal
            </span>{" "}
            <span className="text-[var(--color-text-muted)] text-sm font-medium">
              LOGS
            </span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-white",
                pathname === l.href
                  ? "text-white"
                  : "text-[var(--color-text-muted)]"
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Coin balance (logged in) */}
          {user && (
            <Link
              href="/coins"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 rounded-full transition-colors"
            >
              <Coins className="w-4 h-4 text-[var(--color-primary)]" />
              <span className="text-sm font-semibold text-[var(--color-primary)]">
                {balance.toLocaleString()}
              </span>
            </Link>
          )}

          {/* Cart */}
          <Link
            href="/cart"
            className="relative p-2 rounded-lg hover:bg-[var(--color-surface-2)] transition-colors"
          >
            <ShoppingCart className="w-5 h-5 text-[var(--color-text-muted)]" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[var(--color-primary)] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Auth buttons */}
          {!loading && (
            <>
              {user ? (
                /* Logged in — user menu */
                <div className="relative">
                  <button
                    onClick={() => setUserMenu(!userMenu)}
                    className="hidden sm:flex items-center gap-2 px-3 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-primary)]/30 rounded-lg transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[var(--color-primary)]/20 flex items-center justify-center">
                      <User className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                    </div>
                    <span className="text-sm text-white max-w-[100px] truncate">
                      {user.user_metadata?.full_name || user.email?.split("@")[0]}
                    </span>
                  </button>

                  {/* Dropdown */}
                  {userMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenu(false)}
                      />
                      <div className="absolute right-0 top-full mt-2 w-48 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-xl z-50 py-2">
                        <div className="px-3 py-2 border-b border-[var(--color-border)]">
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Signed in as
                          </p>
                          <p className="text-sm text-white font-medium truncate">
                            {user.email}
                          </p>
                        </div>
                        <Link
                          href="/dashboard"
                          onClick={() => setUserMenu(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-2)] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dashboard
                        </Link>
                        <Link
                          href="/coins"
                          onClick={() => setUserMenu(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-2)] transition-colors"
                        >
                          <Coins className="w-4 h-4" />
                          Buy Coins
                        </Link>
                        <button
                          onClick={() => {
                            signOut();
                            setUserMenu(false);
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/5 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                /* Logged out — auth links */
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-white transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="px-4 py-2 text-sm font-medium bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg transition-colors"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </>
          )}

          <a
            href="https://wa.me/2347014841317"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#25D366] hover:bg-[#128C7E] text-white rounded-lg transition-colors"
          >
            Chat with us
          </a>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg hover:bg-[var(--color-surface-2)] transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="px-4 py-4 space-y-3">
            {/* Mobile coin balance */}
            {user && (
              <Link
                href="/coins"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 bg-[var(--color-primary)]/10 rounded-lg"
              >
                <Coins className="w-4 h-4 text-[var(--color-primary)]" />
                <span className="text-sm font-semibold text-[var(--color-primary)]">
                  {balance.toLocaleString()} NGC
                </span>
                <span className="text-xs text-[var(--color-text-muted)] ml-auto">
                  Buy more →
                </span>
              </Link>
            )}

            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block text-sm font-medium py-2 transition-colors",
                  pathname === l.href
                    ? "text-white"
                    : "text-[var(--color-text-muted)]"
                )}
              >
                {l.label}
              </Link>
            ))}

            {/* Mobile auth */}
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="block text-sm font-medium py-2 text-[var(--color-text-muted)]"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    signOut();
                    setOpen(false);
                  }}
                  className="block text-sm font-medium py-2 text-red-400"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-medium border border-[var(--color-border)] text-white rounded-lg"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 text-sm font-medium bg-[var(--color-primary)] text-white rounded-lg"
                >
                  Sign up
                </Link>
              </div>
            )}

            <a
              href="https://wa.me/2347014841317"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center px-4 py-2.5 text-sm font-medium bg-[#25D366] text-white rounded-lg"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
