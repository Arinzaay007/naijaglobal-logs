const steps = [
  {
    num: "01",
    title: "Pick your log",
    desc: "Browse by platform and choose the account that fits your needs.",
  },
  {
    num: "02",
    title: "Pay securely",
    desc: "Review your order and complete payment through our secure checkout.",
  },
  {
    num: "03",
    title: "Receive access",
    desc: "Your login and recovery details appear inside your customer dashboard.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-medium text-[var(--color-primary)] uppercase tracking-wide mb-2">
            How it works
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold">
            From cart to login in 3 steps
          </h2>
          <p className="mt-3 text-[var(--color-text-muted)]">
            We keep the process straightforward from beginning to end.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div
              key={i}
              className="relative p-6 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl text-center"
            >
              <span className="inline-block text-5xl font-black text-[var(--color-primary)]/10 mb-4">
                {s.num}
              </span>
              <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                {s.desc}
              </p>
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-6">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    className="w-6 h-6 text-[var(--color-border)]"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
