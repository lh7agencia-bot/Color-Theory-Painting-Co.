import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

const SPECTRUM_BANDS = [
  { name: 'Theory Navy', hex: '#0B3D91', textLight: true },
  { name: 'Ocean Current', hex: '#1D9BF0', textLight: true },
  { name: 'Midnight Cobalt', hex: '#172554', textLight: true },
  { name: 'Architectural Slate', hex: '#475569', textLight: true },
  { name: 'Plaster Mist', hex: '#CBD5E1', textLight: false },
  { name: 'Gallery Alabaster', hex: '#F8FAFC', textLight: false },
  { name: 'Theory Navy', hex: '#0B3D91', textLight: true },
  { name: 'Ocean Current', hex: '#1D9BF0', textLight: true },
];

export function ScrollColorBand() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  return (
    <section
      ref={containerRef}
      aria-label="Architectural color palette spectrum"
      className="py-10 bg-[#071734] border-b border-[#0B3D91]/40 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#1D9BF0]">Curated Architectural Spectrum</p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
            Balanced tones engineered for real light
          </h2>
        </div>
        <p className="text-xs text-slate-300 max-w-sm">
          Scroll to preview how deep navy anchors, ocean blues, and crisp neutral trims relate
          across rooms.
        </p>
      </div>

      <div className="overflow-hidden">
        <motion.div
          style={{ x }}
          className="flex gap-4 px-4 sm:px-8 w-max will-change-transform"
        >
          {SPECTRUM_BANDS.map((swatch, index) => (
            <div
              key={`${swatch.name}-${index}`}
              className="w-48 sm:w-56 h-24 rounded-xl p-4 flex flex-col justify-between border border-white/15 shrink-0"
              style={{ backgroundColor: swatch.hex }}
            >
              <span
                className={`font-mono text-xs tabular-nums ${
                  swatch.textLight ? 'text-white/80' : 'text-slate-600'
                }`}
              >
                {swatch.hex}
              </span>
              <span
                className={`font-display text-sm font-semibold ${
                  swatch.textLight ? 'text-white' : 'text-slate-900'
                }`}
              >
                {swatch.name}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
