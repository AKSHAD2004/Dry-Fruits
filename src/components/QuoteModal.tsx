import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { InquiryRecord } from '../data/balajiData';
import { submitEnquiryToFirestore } from '../lib/firebase';

interface QuoteModalProps {
  isOpen: boolean;
  subject: string;
  onClose: () => void;
}

const STORAGE_KEY = 'balaji_mall_wholesale_inquiries_v1';

function loadInquiries(): InquiryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function QuoteModal({ isOpen, subject, onClose }: QuoteModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [boxes, setBoxes] = useState('15');
  const [city, setCity] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<InquiryRecord | null>(null);
  const [recent, setRecent] = useState<InquiryRecord[]>([]);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(null);
      setFormError(null);
      setRecent(loadInquiries());
    }
  }, [isOpen, subject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const digitCount = cleanPhone.replace(/\D/g, '').length;
    if (cleanName.length < 2) {
      setFormError('Please enter your name or business name.');
      return;
    }
    if (digitCount < 8) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      return;
    }

    const cleanBoxes = Math.max(1, parseInt(boxes, 10) || 15);
    const cleanCity = city.trim() || 'Solapur';

    const record: InquiryRecord = {
      id: `BM-${Date.now().toString().slice(-5)}`,
      product: subject,
      name: cleanName,
      phone: cleanPhone,
      boxes: String(cleanBoxes),
      city: cleanCity,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    // Open WhatsApp synchronously so browsers never block it as a popup
    const message = `Hello Balaji Mall, I would like a wholesale quote for: ${record.product}. Name/Business: ${record.name}. Phone: ${record.phone}. Qty: ${record.boxes} boxes (15 kg). City: ${record.city}.`;
    window.open(
      `https://wa.me/918446310771?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );

    // Save locally as backup
    const next = [record, ...loadInquiries()].slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota failures
    }

    // Save live to Firestore (never blocks WhatsApp if it fails)
    void submitEnquiryToFirestore({
      product: subject,
      name: cleanName,
      phone: cleanPhone,
      boxes: cleanBoxes,
      city: cleanCity,
      honeypot: companyWebsite,
    }).catch(() => {
      // WhatsApp already opened; ignore Firestore transient errors
    });

    setRecent(next);
    setSubmitted(record);
    setName('');
    setPhone('');
    setCity('');
    setCompanyWebsite('');
  };

  const whatsappText = encodeURIComponent(
    `Hello Balaji Mall, I would like a wholesale quote for: ${subject}. Business: ${
      submitted?.name || name || 'Retail / Bulk Buyer'
    }. Qty: ${submitted?.boxes || boxes} boxes (15 kg). City: ${
      submitted?.city || city || 'India'
    }.`
  );

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-light-scrim/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md max-h-[90svh] overflow-y-auto bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-5 sm:p-6 shadow-xl flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h3
            id="quote-modal-title"
            className="font-headline text-xl font-semibold text-light-on-surface"
          >
            Request Wholesale Quote
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4 py-2">
            <div className="rounded-xl bg-light-surface-container p-4 flex items-start gap-3">
              <CheckCircle2
                className="h-5 w-5 text-light-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <p className="font-title text-sm font-semibold text-light-on-surface">
                  One more step: press send in WhatsApp
                </p>
                <p className="font-body text-sm text-light-on-surface-variant">
                  {submitted.name}, your enquiry is ready in WhatsApp. It reaches our Solapur desk only after you press send. If WhatsApp did not open, use the button below.
                </p>
              </div>
            </div>

            <a
              href={`https://wa.me/918446310771?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Open WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-sm font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Honeypot field for spam bots */}
            <input
              type="text"
              name="company_website"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            {formError && (
              <p role="alert" className="text-xs font-medium text-light-error bg-light-error-container px-3 py-2 rounded-lg">
                {formError}
              </p>
            )}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="quote-product"
                className="font-label text-xs font-semibold text-light-on-surface"
              >
                Product / Inquiry
              </label>
              <input
                id="quote-product"
                type="text"
                value={subject}
                readOnly
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="quote-name"
                className="font-label text-xs font-semibold text-light-on-surface"
              >
                Your Name / Business
              </label>
              <input
                id="quote-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sharma Dry Fruits, Pune"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="quote-phone"
                className="font-label text-xs font-semibold text-light-on-surface"
              >
                Phone / WhatsApp Number
              </label>
              <input
                id="quote-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-xs focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="quote-boxes"
                  className="font-label text-xs font-semibold text-light-on-surface"
                >
                  Est. Boxes (15 kg)
                </label>
                <input
                  id="quote-boxes"
                  type="number"
                  min="1"
                  value={boxes}
                  onChange={(e) => setBoxes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-xs tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="quote-city"
                  className="font-label text-xs font-semibold text-light-on-surface"
                >
                  Delivery City
                </label>
                <input
                  id="quote-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Pune / Mumbai"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              Send enquiry on WhatsApp
            </button>

            <a
              href={`https://wa.me/918446310771?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-light-outline-variant text-light-primary font-label text-xs font-semibold hover:bg-light-surface-container transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chat Directly on WhatsApp (+91 84463 10771)</span>
            </a>
          </form>
        )}

        {recent.length > 0 && (
          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2">
            <span className="font-label text-xs font-semibold text-light-on-surface-variant">
              Your recent enquiries on this device
            </span>
            <ul className="flex flex-col gap-1.5">
              {recent.slice(0, 3).map((item) => (
                <li
                  key={item.id}
                  className="text-xs font-body text-light-on-surface-variant flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    {item.product} · {item.boxes} boxes
                  </span>
                  <span className="font-mono text-[11px] text-light-primary shrink-0 tabular-nums">
                    {item.id}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
