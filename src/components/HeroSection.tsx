import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { SHEEN_PRESETS, SWATCH_PRESETS } from '../data/siteData';
import { PaintStudioCanvas } from './three/PaintStudioCanvas';

export function HeroSection() {
  const [selectedSwatch, setSelectedSwatch] = useState(SWATCH_PRESETS[0]);
  const [selectedSheen, setSelectedSheen] = useState(SHEEN_PRESETS[1]);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial proposition & primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="whitespace-nowrap">Residential &amp; Commercial Painting</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B3D91] font-semibold whitespace-nowrap">
                Interior &amp; Trim Specialists
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
              Color That Transforms Spaces
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Color Theory Painting Co. pairs thorough drywall prep and crisp cut lines with
              architectural finishes engineered for natural and evening light.
            </p>

            {/* Selected live studio readout */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Interactive Studio Preview</span>
                <span className="font-mono tabular-nums text-[#0B3D91] font-medium">
                  {selectedSwatch.hex}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {selectedSwatch.name} — {selectedSheen.label} Finish
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedSwatch.note}. {selectedSheen.description}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0B3D91] hover:bg-[#093278] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Get a Free Estimate
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#gallery"
                className="inline-flex items-center px-4 py-3 text-sm font-semibold text-[#0B3D91] hover:text-[#1D9BF0] transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                View Finished Projects
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Three.js Architectural Paint Studio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <PaintStudioCanvas
              selectedSwatch={selectedSwatch}
              selectedSheen={selectedSheen}
              onSelectSwatch={setSelectedSwatch}
              onSelectSheen={setSelectedSheen}
            />
          </motion.div>
        </div>

        {/* Full-width architectural metric/standard strip below hero split */}
        <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-mono text-sm font-semibold text-[#0B3D91] tabular-nums">
              01 · Surface Prep
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Full floor masking, caulking, and drywall patching before primer.
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-[#0B3D91] tabular-nums">
              02 · Clean Cut Lines
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Laser-straight wall-to-ceiling and trim transitions on every room.
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-[#0B3D91] tabular-nums">
              03 · Low-VOC Coatings
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Durable, scrubbable matte, eggshell, satin, and semi-gloss paints.
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-[#0B3D91] tabular-nums">
              04 · Direct Quotes
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Fast project estimates via WhatsApp or email at +1 (561) 827-2483.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
