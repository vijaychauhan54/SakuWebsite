"use client";

import { useState } from "react";
import { Clock, ArrowUpRight, Sparkles } from "lucide-react";
import {
  SERVICES,
  SERVICE_CATEGORIES,
  ServiceCategory,
  TherapyService,
} from "@/data/services";
import { Reveal } from "@/components/Reveal";

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceTitle: string) => void;
}

export function ServicesSection({ onSelectServiceForBooking }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("All");

  const filteredServices: TherapyService[] =
    activeCategory === "All"
      ? SERVICES
      : SERVICES.filter((s) => s.category === activeCategory);

  return (
    <section id="services" className="py-16 sm:py-24 bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto">
          <span className="inline-block rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Therapies & Treatments
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Specialized Physiotherapy Services
          </h2>
          <p className="mt-3 text-base text-slate-600">
            From acute back pain to post-surgery recovery, every session is tailored to your
            comfort, mobility goals, and pace.
          </p>
        </Reveal>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-2.5">
          {SERVICE_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={isActive}
                className={`min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-600/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-600"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Service Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {filteredServices.map((service, idx) => (
            <Reveal key={`${activeCategory}-${service.id}`} delayMs={idx * 60}>
              <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300/80 hover:bg-gradient-to-br hover:from-white hover:via-white hover:to-indigo-50/30 hover:shadow-xl hover:shadow-indigo-500/10">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {service.category}
                    </span>
                    {service.highlight && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-700 ring-1 ring-cyan-200/60">
                        <Sparkles className="h-3 w-3" />
                        {service.highlight}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.shortDesc}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {service.conditions.map((cond) => (
                      <span
                        key={cond}
                        className="rounded-md bg-slate-100/90 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors group-hover:bg-indigo-50/70 group-hover:text-slate-800"
                      >
                        {cond}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-indigo-600" />
                      {service.duration}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="font-semibold text-slate-700">{service.priceRange}</span>
                  </div>

                  <a
                    href="#book"
                    onClick={() => onSelectServiceForBooking(service.title)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition-all duration-200 hover:bg-indigo-600 hover:text-white group-hover:bg-indigo-600 group-hover:text-white active:scale-95"
                  >
                    Book
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
