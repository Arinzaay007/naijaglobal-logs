import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

export function CTA() {
  return (
    <section className="py-20 bg-[var(--color-bg)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl hero-bg text-white p-10 md:p-16 text-center shadow-2xl shadow-[#0d5c2c]/20">
          {/* Decorative rings */}
          <div className="absolute -top-40 -right-40 w-[420px] h-[420px] rounded-full border border-white/10 pointer-events-none" />
          <div className="absolute -bottom-48 -left-40 w-[460px] h-[460px] rounded-full border border-white/10 pointer-events-none" />

          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Your next social account{" "}
              <span className="font-accent font-normal text-[var(--color-lime)]">
                dey here.
              </span>
            </h2>
            <p className="mt-4 text-white/70 max-w-lg mx-auto">
              Explore verified listings and get the access you need without the
              stress.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[var(--color-lime)] hover:bg-[#b8f04a] text-[#0c2b12] font-bold rounded-xl transition-all shadow-lg shadow-black/20"
              >
                Shop available logs
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://wa.me/2347014841317"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 border border-white/25 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Need help?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
