import { useEffect } from 'react';
import { X } from 'lucide-react';
import { POLICIES, PolicyKey } from '../data/balajiData';

interface PolicyModalProps {
  policyKey: PolicyKey | null;
  onClose: () => void;
}

export function PolicyModal({ policyKey, onClose }: PolicyModalProps) {
  useEffect(() => {
    if (!policyKey) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [policyKey, onClose]);

  if (!policyKey) return null;
  const policy = POLICIES[policyKey];

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-lg max-h-[85vh] overflow-y-auto bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant p-6 shadow-xl flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-light-surface-container pb-3">
          <div>
            <h3
              id="policy-modal-title"
              className="font-headline text-2xl font-semibold text-light-on-surface"
            >
              {policy.title}
            </h3>
            <p className="font-mono text-xs text-light-on-surface-variant mt-0.5">
              {policy.updated}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {policy.paragraphs.map((text, idx) => (
            <p
              key={idx}
              className="font-body text-sm leading-[22px] text-light-on-surface-variant text-pretty"
            >
              {text}
            </p>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
