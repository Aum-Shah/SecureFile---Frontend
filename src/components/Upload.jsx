import { useState, useRef, useEffect, useCallback } from 'react';
import {
  MdFileUpload,
  MdArrowForward,
  MdArrowBack,
  MdInsertDriveFile,
  MdClose,
  MdWarning,
  MdPictureAsPdf,
  MdImage,
  MdVideoFile,
  MdAudioFile,
  MdFolderZip,
  MdCode,
  MdDescription,
  MdTableChart,
  MdCheckCircle,
} from 'react-icons/md';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function FileTypeIcon({ file, className }) {
  const mime = file?.type || '';
  const ext = file?.name?.split('.').pop().toLowerCase() || '';

  if (mime === 'application/pdf' || ext === 'pdf') return <MdPictureAsPdf className={className} />;
  if (mime.startsWith('image/')) return <MdImage className={className} />;
  if (mime.startsWith('video/')) return <MdVideoFile className={className} />;
  if (mime.startsWith('audio/')) return <MdAudioFile className={className} />;
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) return <MdFolderZip className={className} />;
  if (
    ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'cs', 'html', 'css', 'json', 'xml', 'yaml', 'yml'].includes(
      ext
    )
  ) {
    return <MdCode className={className} />;
  }
  if (['txt', 'md', 'log', 'csv'].includes(ext)) return <MdDescription className={className} />;
  if (['xls', 'xlsx', 'ods'].includes(ext)) return <MdTableChart className={className} />;
  return <MdInsertDriveFile className={className} />;
}

