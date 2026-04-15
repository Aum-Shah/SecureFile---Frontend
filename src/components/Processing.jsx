import { useEffect, useState } from 'react';
import { MdMemory } from 'react-icons/md';

// ─── Stream reader — reads NDJSON lines from the backend ─────────────────────
async function* readNDJSON(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // keep incomplete last line
    for (const line of lines) {
      if (line.trim()) yield JSON.parse(line);
    }
  }
  // flush any remaining buffer
  if (buffer.trim()) yield JSON.parse(buffer);
}

export default function Processing({
  file, algorithm, mode, securityKey, caesarShift,
  apiUrl, setProcessedBlob, setProcessedFilename, nextStep,
}) {
  const [progress, setProgress] = useState(0);
  const [logLines, setLogLines] = useState([]);
  const [error, setError] = useState(null);
  const [errorType, setErrorType] = useState(null); // 'network' | 'api'
  const isDone = progress >= 100 && !error;

  useEffect(() => {
    let cancelled = false;

    const runProcess = async () => {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('algorithm', algorithm);
        formData.append('mode', mode);
        formData.append('key', algorithm === 'Caesar' ? String(caesarShift) : securityKey);

        const res = await fetch(`${apiUrl}/api/process`, {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          throw new Error(`Server error ${res.status}: ${res.statusText}`);
        }

        // Read the NDJSON stream — each line is a real backend event
        for await (const event of readNDJSON(res)) {
          if (cancelled) return;

          if (event.type === 'progress') {
            setProgress(event.pct);
            setLogLines((prev) =>
              prev[prev.length - 1] === event.step ? prev : [...prev, event.step]
            );
          } else if (event.type === 'done') {
            // Decode base64 result sent by backend
            const binary = atob(event.data);
            const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
            const blob = new Blob([bytes], { type: 'application/octet-stream' });

            setProcessedBlob(blob);
            setProcessedFilename(event.filename); // backend-decided filename
            setProgress(100);
            setLogLines((prev) => [...prev, '✓ Operation complete']);
            setTimeout(() => { if (!cancelled) nextStep(); }, 700);
            return;
          } else if (event.type === 'error') {
            // API-returned error (wrong key, algo mismatch, etc.)
            // Set state directly — do NOT throw so outer catch stays for network failures only
            if (!cancelled) { setError(event.message); setErrorType('api'); }
            return;
          }
        }
      } catch (err) {
        // Only genuine connection / parse failures reach here
        if (!cancelled) { setError(err.message); setErrorType('network'); }
      }
    };

    runProcess();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="flex flex-col items-start gap-6 animate-in slide-in-from-right duration-500 w-full">
      {/* Header */}
      <div className="z-10 mt-4">
        <span className={`inline-block px-3 py-1 bg-surface-container-high rounded-lg text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-4 border transition-all duration-500 ${error ? 'text-error border-error/20' : isDone ? 'text-secondary border-secondary/20' : 'text-tertiary border-tertiary/20'
          }`}>
          {error ? 'Error' : isDone ? 'Complete' : 'Processing…'}
        </span>
        <h2 className="text-4xl font-headline font-bold text-on-surface leading-[1.1] tracking-tighter mb-4">
          {error ? 'Pipeline' : isDone ? 'Cipher' : 'Running'} <br />
          <span className={`text-transparent bg-clip-text bg-linear-to-r transition-all duration-500 ${error ? 'from-error to-error-dim' : isDone ? 'from-secondary to-tertiary' : 'from-tertiary to-primary'
            }`}>
            {error ? 'Failed' : isDone ? 'Complete' : 'Pipeline'}
          </span>
        </h2>
        <p className="text-on-surface-variant font-body text-sm max-w-[280px] leading-relaxed">
          {error
            ? errorType === 'network'
              ? `Could not reach ${apiUrl}. Verify the backend is running or update the URL in Settings.`
              : error
            : file ? `Processing: ${file.name}` : 'Processing your asset. Do not close this window.'}
        </p>
        {error && (
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-5 py-2.5 rounded-xl border border-error/30 text-error text-xs font-label font-bold uppercase tracking-wider hover:bg-error/10 active:scale-95 transition-all"
          >
            ← Go Back &amp; Retry
          </button>
        )}
      </div>

      {/* Progress card */}
      <div className="w-full space-y-4">
        <div className="w-full glass-card rounded-2xl border border-outline-variant/20 overflow-hidden relative">
          <div className={`absolute top-0 right-0 w-2 h-full transition-all duration-500 ${error ? 'bg-error shadow-[0_0_10px_#ff6e84]'
            : isDone ? 'bg-secondary shadow-[0_0_10px_#53ddfc]'
              : 'bg-tertiary/70 animate-pulse'
            }`} />

          {/* Status bar */}
          <div className="flex items-center justify-between p-5 border-b border-outline-variant/10">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isDone ? 'bg-secondary/20' : error ? 'bg-error/20' : 'bg-tertiary/20'}`}>
                <MdMemory className={`text-xl ${isDone ? 'text-secondary text-glow' : error ? 'text-error' : 'text-tertiary'}`} />
              </div>
              <div>
                <p className="text-sm font-headline font-bold text-on-surface">{file?.name ?? 'Asset'}</p>
                <p className="text-[10px] font-label text-on-surface-variant uppercase tracking-wider">
                  {algorithm} · {mode}
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-label font-bold ${isDone ? 'border-secondary/20 text-secondary bg-secondary/10'
              : error ? 'border-error/20 text-error bg-error/10'
                : 'border-tertiary/20 text-tertiary bg-tertiary/10'
              }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isDone ? 'bg-secondary' : error ? 'bg-error' : 'bg-tertiary animate-ping'
                }`} />
              {isDone ? 'DONE' : error ? 'FAILED' : 'ACTIVE'}
            </div>
          </div>

          {/* Animated bars */}
          <div className="p-5">
            <div className="flex items-end justify-between h-24 gap-1.5 mb-5">
              {Array.from({ length: 18 }).map((_, i) => {
                const activated = progress > (i / 18) * 100;
                const isHighlight = i % 3 === 0 && activated;
                const barH = activated ? Math.max(20, Math.round(Math.sin(i * 0.8) * 50 + 60)) : 8;
                return (
                  <div
                    key={i}
                    className={`w-full rounded-t-sm transition-all duration-300 ${activated
                      ? isHighlight ? 'bg-secondary shadow-[0_0_10px_rgba(83,221,252,0.6)]' : 'bg-tertiary/70'
                      : 'bg-surface-variant/50'
                      }`}
                    style={{ height: `${barH}%` }}
                  />
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="mb-3">
              <div className="flex justify-between text-[10px] font-label text-on-surface-variant mb-2">
                <span>PROGRESS</span>
                <span className={`font-bold ${isDone ? 'text-secondary' : error ? 'text-error' : 'text-tertiary'}`}>
                  {Math.min(100, Math.round(progress))}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isDone ? 'bg-linear-to-r from-secondary to-tertiary'
                    : error ? 'bg-error'
                      : 'bg-linear-to-r from-tertiary to-primary'
                    }`}
                  style={{ width: `${Math.min(100, progress)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Activity log — real steps from backend */}
          <div className="mx-5 mb-5 bg-surface-container-lowest rounded-xl p-3 border border-outline-variant/10 font-label text-[10px] space-y-1.5 min-h-[72px]">
            <p className="text-on-surface-variant/50 uppercase tracking-widest mb-2 text-[9px]">— Cipher Log</p>
            {logLines.map((line, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className={i === logLines.length - 1 ? 'text-secondary' : 'text-on-surface-variant/40'}>›</span>
                <span className={i === logLines.length - 1 ? 'text-on-surface' : 'text-on-surface-variant/40'}>{line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
