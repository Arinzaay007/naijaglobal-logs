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
    <footer className="bg-[#06301a] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1a9a4a] to-[var(--color-deep)] flex items-center justify-center text-white font-display font-extrabold text-lg">
                N
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display font-extrabold text-[17px] tracking-tight text-white">
                  Naijaglobal
                </span>
                <span className="mt-0.5 text-[8px] font-bold tracking-[0.35em] text-white/60">
                  <span className="text-[var(--color-lime)]">—</span> LOGS{" "}
                  <span className="text-[var(--color-lime)]">—</span>
                </span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-white/60 leading-relaxed">
              Nigeria&apos;s trusted social account marketplace. Quality logs,
              fast delivery, real support.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { href: "/shop", label: "Shop All" },
                { href: "/#how-it-works", label: "How it Works" },
                { href: "/#faq", label: "FAQ" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-white/60 hover:text-[var(--color-lime)] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platforms */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Platforms</h4>
            <ul className="space-y-2.5">
              {platforms.map((p) => (
                <li key={p}>
                  <Link
                    href={`/shop?platform=${encodeURIComponent(p)}`}
                    className="text-sm text-white/60 hover:text-[var(--color-lime)] transition-colors"
                  >
                    {p}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Support</h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://wa.me/2347014841317"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/60 hover:text-[var(--color-lime)] transition-colors"
                >
                  WhatsApp Support
                </a>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-sm text-white/60 hover:text-[var(--color-lime)] transition-colors"
                >
                  My Orders
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} Naijaglobal Logs. All rights reserved.
          </p>
          <p className="text-xs text-white/50">
            <span className="font-accent text-sm text-[var(--color-lime)]/80">
              E dey for here.
            </span>{" "}
            🇳🇬
          </p>
        </div>
      </div>
    </footer>
  );
}
