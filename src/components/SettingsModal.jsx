import { useState, useEffect } from 'react';
import {
  MdClose,
  MdLink,
  MdCheckCircle,
  MdError,
  MdRefresh,
  MdSettingsEthernet,
} from 'react-icons/md';

const STATUS = {
  idle: null,
  checking: 'checking',
  ok: 'ok',
  error: 'error',
};

export default function SettingsModal({
  isOpen,
  onClose,
  apiUrl,
  setApiUrl,
  defaultUrl,
}) {
  const [draft, setDraft] = useState(apiUrl);
  const [connStatus, setConnStatus] = useState(STATUS.idle);
  const [connMsg, setConnMsg] = useState('');

  useEffect(() => {
    setDraft(apiUrl);
  }, [apiUrl]);

  useEffect(() => {
    if (isOpen) {
      setConnStatus(STATUS.idle);
      setConnMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedDraft = draft.trim().replace(/\/$/, '');
  const isValidUrl = (() => {
    try {
      const parsed = new URL(trimmedDraft);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  })();

  const handleSave = () => {
    if (!isValidUrl) return;
    setApiUrl(trimmedDraft);
    onClose();
  };

  const handleReset = () => {
    setDraft(defaultUrl);
    setApiUrl(defaultUrl);
    setConnStatus(STATUS.idle);
    setConnMsg('');
  };

  const testConnection = async () => {
    if (!isValidUrl) {
      setConnStatus(STATUS.error);
      setConnMsg('Enter a valid http:// or https:// URL.');
      return;
    }
    setConnStatus(STATUS.checking);
    setConnMsg('');
    try {
      const res = await fetch(`${trimmedDraft}/health`, {
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setConnStatus(STATUS.ok);
        setConnMsg(data.message || 'Backend is reachable.');
      } else {
        setConnStatus(STATUS.error);
        setConnMsg(`HTTP ${res.status}: ${res.statusText}`);
      }
    } catch (err) {
      setConnStatus(STATUS.error);
      setConnMsg(
        err.name === 'TimeoutError'
          ? 'Connection timed out after 5s.'
          : err.message
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md surface-card rounded-2xl border border-outline-variant/30 shadow-2xl shadow-black/50 overflow-hidden step-enter">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/15 border border-primary/25">
              <MdSettingsEthernet className="text-primary text-lg" />
            </div>
            <div>
              <h2
                id="settings-modal-title"
                className="text-base font-headline font-bold text-on-surface tracking-tight"
              >
                API Settings
              </h2>
              <p className="text-[11px] font-label text-on-surface-variant">
                FastAPI backend endpoint
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-colors"
          >
            <MdClose className="text-lg" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="backend-url-input"
              className="text-xs font-label font-semibold text-on-surface-variant flex items-center gap-1.5"
            >
              <MdLink className="text-base text-primary" />
              Backend URL
            </label>
            <input
              id="backend-url-input"
              type="url"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setConnStatus(STATUS.idle);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder={defaultUrl}
              className="w-full bg-surface-container border border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface font-body text-sm outline-none focus:border-secondary transition-colors"
            />
            {!isValidUrl && draft.trim().length > 0 ? (
              <p className="text-xs text-error">
                URL must start with http:// or https://
              </p>
            ) : (
              <p className="text-[11px] font-label text-on-surface-variant/70">
                Requests are sent to{' '}
                <span className="text-on-surface-variant">
                  {trimmedDraft || defaultUrl}/api/process
                </span>
              </p>
            )}
          </div>

          {connStatus !== STATUS.idle && (
            <div
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs font-label ${
                connStatus === STATUS.checking
                  ? 'bg-primary/10 border-primary/25 text-primary'
                  : connStatus === STATUS.ok
                    ? 'bg-secondary/10 border-secondary/25 text-secondary'
                    : 'bg-error/10 border-error/25 text-error'
              }`}
            >
              {connStatus === STATUS.checking && (
                <MdRefresh className="text-base shrink-0 animate-spin mt-0.5" />
              )}
              {connStatus === STATUS.ok && (
                <MdCheckCircle className="text-base shrink-0 mt-0.5" />
              )}
              {connStatus === STATUS.error && (
                <MdError className="text-base shrink-0 mt-0.5" />
              )}
              <span>
                {connStatus === STATUS.checking ? 'Testing connection…' : connMsg}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={testConnection}
            disabled={connStatus === STATUS.checking}
            className="w-full py-2.5 px-4 rounded-xl border border-primary/30 text-primary hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-label font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            <MdRefresh className={connStatus === STATUS.checking ? 'animate-spin' : ''} />
            {connStatus === STATUS.checking ? 'Testing…' : 'Test Connection'}
          </button>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-outline-variant/20 bg-surface-container-low/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-label font-medium text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Reset default
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-outline-variant/30 text-xs font-label font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!isValidUrl}
              className="px-4 py-2 rounded-xl bg-linear-to-r from-primary to-tertiary text-on-primary disabled:opacity-40 disabled:cursor-not-allowed text-xs font-label font-bold uppercase tracking-wider transition-opacity"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
