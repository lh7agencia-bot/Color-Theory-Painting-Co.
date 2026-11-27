import { DISPLAY_PHONE, buildWhatsAppUrl } from '../utils/paintingUtils';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#051026] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div className="space-y-2">
            <p className="font-display text-lg font-bold text-white">Color Theory Painting Co.</p>
            <p className="text-sm text-slate-400">Color That Transforms Spaces</p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm text-slate-300"
          >
            <a href="#services" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#transformation" className="hover:text-white transition-colors">
              Before &amp; After
            </a>
            <a href="#gallery" className="hover:text-white transition-colors">
              Gallery
            </a>
            <a href="#testimonials" className="hover:text-white transition-colors">
              Reviews
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </nav>

          <div className="text-sm">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[#1D9BF0] hover:text-white transition-colors tabular-nums"
            >
              WhatsApp: {DISPLAY_PHONE}
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {year} Color Theory Painting Co. All rights reserved.</p>
          <p>Residential &amp; Commercial Painting · Estimates via Phone &amp; WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
