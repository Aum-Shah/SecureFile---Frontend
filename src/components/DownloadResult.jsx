import {
  MdDownload,
  MdRefresh,
  MdCheckCircle,
  MdArrowUpward,
  MdArrowDownward,
  MdHome,
} from 'react-icons/md';

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DownloadResult({
  file,
  algorithm,
  mode,
  processedBlob,
  processedFilename,
  onProcessAnother,
  onGoHome,
}) {
  const isEncrypt = mode === 'encrypt';
  const targetName =
    processedFilename ??
    (isEncrypt
      ? `${file?.name ?? 'output'}.enc`
      : `decrypted_${file?.name ?? 'output'}`);

  const handleDownload = () => {
    if (!processedBlob) return;
    const url = URL.createObjectURL(processedBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = targetName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const originalSize = file?.size ?? null;
  const outputSize = processedBlob?.size ?? null;
  const sizeDelta =
    originalSize !== null && outputSize !== null ? outputSize - originalSize : null;
  const sizeIncreased = sizeDelta !== null && sizeDelta > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="text-[11px] font-label font-bold uppercase tracking-widest text-secondary">
          Complete
        </span>
        <h1 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
          File {isEncrypt ? 'Encrypted' : 'Decrypted'}
        </h1>
        <p className="text-sm text-on-surface-variant font-body">
          Operation completed successfully. Your file is ready to download.
        </p>
      </div>

      {/* Result Card */}
      <div className="rounded-xl border border-secondary/30 bg-surface-container p-5 space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-secondary/15 border border-secondary/25 text-secondary shrink-0">
            <MdCheckCircle className="text-2xl" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-label font-bold uppercase tracking-wider text-secondary">
              Ready for Download
            </p>
            <h2
              className="text-base font-headline font-bold text-on-surface truncate"
              title={targetName}
            >
              {targetName}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-label">
          <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/20">
            <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">
              Operation
            </p>
            <p className={`font-bold ${isEncrypt ? 'text-secondary' : 'text-error'}`}>
              {isEncrypt ? 'Encrypted' : 'Decrypted'}
            </p>
          </div>

          <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/20">
            <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">
              Algorithm
            </p>
            <p className="text-tertiary font-bold">
              {algorithm === 'AES' ? 'AES-256' : 'Caesar Cipher'}
            </p>
          </div>

          <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/20">
            <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">
              Input Size
            </p>
            <p className="text-on-surface font-bold tabular-nums">
              {formatBytes(originalSize)}
            </p>
          </div>

          <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/20">
            <p className="text-[10px] uppercase tracking-wider text-on-surface-variant mb-1">
              Output Size
            </p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-on-surface font-bold tabular-nums">
                {formatBytes(outputSize)}
              </span>
              {sizeDelta !== null && sizeDelta !== 0 && (
                <span
                  className={`inline-flex items-center text-[10px] font-semibold ${
                    sizeIncreased ? 'text-on-surface-variant' : 'text-secondary'
                  }`}
                >
                  {sizeIncreased ? (
                    <MdArrowUpward className="text-xs" />
                  ) : (
                    <MdArrowDownward className="text-xs" />
                  )}
                  {formatBytes(Math.abs(sizeDelta))}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onProcessAnother}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-outline-variant/35 bg-surface-container text-on-surface-variant hover:text-on-surface font-label font-semibold text-xs uppercase tracking-wider transition-colors"
          >
            <MdRefresh className="text-base" />
            New File
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-outline-variant/35 bg-surface-container text-on-surface-variant hover:text-on-surface font-label font-semibold text-xs uppercase tracking-wider transition-colors"
          >
            <MdHome className="text-base" />
            Home
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!processedBlob}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-primary to-tertiary text-on-primary font-label font-bold text-sm uppercase tracking-wider shadow-[0_6px_20px_rgba(147,170,255,0.22)] hover:shadow-[0_6px_24px_rgba(147,170,255,0.34)] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] transition-all"
        >
          <MdDownload className="text-lg" />
          Download File
        </button>
      </div>
    </div>
  );
}
