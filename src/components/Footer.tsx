import Link from "next/link";

const platforms = [
  "Facebook",
  "Instagram",
  "LinkedIn",
  "X (Twitter)",
  "TikTok",
  "Snapchat",
];

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="text-lg font-bold tracking-tight">
              <span className="text-[var(--color-primary)]">N</span>
              <span className="text-white">Naijaglobal</span>{" "}
              <span className="text-[var(--color-text-muted)] text-sm font-medium">
                LOGS
              </span>
            </Link>
            <p className="mt-3 text-sm text-[var(--color-text-muted)] leading-relaxed">
              Nigeria&apos;s trusted social account marketplace. Quality logs,
              fast delivery, real support.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/shop", label: "Shop All" },
                { href: "/#how-it-works", label: "How it Works" },
                { href: "/#faq", label: "FAQ" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-[var(--color-text-muted)] hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platforms */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              Platforms
            </h4>
            <ul className="space-y-2.5">
              {platforms.map((p) => (
                <li key={p}>
                  <Link
                    href={`/shop?platform=${encodeURIComponent(p)}`}
                    className="text-sm text-[var(--color-text-muted)] hover:text-white transition-colors"
                  >
                    {p}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://wa.me/2347014841317"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[var(--color-text-muted)] hover:text-white transition-colors"
                >
                  WhatsApp Support
                </a>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-sm text-[var(--color-text-muted)] hover:text-white transition-colors"
                >
                  My Orders
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-[var(--color-text-muted)]">
            © {new Date().getFullYear()} Naijaglobal Logs. All rights reserved.
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            E dey for here. 🇳🇬
          </p>
        </div>
      </div>
    </footer>
  );
}
