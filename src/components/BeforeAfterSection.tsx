import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { BEFORE_AFTER_PAIRS } from '../data/siteData';
import {
  clampComparisonPercent,
  computeComparisonPercentFromPointer,
} from '../utils/paintingUtils';

export function BeforeAfterSection() {
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);
  const [sliderPercent, setSliderPercent] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activePair = BEFORE_AFTER_PAIRS[selectedPairIndex];

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSliderPercent(computeComparisonPercentFromPointer(clientX, rect.left, rect.width));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 3;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSliderPercent((prev) => clampComparisonPercent(prev - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSliderPercent((prev) => clampComparisonPercent(prev + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSliderPercent(4);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSliderPercent(96);
    }
  };

  return (
    <section
      id="transformation"
      className="py-16 lg:py-24 bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          data-aos="fade-up"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold text-[#1D9BF0]">Interactive Transformation</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Slide to compare prep work and finished coats
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {activePair.summary} Drag the divider handle across the room to inspect how surface
              preparation turns into crisp finished surfaces.
            </p>
          </div>

          {/* Interactive pair selector buttons */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-end"
            role="group"
            aria-label="Choose room transformation pair"
          >
            {BEFORE_AFTER_PAIRS.map((pair, idx) => {
              const active = idx === selectedPairIndex;
              return (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => {
                    setSelectedPairIndex(idx);
                    setSliderPercent(52);
                  }}
                  aria-pressed={active}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B3D91] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {idx === 0 ? 'Living Space Transformation' : 'Slate Suite Transformation'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison slider viewport */}
        <div
          data-aos="fade-up"
          data-aos-delay="100"
          className="rounded-2xl border border-slate-200 bg-slate-900 overflow-hidden shadow-sm"
        >
          <div
            ref={containerRef}
            role="slider"
            tabIndex={0}
            aria-label={`Before and after comparison slider for ${activePair.label}`}
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(sliderPercent)}
            data-testid="before-after-slider"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            className="relative w-full h-[340px] sm:h-[460px] lg:h-[560px] select-none touch-none cursor-ew-resize overflow-hidden focus-visible:ring-4 focus-visible:ring-[#1D9BF0]"
          >
            {/* Base layer: AFTER finished painted room */}
            <img
              src={activePair.afterImage}
              alt={activePair.afterAlt}
              referrerPolicy="no-referrer"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Top clipped layer: BEFORE prep / framing state */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPercent}% 0 0)` }}
            >
              <img
                src={activePair.beforeImage}
                alt={activePair.beforeAlt}
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>

            {/* Scrim-backed corner labels (clean typography, no pill clutter) */}
            <div className="pointer-events-none absolute top-4 left-4 bg-[#071734]/90 border border-white/15 text-white px-3 py-1.5 rounded-md text-xs font-semibold">
              {activePair.beforeTag}
            </div>
            <div className="pointer-events-none absolute top-4 right-4 bg-[#0B3D91]/95 border border-[#1D9BF0]/50 text-white px-3 py-1.5 rounded-md text-xs font-semibold">
              {activePair.afterTag}
            </div>

            {/* Vertical divider line & draggable handle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#1D9BF0] shadow-[0_0_12px_rgba(29,155,240,0.65)]"
              style={{ left: `${sliderPercent}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B3D91] border-2 border-[#1D9BF0] text-white flex items-center justify-center shadow-lg">
                <MoveHorizontal className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Caption bar below slider */}
          <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{activePair.label}</span>
            <span className="font-mono tabular-nums text-[#0B3D91]">
              Reveal: {Math.round(100 - sliderPercent)}% Finished · {Math.round(sliderPercent)}% Prep
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
