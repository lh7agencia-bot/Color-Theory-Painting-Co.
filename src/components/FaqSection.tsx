import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/siteData';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-aos="fade-up" className="space-y-3 mb-10 text-left sm:text-center">
          <p className="text-xs font-semibold text-[#1D9BF0]">Frequently Asked Questions</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Common questions before we pick up a brush
          </h2>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl sm:mx-auto">
            Everything you need to know about prep standards, paint sheens, floor protection, and
            scheduling.
          </p>
        </div>

        <div data-aos="fade-up" data-aos-delay="100" className="space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-colors"
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`panel-${item.id}`}
                    id={`button-${item.id}`}
                    className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-display text-base font-semibold text-slate-900 hover:text-[#0B3D91] transition-colors cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#1D9BF0] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={`panel-${item.id}`}
                    role="region"
                    aria-labelledby={`button-${item.id}`}
                    className="px-6 pb-5 pt-1 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
