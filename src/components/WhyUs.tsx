import { Shield, Zap, Headphones } from "lucide-react";

const reasons = [
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Tested before listing",
    desc: "Every account passes our quality checks before it enters the catalogue.",
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Details delivered fast",
    desc: "Complete login and recovery details are sent after payment confirmation.",
  },
  {
    icon: <Headphones className="w-6 h-6" />,
    title: "Support wey dey answer",
    desc: "Get help on WhatsApp if you have questions before or after purchase.",
  },
];

export function WhyUs() {
  return (
    <section id="why-us" className="py-20 bg-[var(--color-bg)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[11px] font-bold text-[var(--color-primary-dark)] uppercase tracking-[0.2em] mb-2">
              Why Naijaglobal Logs
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight text-[var(--color-text)]">
              No long story.{" "}
              <span className="gradient-text font-accent font-normal">
                Just quality accounts.
              </span>
            </h2>
            <p className="mt-4 text-[var(--color-text-muted)] leading-relaxed">
              We built a smoother way to buy social media accounts — simple
              selection, secure payment, clear delivery and support that
              actually responds.
            </p>
          </div>

          <div className="space-y-4">
            {reasons.map((r, i) => (
              <div
                key={i}
                className="flex gap-4 p-5 bg-white border border-[var(--color-border)] rounded-2xl shadow-sm hover:shadow-lg hover:shadow-[#0d5c2c]/5 hover:border-[var(--color-primary)]/40 transition-all"
              >
                <div className="w-12 h-12 shrink-0 rounded-xl bg-[#e5f5e9] flex items-center justify-center text-[var(--color-deep)]">
                  {r.icon}
                </div>
                <div>
                  <h3 className="font-bold text-[var(--color-text)]">
                    {r.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {r.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
