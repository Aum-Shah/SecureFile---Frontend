import { useState, useEffect } from 'react';
import {
  MdClose, MdLink, MdCheckCircle, MdError, MdRefresh, MdSettingsEthernet,
} from 'react-icons/md';

const STATUS = {
  idle: null,
  checking: 'checking',
  ok: 'ok',
  error: 'error',
};

export default function SettingsModal({ isOpen, onClose, apiUrl, setApiUrl, defaultUrl }) {
  const [draft, setDraft] = useState(apiUrl);
  const [connStatus, setConnStatus] = useState(STATUS.idle);
  const [connMsg, setConnMsg] = useState('');

  // Keep draft in sync if parent url changes (e.g. reset)
  useEffect(() => { setDraft(apiUrl); }, [apiUrl]);
  // Reset status when modal opens
  useEffect(() => { if (isOpen) setConnStatus(STATUS.idle); }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    setApiUrl(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft(defaultUrl);
    setApiUrl(defaultUrl);
    setConnStatus(STATUS.idle);
  };

  const testConnection = async () => {
    setConnStatus(STATUS.checking);
    setConnMsg('');
    try {
      const url = draft.trim().replace(/\/$/, '');
      const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(5000) });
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
      setConnMsg(err.name === 'TimeoutError' ? 'Connection timed out after 5s.' : err.message);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-100 flex items-center justify-center p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-sm glass-card rounded-3xl border border-outline-variant/30 shadow-[0_0_40px_rgba(0,0,0,0.6)] animate-in zoom-in-95 fade-in duration-200">

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-outline-variant/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20 border border-primary/20">
              <MdSettingsEthernet className="text-primary text-xl" />
            </div>
            <div>
              <h2 className="text-base font-headline font-bold text-on-surface tracking-tight">API Settings</h2>
              <p className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest">Backend Configuration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-all"
          >
            <MdClose className="text-xl" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">

          {/* URL input */}
          <div className="space-y-2">
            <label className="text-[10px] font-label font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-1.5">
              <MdLink className="text-base" /> Backend URL
            </label>
            <div className="relative">
              <input
                type="url"
                value={draft}
                onChange={(e) => { setDraft(e.target.value); setConnStatus(STATUS.idle); }}
                placeholder="http://localhost:8000"
                className="w-full bg-surface-container border border-outline-variant/30 rounded-xl px-4 py-3.5 text-on-surface font-body text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all pr-10"
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
            </div>
            <p className="text-[10px] font-label text-on-surface-variant/50 leading-relaxed">
              FastAPI server root. The frontend will POST to <span className="text-on-surface-variant">{draft || defaultUrl}/api/process</span>
            </p>
          </div>

          {/* Connection test result */}
          {connStatus !== STATUS.idle && (
            <div className={`flex items-start gap-2 p-3 rounded-xl border text-[11px] font-label animate-in fade-in duration-200 ${connStatus === STATUS.checking ? 'bg-primary/10 border-primary/20 text-primary'
              : connStatus === STATUS.ok ? 'bg-secondary/10 border-secondary/20 text-secondary'
                : 'bg-error/10 border-error/20 text-error'
              }`}>
              {connStatus === STATUS.checking && <MdRefresh className="text-base mt-0.5 shrink-0 animate-spin" />}
              {connStatus === STATUS.ok && <MdCheckCircle className="text-base mt-0.5 shrink-0" />}
              {connStatus === STATUS.error && <MdError className="text-base mt-0.5 shrink-0" />}
              <span>{connStatus === STATUS.checking ? 'Connecting to backend…' : connMsg}</span>
            </div>
          )}

          {/* Test Connection button */}
          <button
            onClick={testConnection}
            disabled={connStatus === STATUS.checking}
            className={`w-full py-3 rounded-xl border font-label font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${connStatus === STATUS.checking
              ? 'border-outline-variant/20 text-on-surface-variant cursor-not-allowed'
              : 'border-primary/30 text-primary hover:bg-primary/10 active:scale-95'
              }`}
          >
            <MdRefresh className={connStatus === STATUS.checking ? 'animate-spin' : ''} />
            {connStatus === STATUS.checking ? 'Testing…' : 'Test Connection'}
          </button>

          {/* Divider */}
          <div className="h-px bg-outline-variant/10" />

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 py-3 rounded-xl glass-card border border-outline-variant/30 text-on-surface-variant font-label font-medium text-sm uppercase tracking-wider active:scale-95 transition-all"
            >
              Reset
            </button>
            <button
              onClick={handleSave}
              className="flex-2 py-3 rounded-xl bg-linear-to-br from-primary to-tertiary text-on-primary font-label font-bold text-sm uppercase tracking-wider shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all"
            >
              Save &amp; Close
            </button>
          </div>
        </div>

        {/* Footer note */}
        <div className="px-6 pb-5 pt-0">
          <p className="text-[9px] font-label text-on-surface-variant/30 uppercase tracking-widest text-center">
            URL is persisted in localStorage · CORS must be enabled on the backend
          </p>
        </div>
      </div>
    </div>
  );
}
