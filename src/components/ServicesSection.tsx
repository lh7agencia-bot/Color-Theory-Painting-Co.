import { motion } from 'motion/react';
import { SERVICES } from '../data/siteData';

export function ServicesSection() {
  return (
    <section id="services" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky left editorial header on desktop */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-xs font-semibold text-[#1D9BF0]">Craftsmanship &amp; Scope</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Every detail prepped before the first coat
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Lasting paint work depends on disciplined surface preparation, controlled sheen
              selection, and crisp trim transitions.
            </p>
            <div className="pt-2">
              <a
                href="#contact"
                className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3D91] hover:bg-[#093278] rounded-lg transition-colors whitespace-nowrap"
              >
                Schedule Walkthrough
              </a>
            </div>
          </div>

          {/* Right asymmetric numbered service list */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES.map((service, index) => (
              <motion.article
                key={service.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between hover:border-[#1D9BF0]/60 transition-colors"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-[#1D9BF0] tabular-nums">
                    {service.number}.
                  </span>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-3">{service.summary}</p>
                </div>

                <ul className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-700 font-medium">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#0B3D91] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
