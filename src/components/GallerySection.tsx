import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, ImageOff, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/siteData';
import {
  filterGalleryItems,
  getNextLightboxIndex,
  type GalleryCategory,
} from '../utils/paintingUtils';

const FILTER_TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'interiors', label: 'Interiors' },
  { id: 'finishes', label: 'Specialty Finishes' },
  { id: 'craft', label: 'Prep & Craft' },
];

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const visibleItems = filterGalleryItems(GALLERY_ITEMS, activeCategory);
  const activeItem = lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : getNextLightboxIndex(prev, 'next', visibleItems.length)
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : getNextLightboxIndex(prev, 'prev', visibleItems.length)
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, visibleItems.length]);

  const handleSelectCategory = (category: GalleryCategory) => {
    setActiveCategory(category);
    setLightboxIndex(null);
  };

  return (
    <section id="gallery" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          data-aos="fade-up"
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold text-[#1D9BF0]">Project Portfolio</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Recent residential interiors and custom finishes
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Click any project photo to inspect wall smoothness, trim cut lines, and finish details
              in full screen.
            </p>
          </div>

          {/* Interactive category filter buttons */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-slate-200 self-start md:self-end"
            role="group"
            aria-label="Filter gallery by project category"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = tab.id === activeCategory;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectCategory(tab.id)}
                  aria-pressed={isActive}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#0B3D91] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Photo Grid with AOS fade-up animations */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          data-testid="gallery-grid"
        >
          {visibleItems.map((item, idx) => {
            const isBroken = brokenIds[item.id];
            return (
              <div
                key={item.id}
                data-aos="fade-up"
                data-aos-delay={String((idx % 3) * 80)}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:border-[#1D9BF0] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open photo lightbox for ${item.title}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 text-left cursor-pointer focus-visible:ring-inset"
                >
                  {isBroken ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B3D91]/10 to-[#1D9BF0]/15 text-[#0B3D91] p-6 text-center">
                      <ImageOff className="w-8 h-8 mb-2" aria-hidden="true" />
                      <span className="font-display text-sm font-semibold">{item.title}</span>
                    </div>
                  ) : (
                    <img
                      src={item.imageSrc}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setBrokenIds((prev) => ({ ...prev, [item.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  )}

                  {/* Contrast scrim on hover for inspect icon */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071734]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#071734]/90 text-white text-xs font-medium">
                      <Expand className="w-3.5 h-3.5 text-[#1D9BF0]" aria-hidden="true" />
                      Inspect
                    </span>
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#0B3D91]">{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.finishSpec}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accessible Lightbox Dialog */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Image lightbox: ${activeItem.title}`}
          data-testid="gallery-lightbox"
          className="fixed inset-0 z-50 bg-[#050F24]/92 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-[#0B1E42] rounded-2xl border border-white/15 overflow-hidden shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <span className="font-mono tabular-nums text-[#1D9BF0] font-semibold">
                  {lightboxIndex + 1} / {visibleItems.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeItem.categoryLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Image viewport */}
            <div className="relative bg-black flex items-center justify-center max-h-[65vh] overflow-hidden">
              <img
                src={activeItem.imageSrc}
                alt={activeItem.alt}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto max-w-full object-contain"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : getNextLightboxIndex(prev, 'prev', visibleItems.length)
                      )
                    }
                    aria-label="Previous project photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#071734]/90 border border-white/20 hover:border-[#1D9BF0] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : getNextLightboxIndex(prev, 'next', visibleItems.length)
                      )
                    }
                    aria-label="Next project photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#071734]/90 border border-white/20 hover:border-[#1D9BF0] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Caption */}
            <div className="p-5 sm:p-6 bg-[#071734]">
              <h3 className="font-display text-lg font-bold text-white">{activeItem.title}</h3>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">{activeItem.description}</p>
              <p className="text-xs font-mono text-[#1D9BF0] mt-2">{activeItem.finishSpec}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
