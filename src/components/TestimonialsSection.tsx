import { Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/siteData';

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-aos="fade-up" className="max-w-2xl space-y-3 mb-12">
          <p className="text-xs font-semibold text-[#1D9BF0]">Client Feedback</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Homeowners who wanted clean lines and lasting finishes
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Real outcomes from interior repaints, specialty feature walls, and detailed trim work.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item, idx) => (
            <article
              key={item.id}
              data-aos="fade-up"
              data-aos-delay={String(idx * 100)}
              className="bg-slate-50 rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* 5-star rating + accessible text label */}
                <div
                  className="flex items-center gap-2"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  <div className="flex items-center gap-0.5 text-[#1D9BF0]" aria-hidden="true">
                    {Array.from({ length: item.rating }).map((_, starIdx) => (
                      <Star key={starIdx} className="w-4 h-4 fill-[#1D9BF0] text-[#1D9BF0]" />
                    ))}
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0B3D91] tabular-nums">
                    {item.rating}.0 / 5
                  </span>
                </div>

                <blockquote className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  “{item.quote}”
                </blockquote>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200">
                <p className="font-display text-sm font-bold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.projectScope}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
