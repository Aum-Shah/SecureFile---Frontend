import { MdDownload, MdRefresh, MdCheckCircle } from 'react-icons/md';

export default function DownloadResult({ file, algorithm, mode, processedBlob, processedFilename, resetFlow }) {

  const handleDownload = () => {
    const blob = processedBlob
      ? processedBlob
      : new Blob(['[Mock] content placeholder'], { type: 'application/octet-stream' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    // Use backend-decided filename; fall back only if not set
    link.download = processedFilename ?? (mode === 'encrypt' ? `${file?.name}.enc` : `decrypted_${file?.name}`);
    link.click();
    URL.revokeObjectURL(url);
  };

  const isEncrypt = mode === 'encrypt';

  return (
    <div className="flex flex-col items-start gap-6 animate-in slide-in-from-right duration-500 w-full">
      {/* Header */}
      <div className="z-10 mt-4">
        <span className="inline-block px-3 py-1 bg-surface-container-high rounded-lg text-secondary text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-4 border border-secondary/20">
          Complete
        </span>
        <h2 className="text-4xl font-headline font-bold text-on-surface leading-[1.1] tracking-tighter mb-4">
          Asset <br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-tertiary">
            {isEncrypt ? 'Encrypted' : 'Decrypted'}
          </span>
        </h2>
        <p className="text-on-surface-variant font-body text-sm max-w-[280px] leading-relaxed">
          Operation completed successfully. Your processed file is ready to retrieve.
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

          {/* 4 info tiles — now reflects actual algorithm & mode */}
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
            <div className="bg-surface-container rounded-lg p-3">
              <p className="text-on-surface-variant uppercase tracking-widest mb-1">Retention</p>
              <p className="text-primary font-bold">Zero</p>
            </div>
            <div className="bg-surface-container rounded-lg p-3">
              <p className="text-on-surface-variant uppercase tracking-widest mb-1">Source</p>
              <p className="text-on-surface-variant/70 font-bold truncate">{file?.name ?? '—'}</p>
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
            <MdDownload /> Retrieve File
          </button>
        </div>
      </div>
    </div>
  );
}
