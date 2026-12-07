import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
        404 · Page Not Found
      </span>
      <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Return to {CLINIC_INFO.clinicName} to explore therapies, book a session, or ask our AI Assistant.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Clinic Home
      </Link>
    </div>
  );
}
