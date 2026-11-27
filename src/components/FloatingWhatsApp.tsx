import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/paintingUtils';

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Color Theory Painting Co. on WhatsApp"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 h-11 sm:h-12 px-4 rounded-full bg-[#0B3D91] hover:bg-[#093278] text-white border border-[#1D9BF0]/60 shadow-lg transition-transform hover:-translate-y-0.5 text-sm font-semibold whitespace-nowrap"
    >
      <MessageCircle className="w-5 h-5 text-[#1D9BF0] shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp Quote</span>
      <span className="sm:hidden">WhatsApp</span>
    </a>
  );
}
