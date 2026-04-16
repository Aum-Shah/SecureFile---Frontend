import { useState } from 'react';
import { MdLock, MdLockOpen, MdVisibility, MdVisibilityOff, MdWarning, MdTune } from 'react-icons/md';

export default function KeyInput({
  algorithm,
  mode, setMode,
  securityKey, setSecurityKey,
  caesarShift, setCaesarShift,
  nextStep, prevStep,
}) {
  const [keyInput, setKeyInput] = useState(securityKey || '');
  const [showKey, setShowKey] = useState(false);
  const isCaesar = algorithm === 'Caesar';

  const canProceed = isCaesar ? true : keyInput.trim().length > 0;

  const handleNext = () => {
    if (!canProceed) return;
    setSecurityKey(isCaesar ? String(caesarShift) : keyInput.trim());
    nextStep();
  };

  return (
    <div className="flex flex-col items-start gap-6 animate-in slide-in-from-right duration-500 w-full">
      <div className="z-10 mt-4">
        <span className="inline-block px-3 py-1 bg-surface-container-high rounded-lg text-error text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-4 border border-error/20">
          Step 02
        </span>
        <h2 className="text-4xl font-headline font-bold text-on-surface leading-[1.1] tracking-tighter mb-4">
          Provide <br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-error to-error-dim">
            {isCaesar ? 'Shift Value' : 'Security Key'}
          </span>
        </h2>
        <p className="text-on-surface-variant font-body text-sm max-w-[280px] leading-relaxed">
          {isCaesar
            ? 'Choose a shift offset (1–25). Both parties must use the same value.'
            : 'Define the master passphrase. This key is localized and never transmitted over the network.'}
        </p>
      </div>

      <div className="w-full relative glass-card p-6 rounded-2xl border border-outline-variant/30">

        {/* Toggle Mode */}
        <div className="flex bg-surface-container-lowest rounded-xl p-1 mb-8 border border-outline-variant/10">
          <button
            onClick={() => setMode('encrypt')}
            className={`flex-1 py-3 text-xs font-label uppercase tracking-widest font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mode === 'encrypt' ? 'bg-secondary text-on-secondary-fixed shadow-[0_0_10px_rgba(83,221,252,0.3)]' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            <MdLock /> Encrypt
          </button>
          <button
            onClick={() => setMode('decrypt')}
            className={`flex-1 py-3 text-xs font-label uppercase tracking-widest font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mode === 'decrypt' ? 'bg-error text-on-error shadow-[0_0_10px_rgba(255,110,132,0.3)]' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            <MdLockOpen /> Decrypt
          </button>
        </div>

        <div className="space-y-6">
          {/* Caesar: numeric shift slider */}
          {isCaesar ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-label uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
                  <MdTune className="text-base" /> Shift Value
                </label>
                <span className="text-2xl font-headline font-extrabold text-on-surface w-10 text-right">{caesarShift}</span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                value={caesarShift}
                onChange={(e) => setCaesarShift(Number(e.target.value))}
                className="w-full accent-secondary h-2 rounded-full cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-label text-on-surface-variant/50">
                <span>1</span>
                <span>ROT-13 = 13</span>
                <span>25</span>
              </div>
            </div>
          ) : (
            /* AES: passphrase text input */
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleNext(); }}
                placeholder="Enter cryptographic key"
                className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-4 text-on-surface font-body outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-secondary transition-colors"
              >
                {showKey ? <MdVisibilityOff className="text-xl" /> : <MdVisibility className="text-xl" />}
              </button>
            </div>
          )}

          {/* Warning */}
          <div className="flex items-start gap-2 p-3 bg-error/10 border border-error/20 rounded-lg">
            <MdWarning className="text-error text-lg mt-0.5 shrink-0" />
            <p className="text-[10px] text-error font-body uppercase tracking-wider leading-relaxed">
              {isCaesar
                ? `DANGER: Both parties must use shift = ${caesarShift}. Mismatch will corrupt output.`
                : `DANGER: If lost, ${mode === 'encrypt' ? 'data cannot be recovered.' : 'decryption will fail completely.'} Keep this safe.`}
            </p>
          </div>

          <div className="flex gap-4 w-full pt-2">
            <button
              onClick={prevStep}
              className="px-6 py-4 rounded-xl glass-card border border-outline-variant/30 text-on-surface font-label font-medium active:scale-95 transition-all text-sm uppercase tracking-wider"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed}
              className={`flex-1 py-4 px-6 rounded-xl font-label font-bold tracking-tight shadow-xl transition-all uppercase flex justify-center items-center gap-2 ${canProceed
                ? mode === 'encrypt'
                  ? 'bg-linear-to-br from-secondary to-primary text-on-secondary-fixed shadow-secondary/20 active:scale-95 cursor-pointer'
                  : 'bg-linear-to-br from-error to-error-dim text-on-error shadow-error/20 active:scale-95 cursor-pointer'
                : 'bg-surface-container-high text-on-surface-variant cursor-not-allowed border border-outline-variant/20'
                }`}
            >
              Execute {mode}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
