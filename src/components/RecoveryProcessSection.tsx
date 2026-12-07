import { ClipboardCheck, HandHeart, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/Reveal";

export function RecoveryProcessSection() {
  const steps = [
    {
      step: "01",
      icon: ClipboardCheck,
      title: "Root-Cause Assessment",
      desc: "A thorough 45-minute movement, posture, and joint evaluation to pinpoint what is actually causing your pain.",
    },
    {
      step: "02",
      icon: HandHeart,
      title: "Hands-On Relief & Therapy",
      desc: "Targeted manual therapy, dry needling, mobilization, and pain-relieving modalities tailored to your comfort.",
    },
    {
      step: "03",
      icon: TrendingUp,
      title: "Strength & Prevention",
      desc: "Simple, practical home exercises and ergonomic habits so you stay strong, mobile, and pain-free long-term.",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-slate-950 py-16 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Your Healing Journey
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How Your Recovery Works
          </h2>
          <p className="mt-3 text-base text-slate-400">
            A clear, structured 3-step approach designed for lasting relief—not temporary fixes.
          </p>
        </Reveal>

        <div className="relative mt-12 sm:mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-16 right-16 top-14 hidden h-px bg-gradient-to-r from-indigo-500/30 via-cyan-400/40 to-indigo-500/30 lg:block"
          />
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal
                key={item.step}
                delayMs={idx * 100}
                className={idx === 2 ? "sm:col-span-2 lg:col-span-1" : ""}
              >
                <div className="group relative h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-400/40 hover:bg-white/[0.08] hover:shadow-2xl hover:shadow-cyan-500/10 sm:p-7">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-3xl font-extrabold tracking-tight text-white/15 transition-colors group-hover:text-cyan-400/35">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-white transition-colors group-hover:text-cyan-200">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
