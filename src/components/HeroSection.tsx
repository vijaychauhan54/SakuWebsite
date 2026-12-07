"use client";

import { Calendar, Sparkles, Star, ShieldCheck, ArrowRight, Clock } from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";

interface HeroSectionProps {
  onOpenAiChat: () => void;
}

export function HeroSection({ onOpenAiChat }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-slate-950 pt-16 pb-16 text-white sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
      {/* Subtle Dot-Grid Texture */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_60%,transparent_100%)]" />

      {/* Ambient Glowing Orbs */}
      <div className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-indigo-600/25 blur-3xl sm:h-[26rem] sm:w-[26rem]" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl sm:h-[26rem] sm:w-[26rem]" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-600/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[11px] font-semibold text-cyan-200 shadow-inner shadow-white/5 backdrop-blur-md sm:px-4 sm:text-xs">
              <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
              <span>
                {CLINIC_INFO.googleRating} ★ on Google ({CLINIC_INFO.totalReviews}+ Verified Reviews)
              </span>
            </div>

            <h1 className="mt-5 text-[2rem] font-extrabold tracking-tight text-white leading-[1.12] sm:mt-6 sm:text-5xl sm:leading-[1.08] lg:text-[3.5rem] xl:text-[3.75rem]">
              Move Without Pain.{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
                Heal With Precision.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300/95 sm:mt-5 sm:text-lg">
              Welcome to <strong className="font-semibold text-white">{CLINIC_INFO.clinicName}</strong>.{" "}
              {CLINIC_INFO.doctorName} ({CLINIC_INFO.credentials}) delivers modern physiotherapy,
              hands-on manual therapy, and personalized rehabilitation built around your life.
            </p>

            <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <a
                href="#book"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/20 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/30 hover:-translate-y-0.5 active:scale-[0.98] sm:px-7 sm:text-base"
              >
                <Calendar className="h-4.5 w-4.5 shrink-0 sm:h-5 sm:w-5" />
                <span>Book a Therapy Session</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
              </a>

              <button
                type="button"
                onClick={onOpenAiChat}
                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/[0.08] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-cyan-300/40 hover:bg-white/15 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer sm:text-base"
              >
                <Sparkles className="h-4.5 w-4.5 shrink-0 text-cyan-300 sm:h-5 sm:w-5" />
                <span>Ask Dr. Sakshi&apos;s AI Assistant</span>
              </button>
            </div>

            {/* Trust Stats */}
            <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/10 pt-7 sm:mt-12 sm:max-w-lg sm:gap-6 sm:pt-8">
              <div className="pr-2 sm:pr-0">
                <p className="text-xl font-bold tracking-tight text-white sm:text-3xl">
                  {CLINIC_INFO.experienceYears}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400 sm:text-sm">
                  Years Experience
                </p>
              </div>
              <div className="border-l border-white/10 pl-3 sm:pl-6">
                <p className="text-xl font-bold tracking-tight text-cyan-300 sm:text-3xl">
                  {CLINIC_INFO.patientsTreated}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400 sm:text-sm">
                  Patients Treated
                </p>
              </div>
              <div className="border-l border-white/10 pl-3 sm:pl-6">
                <p className="text-xl font-bold tracking-tight text-indigo-300 sm:text-3xl">
                  1-on-1
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400 sm:text-sm">
                  Dedicated Care
                </p>
              </div>
            </div>
          </div>

          {/* Right Glassmorphic Card */}
          <div className="lg:col-span-5 animate-float-slow">
            <div className="rounded-3xl bg-gradient-to-br from-white/25 via-white/10 to-cyan-400/25 p-[1px] shadow-2xl shadow-indigo-950/60">
              <div className="relative rounded-[calc(1.5rem-1px)] bg-slate-900/80 p-5 backdrop-blur-2xl sm:p-8">
                <div className="flex items-center gap-3.5 sm:gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-xl font-bold text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/25 sm:h-16 sm:w-16 sm:text-2xl">
                    SB
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-white sm:text-xl">
                      {CLINIC_INFO.doctorName}
                    </h2>
                    <p className="text-xs font-medium text-cyan-300 sm:text-sm">
                      {CLINIC_INFO.credentials}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300/90">
                      {CLINIC_INFO.title}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-slate-950/60 p-3.5 text-sm text-slate-200 sm:mt-6 sm:space-y-3 sm:p-4">
                  <div className="flex items-start gap-3 rounded-xl p-2 transition-colors duration-200 hover:bg-white/[0.05]">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                    <div>
                      <p className="font-semibold text-white">Root-Cause Assessment</p>
                      <p className="text-xs leading-relaxed text-slate-400">
                        45-minute focused evaluation &amp; customized recovery plan
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl p-2 transition-colors duration-200 hover:bg-white/[0.05]">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" />
                    <div>
                      <p className="font-semibold text-white">Flexible Clinic &amp; Home Visits</p>
                      <p className="text-xs leading-relaxed text-slate-400">
                        Mon–Fri: 9:30 AM – 8:00 PM · Sat: 10:00 AM – 5:00 PM
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl p-2 transition-colors duration-200 hover:bg-white/[0.05]">
                    <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
                    <div>
                      <p className="font-semibold text-white">24/7 Smart AI Assistant</p>
                      <p className="text-xs leading-relaxed text-slate-400">
                        Instant answers on timings, therapies &amp; booking even when she&apos;s away
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-slate-400 sm:mt-6">
                  <span>Clinic &amp; Home Physiotherapy</span>
                  <a
                    href="#services"
                    className="group inline-flex items-center gap-1 font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
                  >
                    <span>Explore 6 Therapies</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
