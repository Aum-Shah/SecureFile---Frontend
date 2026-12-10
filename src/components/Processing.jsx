import { useEffect, useEffectEvent, useState } from 'react';
import {
  MdArrowBack,
  MdCheckCircle,
  MdError,
  MdMemory,
  MdRefresh,
  MdSettings,
} from 'react-icons/md';

async function* readNDJSON(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (line.trim()) yield JSON.parse(line);
    }
  }
  if (buffer.trim()) yield JSON.parse(buffer);
}

export default function Processing({
  file,
  algorithm,
  mode,
  securityKey,
  caesarShift,
  apiUrl,
  setProcessedBlob,
  setProcessedFilename,
  nextStep,
  prevStep,
  onOpenSettings,
}) {
  const [progress, setProgress] = useState(0);
  const [logLines, setLogLines] = useState([]);
  const [error, setError] = useState(null);
  const [errorType, setErrorType] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const isDone = progress >= 100 && !error;

  // The parent passes a new nextStep on every render. As an Effect Event it is
  // always current without being a dependency that restarts the upload.
  const onComplete = useEffectEvent(() => nextStep());

  useEffect(() => {
    if (!file) return;
    const controller = new AbortController();
    let timerId = null;

    const runProcess = async () => {
      setProgress(0);
      setLogLines([]);
      setError(null);
      setErrorType(null);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('algorithm', algorithm);
        formData.append('mode', mode);
        formData.append(
          'key',
          algorithm === 'Caesar' ? String(caesarShift) : securityKey
        );

        const res = await fetch(`${apiUrl}/api/process`, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Server error ${res.status}: ${res.statusText}`);
        }

        for await (const event of readNDJSON(res)) {
          if (controller.signal.aborted) return;

          if (event.type === 'progress') {
            setProgress(event.pct);
            setLogLines((prev) =>
              prev[prev.length - 1] === event.step ? prev : [...prev, event.step]
            );
          } else if (event.type === 'done') {
            const binary = atob(event.data);
            const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
            const blob = new Blob([bytes], { type: 'application/octet-stream' });

            setProcessedBlob(blob);
            setProcessedFilename(event.filename);
            setProgress(100);
            setLogLines((prev) => [...prev, 'Operation complete']);
            timerId = setTimeout(() => {
              if (!controller.signal.aborted) onComplete();
            }, 550);
            return;
          } else if (event.type === 'error') {
            if (!controller.signal.aborted) {
              setError(event.message);
              setErrorType('api');
            }
            return;
          }
        }
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') return;
        setError(err.message);
        setErrorType('network');
      }
    };

    runProcess();

    return () => {
      controller.abort();
      if (timerId) clearTimeout(timerId);
    };
  }, [
    attempt,
    file,
    algorithm,
    mode,
    securityKey,
    caesarShift,
    apiUrl,
    setProcessedBlob,
    setProcessedFilename,
  ]);

  if (!file) {
    return (
      <div className="space-y-5">
        <div className="space-y-1.5">
          <span className="text-[11px] font-label font-bold uppercase tracking-widest text-tertiary">
            Step 04
          </span>
          <h1 className="text-2xl font-headline font-bold text-on-surface">
            No File Selected
          </h1>
          <p className="text-sm text-on-surface-variant">
            Go back to Step 3 and choose a file first.
          </p>
        </div>
        <button
          type="button"
          onClick={prevStep}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-outline-variant/35 bg-surface-container text-on-surface font-label font-semibold text-xs uppercase tracking-wider hover:border-secondary/40 transition-colors"
        >
          <MdArrowBack className="text-base" />
          Back to Upload
        </button>
      </div>
    );
  }

  const pct = Math.min(100, Math.round(progress));

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span
          className={`text-[11px] font-label font-bold uppercase tracking-widest ${
            error ? 'text-error' : isDone ? 'text-secondary' : 'text-tertiary'
          }`}
        >
          {error ? 'Error' : isDone ? 'Complete' : 'Step 04 · Processing'}
        </span>
        <h1 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
          {error
            ? 'Processing Failed'
            : isDone
              ? 'Cipher Complete'
              : mode === 'encrypt'
                ? 'Encrypting Your File…'
                : 'Decrypting Your File…'}
        </h1>
        <p className="text-sm text-on-surface-variant font-body leading-relaxed">
          {error
            ? errorType === 'network'
              ? `Could not reach ${apiUrl}. Make sure the FastAPI backend is running or update the URL in Settings.`
              : error
            : `Processing ${file.name} with ${algorithm === 'AES' ? 'AES-256' : 'Caesar Cipher'}.`}
        </p>
      </div>

      {/* Status Card */}
      <div className="rounded-xl border border-outline-variant/30 bg-surface-container overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/20">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`p-2 rounded-lg shrink-0 ${
                error
                  ? 'bg-error/15 text-error'
                  : isDone
                    ? 'bg-secondary/15 text-secondary'
                    : 'bg-tertiary/15 text-tertiary'
              }`}
            >
              <MdMemory className="text-lg" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-headline font-bold text-on-surface truncate">
                {file.name}
              </p>
              <p className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider">
                {algorithm} · {mode}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-label font-bold uppercase tracking-wider shrink-0 ${
              error
                ? 'border-error/30 bg-error/10 text-error'
                : isDone
                  ? 'border-secondary/30 bg-secondary/10 text-secondary'
                  : 'border-tertiary/30 bg-tertiary/10 text-tertiary'
            }`}
          >
            {error ? (
              <MdError className="text-xs" />
            ) : isDone ? (
              <MdCheckCircle className="text-xs" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
            )}
            {error ? 'Failed' : isDone ? 'Done' : 'Active'}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="p-4 space-y-2 border-b border-outline-variant/20">
          <div className="flex justify-between text-xs font-label">
            <span className="text-on-surface-variant">Progress</span>
            <span
              className={`font-bold tabular-nums ${
                error ? 'text-error' : isDone ? 'text-secondary' : 'text-tertiary'
              }`}
            >
              {pct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-surface-container-low border border-outline-variant/20 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                error
                  ? 'bg-error'
                  : isDone
                    ? 'bg-linear-to-r from-secondary to-tertiary'
                    : 'bg-linear-to-r from-tertiary to-primary'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Live Steps */}
        <div className="p-4 bg-surface-container-low/60 font-label text-xs space-y-1.5 min-h-[96px]">
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 mb-2">
            Activity Log
          </p>
          {logLines.length === 0 && !error ? (
            <p className="text-on-surface-variant/70">Connecting to backend…</p>
          ) : (
            logLines.map((line, i) => {
              const isLatest = i === logLines.length - 1;
              return (
                <div key={`${i}-${line}`} className="flex items-center gap-2">
                  <span
                    className={
                      isLatest ? 'text-secondary' : 'text-on-surface-variant/40'
                    }
                  >
                    ›
                  </span>
                  <span
                    className={
                      isLatest ? 'text-on-surface' : 'text-on-surface-variant/60'
                    }
                  >
                    {line}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {error && (
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={prevStep}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-outline-variant/35 bg-surface-container text-on-surface-variant hover:text-on-surface font-label font-semibold text-xs uppercase tracking-wider transition-colors"
          >
            <MdArrowBack className="text-base" />
            Change File
          </button>

          <div className="flex items-center gap-2">
            {errorType === 'network' && onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-primary/35 text-primary hover:bg-primary/10 font-label font-semibold text-xs uppercase tracking-wider transition-colors"
              >
                <MdSettings className="text-base" />
                Settings
              </button>
            )}
            <button
              type="button"
              onClick={() => setAttempt((a) => a + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-linear-to-r from-secondary to-tertiary text-on-secondary-fixed font-label font-bold text-xs uppercase tracking-wider transition-all"
            >
              <MdRefresh className="text-base" />
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
