"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const FAQS = [
  {
    q: "Do I need a doctor's referral before booking a physiotherapy session?",
    a: "No referral is required. You can book an Initial Physiotherapy Assessment directly, and Dr. Sakshi Bhati will evaluate your condition and guide your recovery plan.",
  },
  {
    q: "How long does each session take and what should I wear?",
    a: "Most sessions last 45 to 50 minutes. Wear comfortable, loose-fitting clothing that allows easy movement and access to the area being treated (such as shorts for knee rehab or a t-shirt for shoulder/neck care).",
  },
  {
    q: "How many sessions will I need to feel better?",
    a: "Many patients notice relief within 2–3 sessions, while chronic or post-surgical cases typically follow a 6–12 session plan. After your first evaluation, Dr. Sakshi will give you a clear, honest timeline.",
  },
  {
    q: "Do you provide Home Visit Physiotherapy for seniors or post-surgery patients?",
    a: "Yes! Home Visit Physiotherapy is available for elderly patients, post-knee/hip replacement recovery, stroke rehab, and anyone with limited mobility. You can select 'Home Visit Physiotherapy' in the booking form.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24 bg-white border-t border-slate-200/70">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <span className="inline-block rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Common Questions
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Quick answers before your first visit—or ask our AI Assistant anytime.
          </p>
        </Reveal>

        <div className="mt-10 space-y-3.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Reveal key={item.q} delayMs={idx * 60}>
                <div
                  className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "border-indigo-200 bg-indigo-50/35 shadow-sm shadow-indigo-500/5"
                      : "border-slate-200/80 bg-slate-50/70 hover:border-indigo-200 hover:bg-white"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-bold text-slate-900 sm:text-base">
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                        isOpen ? "bg-indigo-600 text-white" : "bg-white text-indigo-600 shadow-xs"
                      }`}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
