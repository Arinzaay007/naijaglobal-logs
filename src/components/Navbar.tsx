"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCartStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/use-wallet";
import { cn } from "@/lib/utils";
import {
  ShoppingCart,
  Menu,
  X,
  Coins,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  MessageCircle,
} from "lucide-react";

const links = [
  { href: "/shop", label: "Shop logs" },
  { href: "/#why-us", label: "Why us" },
  { href: "/#how-it-works", label: "How it works" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const itemCount = useCartStore((s) => s.itemCount());
  const { user, signOut, loading } = useAuth();
  const { balance } = useWallet();

  return (
    <header className="sticky top-0 z-50">
      {/* Top dark strip */}
      <div className="h-1.5 bg-[#101410]" />

      <nav className="glass border-b border-[var(--color-border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1a9a4a] to-[var(--color-deep)] flex items-center justify-center text-white font-display font-extrabold text-lg shadow-sm">
              N
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display font-extrabold text-[17px] tracking-tight text-[var(--color-text)]">
                Naijaglobal
              </span>
              <span className="mt-0.5 text-[8px] font-bold tracking-[0.35em] text-[var(--color-text-muted)]">
                <span className="text-[var(--color-lime-dark)]">—</span> LOGS{" "}
                <span className="text-[var(--color-lime-dark)]">—</span>
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-7">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "text-sm font-semibold transition-colors",
                  pathname === l.href
                    ? "text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                )}
              >
                {l.label}
              </Link>
            ))}

            {/* Help dropdown */}
            <div className="relative">
              <button
                onClick={() => setHelpOpen(!helpOpen)}
                className={cn(
                  "flex items-center gap-1 text-sm font-semibold transition-colors",
                  helpOpen
                    ? "text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                )}
              >
                Help
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    helpOpen && "rotate-180"
                  )}
                />
              </button>
              {helpOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setHelpOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-[var(--color-border)] rounded-xl shadow-lg z-50 py-2">
                    <Link
                      href="/#faq"
                      onClick={() => setHelpOpen(false)}
                      className="block px-4 py-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition-colors"
                    >
                      FAQ
                    </Link>
                    <a
                      href="https://wa.me/2347014841317"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp support
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2.5">
            {/* Coin balance (logged in) */}
            {user && (
              <Link
                href="/coins"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 rounded-full transition-colors"
              >
                <Coins className="w-4 h-4 text-[var(--color-primary-dark)]" />
                <span className="text-sm font-bold text-[var(--color-primary-dark)]">
                  {balance.toLocaleString()}
                </span>
              </Link>
            )}

            {!loading &&
              (user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenu(!userMenu)}
                    className="hidden sm:flex items-center gap-2 px-3 py-2 bg-white border border-[var(--color-border)] hover:border-[var(--color-primary)]/40 rounded-lg transition-colors shadow-sm"
                  >
                    <div className="w-6 h-6 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center">
                      <User className="w-3.5 h-3.5 text-[var(--color-primary-dark)]" />
                    </div>
                    <span className="text-sm font-semibold text-[var(--color-text)] max-w-[100px] truncate">
                      {user.user_metadata?.full_name ||
                        user.email?.split("@")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                  </button>

                  {userMenu && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenu(false)}
                      />
                      <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-[var(--color-border)] rounded-xl shadow-lg z-50 py-2">
                        <div className="px-3 py-2 border-b border-[var(--color-border)]">
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Signed in as
                          </p>
                          <p className="text-sm text-[var(--color-text)] font-semibold truncate">
                            {user.email}
                          </p>
                        </div>
                        <Link
                          href="/dashboard"
                          onClick={() => setUserMenu(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dashboard
                        </Link>
                        <Link
                          href="/coins"
                          onClick={() => setUserMenu(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition-colors"
                        >
                          <Coins className="w-4 h-4" />
                          Buy Coins
                        </Link>
                        <button
                          onClick={() => {
                            signOut();
                            setUserMenu(false);
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-500 hover:bg-red-500/5 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2.5">
                  <Link
                    href="/auth/login"
                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                  >
                    <User className="w-4 h-4" />
                    Log in
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="px-4 py-2 text-sm font-bold bg-white border border-[var(--color-border)] hover:border-[var(--color-primary)]/50 text-[var(--color-text)] rounded-lg shadow-sm transition-colors"
                  >
                    Create account
                  </Link>
                </div>
              ))}

            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex items-center gap-2 px-4 py-2 bg-[var(--color-deep)] hover:bg-[var(--color-deep-2)] text-white text-sm font-bold rounded-lg shadow-sm transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              Cart
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[var(--color-lime)] text-[#0c2b12] text-[10px] font-extrabold rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden p-2 rounded-lg hover:bg-[var(--color-surface-2)] transition-colors text-[var(--color-text)]"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden border-t border-[var(--color-border)] bg-white">
            <div className="px-4 py-4 space-y-3">
              {user && (
                <Link
                  href="/coins"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 bg-[var(--color-primary)]/10 rounded-lg"
                >
                  <Coins className="w-4 h-4 text-[var(--color-primary-dark)]" />
                  <span className="text-sm font-bold text-[var(--color-primary-dark)]">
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
                  className="block text-sm font-semibold py-2 text-[var(--color-text-muted)]"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="/#faq"
                onClick={() => setOpen(false)}
                className="block text-sm font-semibold py-2 text-[var(--color-text-muted)]"
              >
                Help
              </Link>

              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="block text-sm font-semibold py-2 text-[var(--color-text-muted)]"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setOpen(false);
                    }}
                    className="block text-sm font-semibold py-2 text-red-500"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/auth/login"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-bold border border-[var(--color-border)] text-[var(--color-text)] rounded-lg"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/signup"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-bold bg-[var(--color-deep)] text-white rounded-lg"
                  >
                    Create account
                  </Link>
                </div>
              )}

              <a
                href="https://wa.me/2347014841317"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center px-4 py-2.5 text-sm font-bold bg-[#25D366] text-white rounded-lg"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
