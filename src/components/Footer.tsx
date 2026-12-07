import Link from "next/link";
import { CLINIC_INFO } from "@/data/clinic";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-12 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-base font-bold text-white">{CLINIC_INFO.clinicName}</p>
            <p className="mt-1 text-xs text-slate-400">
              {CLINIC_INFO.doctorName} ({CLINIC_INFO.credentials}) · Physiotherapy &amp; Rehabilitation
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
            <a href="#services" className="hover:text-cyan-300 transition">
              Therapies
            </a>
            <a href="#reviews" className="hover:text-cyan-300 transition">
              Reviews
            </a>
            <a href="#book" className="hover:text-cyan-300 transition">
              Book Session
            </a>
            <a href="#contact" className="hover:text-cyan-300 transition">
              Timings &amp; Contact
            </a>
            <a href="#faq" className="hover:text-cyan-300 transition">
              FAQ
            </a>
            <Link href="/knowledge" className="text-indigo-300 hover:text-cyan-300 transition">
              Doctor Knowledge Studio
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-slate-800/80 pt-6 flex flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
          <span>© 2026 {CLINIC_INFO.clinicName}. All rights reserved.</span>
          <span>For medical emergencies, please visit the nearest hospital.</span>
        </div>
      </div>
    </footer>
  );
}
