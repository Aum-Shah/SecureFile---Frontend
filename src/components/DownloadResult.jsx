import { MdDownload, MdRefresh, MdCheckCircle, MdArrowUpward, MdArrowDownward } from 'react-icons/md';

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DownloadResult({ file, algorithm, mode, processedBlob, processedFilename, resetFlow }) {

  const handleDownload = () => {
    const blob = processedBlob
      ? processedBlob
      : new Blob(['[Mock] content placeholder'], { type: 'application/octet-stream' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = processedFilename ?? (mode === 'encrypt' ? `${file?.name}.enc` : `decrypted_${file?.name}`);
    link.click();
    URL.revokeObjectURL(url);
  };

  const isEncrypt = mode === 'encrypt';

  // Size comparison
  const originalSize = file?.size ?? null;
  const outputSize = processedBlob?.size ?? null;
  const sizeDelta = (originalSize && outputSize) ? outputSize - originalSize : null;
  const sizeIncreased = sizeDelta > 0;

  return (
    <div className="flex flex-col items-start gap-6 animate-in slide-in-from-right duration-500 w-full">
      {/* Header */}
      <div className="z-10 mt-4">
        <span className="inline-block px-3 py-1 bg-surface-container-high rounded-lg text-secondary text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-4 border border-secondary/20">
          Complete
        </span>
        <h2 className="text-4xl font-headline font-bold text-on-surface leading-[1.1] tracking-tighter mb-4">
          File <br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-tertiary">
            {isEncrypt ? 'Encrypted' : 'Decrypted'}
          </span>
        </h2>
        <p className="text-on-surface-variant font-body text-sm max-w-[280px] leading-relaxed">
          Operation completed successfully. Your processed file is ready to download.
        </p>
      </div>

      {/* Result card */}
      <div className="w-full space-y-4">
        <div className="w-full glass-card p-6 rounded-2xl border border-secondary/30 shadow-[0_0_20px_rgba(83,221,252,0.1)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-2 h-full bg-secondary shadow-[0_0_10px_#53ddfc]" />

          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-secondary/20 border border-secondary/20 shadow-[0_0_12px_rgba(83,221,252,0.2)]">
              <MdCheckCircle className="text-secondary text-2xl text-glow" />
            </div>
            <div>
              <p className="text-[10px] font-label font-bold text-secondary uppercase tracking-widest mb-0.5">
                Operation Successful
              </p>
              <h3 className="text-base font-headline font-bold text-on-surface tracking-tight truncate max-w-[200px]">
                {file?.name ?? 'Unknown file'}
              </h3>
            </div>
          </div>

          <div className="h-px w-full bg-outline-variant/20 mb-4" />

          {/* Info tiles */}
          <div className="grid grid-cols-2 gap-3 text-[11px] font-label">
            <div className="bg-surface-container rounded-lg p-3">
              <p className="text-on-surface-variant uppercase tracking-widest mb-1">Operation</p>
              <p className={`font-bold ${isEncrypt ? 'text-secondary' : 'text-error'}`}>
                {isEncrypt ? 'Encrypted' : 'Decrypted'}
              </p>
            </div>
            <div className="bg-surface-container rounded-lg p-3">
              <p className="text-on-surface-variant uppercase tracking-widest mb-1">Algorithm</p>
              <p className="text-tertiary font-bold">{algorithm}</p>
            </div>

            {/* #4 — Size comparison tile */}
            <div className="bg-surface-container rounded-lg p-3">
              <p className="text-on-surface-variant uppercase tracking-widest mb-1">Input Size</p>
              <p className="text-on-surface font-bold">{formatBytes(originalSize)}</p>
            </div>
            <div className="bg-surface-container rounded-lg p-3">
              <p className="text-on-surface-variant uppercase tracking-widest mb-1">Output Size</p>
              <div className="flex items-center gap-1">
                <p className="text-on-surface font-bold">{formatBytes(outputSize)}</p>
                {sizeDelta !== null && (
                  <span className={`flex items-center text-[9px] font-bold ml-1 ${sizeIncreased ? 'text-error/70' : 'text-secondary/70'}`}>
                    {sizeIncreased
                      ? <MdArrowUpward className="text-[10px]" />
                      : <MdArrowDownward className="text-[10px]" />}
                    {formatBytes(Math.abs(sizeDelta))}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action row */}
        <div className="flex gap-4 w-full pt-2">
          <button
            onClick={resetFlow}
            className="flex-1 py-4 rounded-xl glass-card border border-outline-variant/30 text-on-surface font-label font-medium active:scale-95 transition-all text-sm uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <MdRefresh className="text-on-surface-variant" /> Reset
          </button>
          <button
            onClick={handleDownload}
            className="flex-2 py-4 rounded-xl bg-linear-to-br from-primary to-tertiary text-on-primary font-label font-bold tracking-tight shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all flex justify-center items-center gap-2 uppercase"
          >
            <MdDownload /> Download File
          </button>
        </div>
      </div>
    </div>
  );
}
