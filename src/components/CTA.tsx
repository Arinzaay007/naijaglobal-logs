import Link from "next/link";

export function CTA() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--color-primary)]/10 via-[var(--color-surface)] to-[var(--color-surface)] border border-[var(--color-border)] p-10 md:p-16 text-center">
          {/* Decorative glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[var(--color-primary)]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Your next social account{" "}
              <span className="gradient-text">dey here.</span>
            </h2>
            <p className="mt-4 text-[var(--color-text-muted)] max-w-lg mx-auto">
              Explore verified listings and get the access you need without the
              stress.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/shop"
                className="px-8 py-3.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-[var(--color-primary)]/20"
              >
                Shop available logs
              </Link>
              <a
                href="https://wa.me/2347014841317"
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-3.5 bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-primary)]/40 text-white font-semibold rounded-xl transition-all"
              >
                Need help?
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
