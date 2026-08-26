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
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-sm font-medium text-[var(--color-primary)] uppercase tracking-wide mb-2">
              Why Naijaglobal Logs
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              No long story.{" "}
              <span className="gradient-text">Just quality accounts.</span>
            </h2>
            <p className="mt-4 text-[var(--color-text-muted)] leading-relaxed">
              We built a smoother way to buy social media accounts — simple
              selection, secure payment, clear delivery and support that actually
              responds.
            </p>
          </div>

          <div className="space-y-4">
            {reasons.map((r, i) => (
              <div
                key={i}
                className="flex gap-4 p-5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl hover:border-[var(--color-primary)]/30 transition-colors"
              >
                <div className="w-12 h-12 shrink-0 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                  {r.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{r.title}</h3>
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
