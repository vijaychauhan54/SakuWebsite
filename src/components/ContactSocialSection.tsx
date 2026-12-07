import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  MessageCircle,
  Calendar,
} from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";
import { Reveal } from "@/components/Reveal";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  Instagram: InstagramIcon,
  YouTube: YoutubeIcon,
  Facebook: FacebookIcon,
  LinkedIn: LinkedinIcon,
  WhatsApp: MessageCircle,
};

export function ContactSocialSection() {
  return (
    <>
      {/* Section 1: Clinic Timings & Location */}
      <section id="contact" className="overflow-x-hidden py-16 sm:py-24 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Visit & Connect
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Clinic Timings & Location
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Plan your visit or reach out directly to {CLINIC_INFO.doctorName} via phone, email, or WhatsApp.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {/* Left Column: Weekly Clinic Hours */}
            <Reveal className="w-full min-w-0">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-shadow duration-300 hover:shadow-md sm:p-8">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Weekly Clinic Hours</h3>
                      <p className="text-xs text-slate-500">45-minute dedicated 1-on-1 sessions</p>
                    </div>
                  </div>

                  <div className="mt-6 divide-y divide-slate-100">
                    {CLINIC_INFO.hours.map((item) => (
                      <div
                        key={item.day}
                        className="flex flex-col justify-between gap-1 rounded-lg px-2 -mx-2 py-2.5 text-sm transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center"
                      >
                        <span className="font-semibold text-slate-800">{item.day}</span>
                        <span
                          className={
                            item.isClosed
                              ? "inline-flex w-fit rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700"
                              : "text-slate-600"
                          }
                        >
                          {item.display}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  Home visits for seniors and post-op recovery are scheduled by prior appointment.
                </div>
              </div>
            </Reveal>

            {/* Right Column: Clinic Address, Maps, Phone & Email */}
            <Reveal delayMs={90} className="w-full min-w-0">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-shadow duration-300 hover:shadow-md sm:p-8">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Location & Direct Contact</h3>
                      <p className="text-xs text-slate-500">{CLINIC_INFO.clinicName}</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-5">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Clinic Address
                      </p>
                      <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-800 break-words">
                        {CLINIC_INFO.contact.address}, {CLINIC_INFO.contact.city}
                      </p>
                      <a
                        href={CLINIC_INFO.contact.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs border border-indigo-200 transition hover:bg-indigo-50"
                      >
                        Open in Google Maps
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div className="space-y-3">
                      <a
                        href={`tel:${CLINIC_INFO.contact.phone.replace(/\s+/g, "")}`}
                        className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 text-sm text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-indigo-600" />
                        <span className="font-semibold">{CLINIC_INFO.contact.phone}</span>
                      </a>
                      <a
                        href={`mailto:${CLINIC_INFO.contact.email}`}
                        className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 text-sm text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-indigo-600" />
                        <span className="break-all font-semibold">{CLINIC_INFO.contact.email}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <a
                    href="#book"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                  >
                    <Calendar className="h-4 w-4 shrink-0" />
                    Book Online
                  </a>
                  <a
                    href={`https://wa.me/${CLINIC_INFO.contact.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    WhatsApp Clinic
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 2: Social Media Connect */}
      <section id="socials" className="overflow-x-hidden border-t border-slate-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-cyan-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
              Stay Connected
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Follow Dr. Sakshi Bhati
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Daily posture tips, guided recovery exercises, and clinic updates across your favorite platforms.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CLINIC_INFO.socials.map((social, idx) => {
              const Icon = SOCIAL_ICONS[social.platform];
              return (
                <Reveal key={social.platform} delayMs={idx * 70} className="w-full min-w-0">
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full w-full min-w-0 items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:bg-white hover:shadow-lg hover:shadow-indigo-500/10 sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-all duration-300 group-hover:scale-105 group-hover:bg-gradient-to-br group-hover:from-indigo-600 group-hover:to-cyan-500 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {social.platform}
                        </p>
                        <p className="text-xs font-medium text-indigo-600 break-words">
                          {social.handle}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {social.description}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-indigo-600" />
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