async function inspectFile(apiUrl, file, signal) {
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${apiUrl}/api/inspect`, {
      method: 'POST',
      body: form,
      signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function getInspectionWarning(result, mode, algorithm) {
  if (!result) return null;
  const { encrypted, algorithm: storedAlgo } = result;

  if (mode === 'encrypt' && encrypted) {
    return `This file is already encrypted by SecureFile (${storedAlgo}). Re-encrypting it may corrupt the file. Switch to Decrypt or choose another file.`;
  }
  if (mode === 'decrypt' && !encrypted) {
    return 'This file does not appear to be encrypted by SecureFile. Decrypting it may produce unreadable output.';
  }
  if (mode === 'decrypt' && encrypted && storedAlgo && storedAlgo !== algorithm) {
    return `Algorithm mismatch: file was encrypted with ${storedAlgo}, but you selected ${algorithm}. Go back to Step 1 to switch algorithms.`;
  }
  return null;
}

export default function Upload({
  algorithm,
  apiUrl,
  file,
  setFile,
  mode,
  nextStep,
  prevStep,
  disableKeyboard = false,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [staged, setStaged] = useState(() => file || null);
  const [inspection, setInspection] = useState({
    target: null,
    url: null,
    result: null,
  });
  const fileInputRef = useRef(null);

  const inspecting =
    Boolean(staged) &&
    (inspection.target !== staged || inspection.url !== apiUrl);

  const warning = inspecting
    ? null
    : getInspectionWarning(inspection.result, mode, algorithm);

  useEffect(() => {
    if (!staged) return;
    const controller = new AbortController();
    inspectFile(apiUrl, staged, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setInspection({ target: staged, url: apiUrl, result });
    });
    return () => controller.abort();
  }, [apiUrl, staged]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setIsDragging(true);
    else if (e.type === 'dragleave') setIsDragging(false);
  };

  const stageFile = (f) => {
    setIsDragging(false);
    setStaged(f);
    setFile(f);
  };

  const clearStaged = () => {
    setStaged(null);
    setFile(null);
    setInspection({ target: null, url: null, result: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files?.[0]) stageFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files?.[0]) stageFile(e.target.files[0]);
  };

  const confirmAndProceed = useCallback(() => {
    if (!staged || inspecting) return;
    setFile(staged);
    nextStep();
  }, [staged, inspecting, setFile, nextStep]);

  useEffect(() => {
    if (disableKeyboard) return;
    const onKey = (e) => {
      if (
        e.key === 'Enter' &&
        staged &&
        !inspecting &&
        !e.target.closest('button, input, a')
      ) {
        confirmAndProceed();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [disableKeyboard, staged, inspecting, confirmAndProceed]);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="text-[11px] font-label font-bold uppercase tracking-widest text-secondary">
          Step 03
        </span>
        <h1 className="text-2xl font-headline font-bold tracking-tight text-on-surface">
          Upload Your File
        </h1>
        <p className="text-sm text-on-surface-variant font-body">
          Select any file to {mode}. SecureFile checks file headers before
          processing.
        </p>
      </div>

      {staged ? (
        <div
          className={`rounded-xl border p-5 space-y-3.5 transition-colors ${
            warning
              ? 'border-error/40 bg-error/5'
              : 'border-secondary/35 bg-surface-container'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`p-3 rounded-xl border shrink-0 ${
                warning
                  ? 'bg-error/15 border-error/25 text-error'
                  : 'bg-secondary/15 border-secondary/25 text-secondary'
              }`}
            >
              <FileTypeIcon file={staged} className="text-2xl" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-label font-bold uppercase tracking-wider mb-0.5">
                {inspecting ? (
                  <span className="text-tertiary">Inspecting file…</span>
                ) : warning ? (
                  <span className="text-error flex items-center gap-1">
                    <MdWarning className="text-xs" /> Warning
                  </span>
                ) : (
                  <span className="text-secondary flex items-center gap-1">
                    <MdCheckCircle className="text-xs" /> File Ready
                  </span>
                )}
              </div>

              <h2
                className="text-sm font-headline font-bold text-on-surface truncate"
                title={staged.name}
              >
                {staged.name}
              </h2>
              <p className="text-xs font-label text-on-surface-variant mt-0.5">
                {formatBytes(staged.size)} · {staged.type || 'Unknown type'}
              </p>
            </div>

            <button
              type="button"
              onClick={clearStaged}
              aria-label="Remove file"
              className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors"
            >
              <MdClose className="text-lg" />
            </button>
          </div>

          {warning && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-error/10 border border-error/25 text-xs text-error leading-relaxed">
              <MdWarning className="text-base shrink-0 mt-0.5" />
              <p>{warning}</p>
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`rounded-xl border border-dashed p-10 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-secondary bg-surface-container-high shadow-[0_0_24px_rgba(83,221,252,0.18)]'
              : 'border-outline-variant/50 bg-surface-container/60 hover:border-secondary/60 hover:bg-surface-container'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-surface-container-high border border-outline-variant/30 flex items-center justify-center mx-auto mb-4 text-secondary">
            <MdFileUpload className="text-2xl" />
          </div>
          <p className="text-base font-headline font-bold text-on-surface mb-1">
            {isDragging ? 'Release to Stage File' : 'Drag & Drop Your File'}
          </p>
          <p className="text-xs font-label text-on-surface-variant">
            or click to browse from your device
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
      />

      <div className="pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={prevStep}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-outline-variant/35 bg-surface-container text-on-surface-variant hover:text-on-surface hover:border-outline-variant/60 font-label font-semibold text-xs uppercase tracking-wider transition-colors"
        >
          <MdArrowBack className="text-base" />
          Back
        </button>

        {staged ? (
          <button
            type="button"
            onClick={confirmAndProceed}
            disabled={inspecting}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-label font-bold text-sm uppercase tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              warning
                ? 'bg-linear-to-r from-error to-error-dim text-on-error shadow-[0_6px_20px_rgba(255,110,132,0.2)]'
                : 'bg-linear-to-r from-secondary to-tertiary text-on-secondary-fixed shadow-[0_6px_20px_rgba(83,221,252,0.2)] hover:shadow-[0_6px_24px_rgba(83,221,252,0.32)] active:scale-[0.99]'
            }`}
          >
            {inspecting
              ? 'Inspecting…'
              : warning
                ? 'Proceed Anyway'
                : mode === 'encrypt'
                  ? 'Encrypt File'
                  : 'Decrypt File'}
            {!inspecting && <MdArrowForward className="text-base" />}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-surface-container-high border border-outline-variant/40 hover:border-secondary/50 text-on-surface font-label font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Select File
            <MdArrowForward className="text-base" />
          </button>
        )}
      </div>
    </div>
  );
}
