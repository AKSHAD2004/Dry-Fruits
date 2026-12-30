import { MessageCircle } from 'lucide-react';

export function FloatingWhatsApp({ whatsappNumber = '918446310771' }: { whatsappNumber?: string }) {
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, '') || '918446310771';
  const message = encodeURIComponent(
    'Hello Balaji Mall, I would like to enquire about wholesale raisin varieties and rates.'
  );

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <span
        className="absolute inset-0 rounded-full bg-light-primary animate-pulse-ring pointer-events-none"
        aria-hidden="true"
      />
      <a
        href={`https://wa.me/${cleanNumber}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp for wholesale raisin quotes"
        className="relative inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-light-primary text-light-on-primary shadow-lg hover:bg-light-primary-container hover:scale-105 active:scale-95 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline font-label text-xs font-semibold tracking-wide whitespace-nowrap">
          WhatsApp Quote
        </span>
      </a>
    </div>
  );
}
