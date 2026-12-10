import { useState } from 'react';
import {
  MdLock,
  MdLockOpen,
  MdVisibility,
  MdVisibilityOff,
  MdInfoOutline,
  MdArrowBack,
  MdArrowForward,
  MdRemove,
  MdAdd,
} from 'react-icons/md';

function getKeyStrength(value) {
  const len = value.length;
  if (len === 0) return null;
  let variety = 0;
  if (/[a-z]/.test(value)) variety += 1;
  if (/[A-Z]/.test(value)) variety += 1;
  if (/[0-9]/.test(value)) variety += 1;
  if (/[^A-Za-z0-9]/.test(value)) variety += 1;

  if (len >= 12 && variety >= 3) {
    return { label: 'Strong', color: 'text-secondary' };
  }
  if (len >= 8 && variety >= 2) {
    return { label: 'Fair', color: 'text-primary' };
  }
  return { label: 'Weak', color: 'text-error' };
}

export default function KeyInput({
  algorithm,
  mode,
  setMode,
  securityKey,
  setSecurityKey,
  caesarShift,
  setCaesarShift,
  nextStep,
  prevStep,
}) {
  const [keyInput, setKeyInput] = useState(securityKey || '');
  const [showKey, setShowKey] = useState(false);
  const isCaesar = algorithm === 'Caesar';

  const canProceed = isCaesar ? true : keyInput.trim().length > 0;
  const strength = !isCaesar && mode === 'encrypt' ? getKeyStrength(keyInput) : null;

  const handleNext = () => {
    if (!canProceed) return;
    setSecurityKey(isCaesar ? String(caesarShift) : keyInput.trim());
    nextStep();
  };

  const clampShift = (val) => Math.max(1, Math.min(25, val));

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="text-[11px] font-label font-bold uppercase tracking-widest text-secondary">
          Step 02
        </span>
        <h1 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
          {isCaesar ? 'Configure Mode & Shift' : 'Configure Mode & Key'}
        </h1>
        <p className="text-sm text-on-surface-variant font-body">
          {isCaesar
            ? 'Choose whether to encrypt or decrypt, and select a shift offset.'
            : 'Choose whether to encrypt or decrypt, then enter your passphrase.'}
        </p>
      </div>

      {/* Mode segmented control */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-container-low border border-outline-variant/25">
        <button
          type="button"
          onClick={() => setMode('encrypt')}
          className={`py-2.5 px-3 rounded-lg text-xs font-label uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 ${
            mode === 'encrypt'
              ? 'bg-secondary text-on-secondary-fixed shadow-[0_0_12px_rgba(83,221,252,0.25)]'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <MdLock className="text-sm" />
          Encrypt
        </button>
        <button
          type="button"
          onClick={() => setMode('decrypt')}
          className={`py-2.5 px-3 rounded-lg text-xs font-label uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2 ${
            mode === 'decrypt'
              ? 'bg-error text-on-error shadow-[0_0_12px_rgba(255,110,132,0.25)]'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <MdLockOpen className="text-sm" />
          Decrypt
        </button>
      </div>

      {/* Key or Shift input */}
      {isCaesar ? (
        <div className="p-5 rounded-xl border border-outline-variant/30 bg-surface-container space-y-4">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="caesar-shift-range"
              className="text-xs font-label font-bold uppercase tracking-wider text-on-surface-variant"
            >
              Shift Offset
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCaesarShift(13)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-label font-bold border transition-colors ${
                  caesarShift === 13
                    ? 'border-secondary/50 bg-secondary/15 text-secondary'
                    : 'border-outline-variant/30 bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                ROT-13
              </button>

              <div className="flex items-center rounded-lg border border-outline-variant/30 bg-surface-container-high">
                <button
                  type="button"
                  onClick={() => setCaesarShift(clampShift(caesarShift - 1))}
                  disabled={caesarShift <= 1}
                  aria-label="Decrease shift"
                  className="p-1.5 text-on-surface-variant hover:text-on-surface disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <MdRemove className="text-sm" />
                </button>
                <span className="w-8 text-center text-sm font-headline font-bold text-on-surface tabular-nums">
                  {caesarShift}
                </span>
                <button
                  type="button"
                  onClick={() => setCaesarShift(clampShift(caesarShift + 1))}
                  disabled={caesarShift >= 25}
                  aria-label="Increase shift"
                  className="p-1.5 text-on-surface-variant hover:text-on-surface disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <MdAdd className="text-sm" />
                </button>
              </div>
            </div>
          </div>

          <input
            id="caesar-shift-range"
            type="range"
            min={1}
            max={25}
            value={caesarShift}
            onChange={(e) => setCaesarShift(Number(e.target.value))}
            className="w-full accent-secondary h-1.5 rounded-full cursor-pointer"
          />

          <div className="flex justify-between text-[11px] font-label text-on-surface-variant/60">
            <span>1</span>
            <span>ROT-13 (13)</span>
            <span>25</span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="security-key-input"
              className="text-xs font-label font-semibold text-on-surface-variant"
            >
              Security Key / Passphrase
            </label>
            {strength && (
              <span className={`text-xs font-label font-bold ${strength.color}`}>
                {strength.label}
              </span>
            )}
          </div>

          <div className="relative">
            <input
              id="security-key-input"
              type={showKey ? 'text' : 'password'}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNext();
              }}
              placeholder={
                mode === 'encrypt'
                  ? 'Enter a passphrase…'
                  : 'Enter passphrase used for encryption…'
              }
              autoComplete="off"
              className="w-full bg-surface-container border border-outline-variant/40 rounded-xl px-4 py-3.5 pr-11 text-on-surface font-body text-sm outline-none focus:border-secondary transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? 'Hide passphrase' : 'Show passphrase'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-secondary transition-colors"
            >
              {showKey ? (
                <MdVisibilityOff className="text-xl" />
              ) : (
                <MdVisibility className="text-xl" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Info Notice */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-surface-container-low/80 border border-outline-variant/25 text-xs text-on-surface-variant leading-relaxed">
        <MdInfoOutline className="text-base text-primary shrink-0 mt-0.5" />
        <p>
          {isCaesar
            ? `Both encryption and decryption must use shift = ${caesarShift}. A different value will scramble the output.`
            : mode === 'encrypt'
              ? 'Keep this key safe. It is never stored on the server, and encrypted files cannot be recovered without it.'
              : 'Enter the exact passphrase that was used when the file was encrypted.'}
        </p>
      </div>

      {/* Actions */}
      <div className="pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={prevStep}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-outline-variant/35 bg-surface-container text-on-surface-variant hover:text-on-surface hover:border-outline-variant/60 font-label font-semibold text-xs uppercase tracking-wider transition-colors"
        >
          <MdArrowBack className="text-base" />
          Back
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={!canProceed}
          className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-label font-bold text-sm uppercase tracking-wider transition-all ${
            canProceed
              ? mode === 'encrypt'
                ? 'bg-linear-to-r from-secondary to-tertiary text-on-secondary-fixed shadow-[0_6px_20px_rgba(83,221,252,0.2)] hover:shadow-[0_6px_24px_rgba(83,221,252,0.32)] active:scale-[0.99]'
                : 'bg-linear-to-r from-error to-error-dim text-on-error shadow-[0_6px_20px_rgba(255,110,132,0.2)] hover:shadow-[0_6px_24px_rgba(255,110,132,0.32)] active:scale-[0.99]'
              : 'bg-surface-container-high text-on-surface-variant/50 border border-outline-variant/20 cursor-not-allowed'
          }`}
        >
          Continue
          <MdArrowForward className="text-base" />
        </button>
      </div>
    </div>
  );
}
