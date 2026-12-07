import { Award, HeartHandshake, Stethoscope, CheckCircle2 } from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";
import { Reveal } from "@/components/Reveal";

export function AboutSection() {
  const pillars = [
    {
      icon: Stethoscope,
      title: "Evidence-Based Care",
      desc: "Modern manual therapy, joint mobilization, and targeted exercise protocols.",
    },
    {
      icon: HeartHandshake,
      title: "Compassionate 1-on-1 Focus",
      desc: "Unhurried sessions where Dr. Sakshi listens carefully and tracks every milestone.",
    },
    {
      icon: Award,
      title: "Long-Term Prevention",
      desc: "Ergonomic advice and simple home routines so pain doesn't keep coming back.",
    },
  ];

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-slate-50/40 to-white py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-100/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-cyan-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <Reveal className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full border border-indigo-200/70 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Meet Your Physiotherapist
            </span>
            <h2 className="mt-3.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              About {CLINIC_INFO.doctorName}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {CLINIC_INFO.about}
            </p>
            <blockquote className="mt-5 rounded-2xl border border-indigo-100 border-l-4 border-l-indigo-600 bg-gradient-to-r from-indigo-50/80 to-cyan-50/40 p-4 text-sm italic leading-relaxed text-slate-700 shadow-xs sm:p-5">
              &ldquo;{CLINIC_INFO.philosophy}&rdquo;
            </blockquote>

            <ul className="mt-6 grid grid-cols-1 gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
              {[
                "Certified Manual Therapist",
                "Spine & Posture Specialist",
                "Post-Operative Rehab Expert",
                "Dry Needling & Cupping Certified",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 px-3.5 py-2.5 shadow-2xs transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <div className="lg:col-span-6 grid gap-4">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delayMs={idx * 100}>
                  <div className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-xs backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300/80 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/10 sm:p-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/20 ring-1 ring-indigo-500/15 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-700">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
