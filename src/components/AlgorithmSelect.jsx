import { useState, useEffect, useCallback } from 'react';
import {
  MdEnhancedEncryption,
  MdHistoryEdu,
  MdArrowForward,
  MdCheck,
} from 'react-icons/md';

const ALGORITHMS = [
  {
    id: 'AES',
    name: 'AES-256',
    badge: 'Recommended',
    icon: MdEnhancedEncryption,
    description:
      'Strong symmetric encryption using a password you choose. Ideal for securing sensitive files.',
  },
  {
    id: 'Caesar',
    name: 'Caesar Cipher',
    badge: 'Classic',
    icon: MdHistoryEdu,
    description:
      'Classic shift cipher (1–25) designed for demonstrating substitution cryptography concepts.',
  },
];

export default function AlgorithmSelect({
  algorithm,
  setAlgorithm,
  nextStep,
  disableKeyboard = false,
}) {
  const [selectedAlgo, setSelectedAlgo] = useState(algorithm || 'AES');

  const handleContinue = useCallback(() => {
    setAlgorithm(selectedAlgo);
    nextStep();
  }, [selectedAlgo, setAlgorithm, nextStep]);

  useEffect(() => {
    if (disableKeyboard) return;
    const onKey = (e) => {
      if (e.key === 'Enter' && !e.target.closest('button, input, a')) {
        handleContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [disableKeyboard, handleContinue]);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="text-[11px] font-label font-bold uppercase tracking-widest text-tertiary">
          Step 01
        </span>
        <h1 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
          Select Cryptography Algorithm
        </h1>
        <p className="text-sm text-on-surface-variant font-body">
          Choose the encryption method to apply to your file.
        </p>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Algorithm">
        {ALGORITHMS.map((algo) => {
          const Icon = algo.icon;
          const isSelected = selectedAlgo === algo.id;

          return (
            <button
              key={algo.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelectedAlgo(algo.id);
                setAlgorithm(algo.id);
              }}
              className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all flex items-start gap-4 ${
                isSelected
                  ? 'bg-surface-container-high border-secondary shadow-[0_0_20px_rgba(83,221,252,0.12)]'
                  : 'bg-surface-container/60 border-outline-variant/30 hover:border-tertiary/50 hover:bg-surface-container'
              }`}
            >
              <div
                className={`p-2.5 rounded-xl border shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-secondary/15 border-secondary/30 text-secondary'
                    : 'bg-surface-bright border-outline-variant/20 text-on-surface-variant'
                }`}
              >
                <Icon className="text-xl" />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-headline font-bold text-on-surface">
                    {algo.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-label font-bold uppercase tracking-wider ${
                      algo.id === 'AES'
                        ? 'bg-secondary/15 text-secondary border border-secondary/25'
                        : 'bg-surface-bright text-on-surface-variant border border-outline-variant/25'
                    }`}
                  >
                    {algo.badge}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant font-body leading-relaxed">
                  {algo.description}
                </p>
              </div>

              <span
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-1 transition-colors ${
                  isSelected
                    ? 'bg-secondary border-secondary text-on-secondary-fixed'
                    : 'border-outline-variant/60'
                }`}
              >
                {isSelected && <MdCheck className="text-xs" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-secondary to-tertiary text-on-secondary-fixed font-label font-bold text-sm uppercase tracking-wider shadow-[0_6px_20px_rgba(83,221,252,0.2)] hover:shadow-[0_6px_24px_rgba(83,221,252,0.32)] active:scale-[0.99] transition-all"
        >
          Continue
          <MdArrowForward className="text-base" />
        </button>
      </div>
    </div>
  );
}
