"use client";

import { useEffect, useState } from "react";
import { Menu, X, Calendar, Activity, Clock, ChevronRight } from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";
import { getCurrentAvailabilityStatus } from "@/data/availability";
import { useClientMinute } from "@/lib/useClientTime";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const clientMinute = useClientMinute();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const status =
    clientMinute > 0
      ? getCurrentAvailabilityStatus(new Date(clientMinute * 60_000))
      : {
          isOpen: true,
          statusLabel: "Mon–Sat Open",
          detail: "Dr. Sakshi Bhati Physiotherapy Clinic",
          todayHours: "9:30 AM – 8:00 PM",
        };

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Therapies", href: "#services" },
    { label: "Reviews", href: "#reviews" },
    { label: "Timings & Contact", href: "#contact" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/5 backdrop-blur-xl"
          : "border-slate-200/60 bg-white/75 backdrop-blur-lg"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#"
          onClick={() => setMobileOpen(false)}
          className="group flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/25 ring-1 ring-indigo-500/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-indigo-500/35 sm:h-10 sm:w-10">
            <Activity className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0 whitespace-nowrap">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-900 leading-tight sm:text-base">
              {CLINIC_INFO.doctorName}
            </span>
            <span className="block bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-[11px] font-semibold text-transparent sm:text-xs">
              Physiotherapy Clinic
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 whitespace-nowrap"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-indigo-50/80 hover:text-indigo-600"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden md:flex shrink-0 items-center gap-3 whitespace-nowrap">
            <span
              title={`${status.detail} · ${status.todayHours}`}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                status.isOpen
                  ? "border border-emerald-200/80 bg-emerald-50/90 text-emerald-700"
                  : "border border-amber-200/80 bg-amber-50/90 text-amber-800"
              }`}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                {status.isOpen && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    status.isOpen ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
              </span>
              {status.statusLabel}
            </span>
            <a
              href="#book"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-[length:200%_100%] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition-all duration-300 hover:bg-right hover:shadow-lg hover:shadow-indigo-600/35 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              Book Session
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 p-2 text-slate-700 shadow-xs transition-colors hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-600 active:scale-95 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200/80 bg-white/95 px-4 py-4 shadow-lg shadow-slate-900/5 backdrop-blur-xl sm:px-6 lg:hidden animate-fade-up">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <div className="mb-1 flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/80 px-3.5 py-2.5 md:hidden">
              <span
                className={`inline-flex items-center gap-2 text-xs font-semibold ${
                  status.isOpen ? "text-emerald-700" : "text-amber-800"
                }`}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  {status.isOpen && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      status.isOpen ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </span>
                {status.statusLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <Clock className="h-3 w-3 shrink-0" />
                {status.todayHours}
              </span>
            </div>

            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-indigo-50/80 hover:text-indigo-600"
              >
                <span>{link.label}</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </a>
            ))}

            <a
              href="#book"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition-all active:scale-[0.98] md:hidden"
            >
              <Calendar className="h-4 w-4" />
              Book Session
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
