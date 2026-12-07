import { Star, ExternalLink, Quote } from "lucide-react";
import { CLINIC_INFO } from "@/data/clinic";
import { GOOGLE_REVIEWS } from "@/data/reviews";
import { Reveal } from "@/components/Reveal";

export function ReviewsSection() {
  return (
    <section id="reviews" className="py-16 sm:py-24 bg-white border-y border-slate-200/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-block rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Patient Stories
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Trusted by Patients on Google
            </h2>
            <p className="mt-2 max-w-xl text-base text-slate-600">
              Real recovery experiences from patients treated at {CLINIC_INFO.clinicName}.
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/90 to-cyan-50/90 px-5 py-4 shadow-xs md:w-auto">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {CLINIC_INFO.googleRating}
                </span>
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs font-medium text-slate-600">
                Based on {CLINIC_INFO.totalReviews}+ Google Reviews
              </p>
            </div>
            <a
              href={CLINIC_INFO.contact.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 shadow-xs transition-all hover:border-indigo-300 hover:bg-indigo-50 active:scale-95"
            >
              Write a Review
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {GOOGLE_REVIEWS.map((review, idx) => (
            <Reveal key={review.id} delayMs={idx * 80}>
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/10">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">
                      {review.date}
                    </span>
                  </div>

                  <Quote className="mt-3.5 h-5 w-5 text-indigo-500/35 transition-colors group-hover:text-indigo-500/60" />
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {review.text}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-slate-200/70 pt-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-cyan-100 text-xs font-bold text-indigo-700">
                    {review.author.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{review.author}</p>
                    <p className="truncate text-xs font-semibold text-indigo-600">{review.treatment}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
