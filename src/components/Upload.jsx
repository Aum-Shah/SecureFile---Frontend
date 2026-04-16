import { useState, useRef, useEffect } from 'react';
import {
  MdFileUpload, MdVerifiedUser, MdArrowForward,
  MdInsertDriveFile, MdClose, MdWarning,
  MdPictureAsPdf, MdImage, MdVideoFile, MdAudioFile,
  MdFolderZip, MdCode, MdDescription, MdTableChart,
} from 'react-icons/md';
import { useApiConfig } from '../hooks/useApiConfig';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileIcon(file) {
  const mime = file.type || '';
  const ext = file.name.split('.').pop().toLowerCase();
  if (mime === 'application/pdf' || ext === 'pdf') return MdPictureAsPdf;
  if (mime.startsWith('image/')) return MdImage;
  if (mime.startsWith('video/')) return MdVideoFile;
  if (mime.startsWith('audio/')) return MdAudioFile;
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) return MdFolderZip;
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'cs', 'html', 'css', 'json', 'xml', 'yaml', 'yml'].includes(ext)) return MdCode;
  if (['txt', 'md', 'log', 'csv'].includes(ext)) return MdDescription;
  if (['xls', 'xlsx', 'ods'].includes(ext)) return MdTableChart;
  return MdInsertDriveFile;
}

// Calls the backend /inspect endpoint to check if the file is SecureFile-encrypted.
// Returns null if the API is unreachable (we don't block the user in that case).
async function inspectFile(apiUrl, file) {
  try {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${apiUrl}/api/inspect`, { method: 'POST', body: form });
    if (!res.ok) return null;
    return await res.json(); // { encrypted: bool, algorithm: 'AES'|'Caesar'|null }
  } catch {
    return null; // backend unreachable — skip check silently
  }
}

export default function Upload({ setFile, mode, nextStep, prevStep }) {
  const { apiUrl } = useApiConfig();
  const [isDragging, setIsDragging] = useState(false);
  const [staged, setStaged] = useState(null);
  const [inspecting, setInspecting] = useState(false);
  const [warning, setWarning] = useState(null); // string or null
  const fileInputRef = useRef(null);
  const FileIcon = staged ? getFileIcon(staged) : MdInsertDriveFile;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setIsDragging(true);
    else if (e.type === 'dragleave') setIsDragging(false);
  };

  const stageFile = async (f) => {
    setIsDragging(false);
    setWarning(null);
    setStaged(f);
    setInspecting(true);

    const result = await inspectFile(apiUrl, f);
    setInspecting(false);

    if (result === null) return; // backend unreachable — skip check silently

    const { encrypted, algorithm: storedAlgo } = result;

    if (mode === 'encrypt' && encrypted) {
      setWarning(
        `This file is already encrypted by SecureFile (${storedAlgo}). ` +
        `Re-encrypting will corrupt it. Switch to Decrypt mode or choose a different file.`
      );
    } else if (mode === 'decrypt' && !encrypted) {
      setWarning(
        `This file is not encrypted by SecureFile. ` +
        `Decrypting it will produce garbage output. Switch to Encrypt mode or choose a .enc file.`
      );
    } else if (mode === 'decrypt' && encrypted && storedAlgo && storedAlgo !== algorithm) {
      setWarning(
        `Algorithm mismatch: file was encrypted with ${storedAlgo} but you selected ${algorithm}. ` +
        `Go back and change the algorithm to ${storedAlgo}.`
      );
    }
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

  const confirmAndProceed = () => {
    setFile(staged);
    nextStep();
  };

  // #7 — Enter key confirms the staged file
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Enter' && staged && !inspecting) confirmAndProceed();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staged, inspecting]);

  return (
    <div className="flex flex-col items-start gap-6 animate-in slide-in-from-right duration-500 w-full">
      {/* Header */}
      <div className="z-10 mt-4">
        <span className="inline-block px-3 py-1 bg-surface-container-high rounded-lg text-secondary text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-4 border border-secondary/20">
          Step 03
        </span>
        <h2 className="text-4xl font-headline font-bold text-on-surface leading-[1.1] tracking-tighter mb-4">
          Upload <br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-tertiary">Your File</span>
        </h2>
        <p className="text-on-surface-variant font-body text-sm max-w-[280px] leading-relaxed">
          Drop any file type below. Your files will be processed instantly.
        </p>
      </div>

      <div className="w-full space-y-4">

        {/* Staged file confirmation card */}
        {staged ? (
          <div className={`w-full glass-card p-5 rounded-2xl border shadow-[0_0_15px_rgba(83,221,252,0.15)] relative overflow-hidden animate-in fade-in duration-300 ${warning ? 'border-error/40' : 'border-secondary/30'
            }`}>
            <div className={`absolute top-0 right-0 w-2 h-full ${warning ? 'bg-error shadow-[0_0_10px_#ff6e84]' : 'bg-secondary shadow-[0_0_10px_#53ddfc]'
              }`} />

            <div className="flex items-center gap-4 mb-4">
              <div className={`p-3 rounded-xl border shrink-0 ${warning ? 'bg-error/15 border-error/20' : 'bg-secondary/15 border-secondary/20'
                }`}>
                <FileIcon className={`text-2xl ${warning ? 'text-error' : 'text-secondary'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-[10px] font-label font-bold uppercase tracking-widest mb-0.5 ${inspecting ? 'text-tertiary' : warning ? 'text-error' : 'text-secondary'
                  }`}>
                  {inspecting ? 'Inspecting…' : warning ? 'Warning' : 'File Ready'}
                </p>
                <h3 className="text-sm font-headline font-bold text-on-surface truncate">{staged.name}</h3>
                <p className="text-[11px] text-on-surface-variant font-label">
                  {formatBytes(staged.size)} · {staged.type || 'Unknown type'}
                </p>
              </div>
              <button
                onClick={() => { setStaged(null); setWarning(null); fileInputRef.current.value = ''; }}
                className="shrink-0 p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 transition-all"
              >
                <MdClose className="text-lg" />
              </button>
            </div>

            {/* Mismatch warning */}
            {warning && (
              <div className="flex items-start gap-2 p-3 bg-error/10 border border-error/20 rounded-xl animate-in fade-in duration-200">
                <MdWarning className="text-error text-base shrink-0 mt-0.5" />
                <p className="text-[10px] text-error font-label leading-relaxed">{warning}</p>
              </div>
            )}
          </div>
        ) : (
          /* Dropzone */
          <div
            className={`w-full relative glass-card p-8 rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden ${isDragging
              ? 'border-secondary shadow-[0_0_15px_rgba(83,221,252,0.4)] bg-surface-container-high scale-[1.02]'
              : 'border-outline-variant/30 hover:border-secondary/50 hover:bg-surface-container-high'
              }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <div className="absolute top-0 right-0 p-4">
              <MdVerifiedUser className="text-secondary text-2xl drop-shadow-[0_0_8px_rgba(83,221,252,0.8)]" />
            </div>

            <div className="flex flex-col items-center justify-center py-6">
              <div className={`p-5 rounded-full bg-surface-container border border-outline-variant/10 mb-6 transition-transform duration-500 ${isDragging ? 'scale-110 -translate-y-2 shadow-[0_0_20px_rgba(105,156,255,0.3)]' : ''}`}>
                <MdFileUpload className={`text-4xl ${isDragging ? 'text-secondary text-glow' : 'text-tertiary'}`} />
              </div>
              <h3 className="text-xl font-headline font-bold text-on-surface mb-2 tracking-tight">
                {isDragging ? 'Release to Stage' : 'Drag & Drop File'}
              </h3>
              <p className="text-[12px] font-label text-on-surface-variant text-center uppercase tracking-widest max-w-[200px]">
                Or click to open file selector
              </p>
            </div>

            <div className="mt-4 h-px w-full bg-outline-variant/20 rounded-full overflow-hidden">
              <div className="h-full bg-linear-to-r from-transparent via-secondary to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]"></div>
            </div>
          </div>
        )}

        <input ref={fileInputRef} type="file" className="hidden" onChange={handleChange} />

        {/* Action row */}
        <div className="flex gap-4 w-full pt-2">
          <button
            onClick={prevStep}
            className="flex-1 py-4 rounded-xl glass-card border border-outline-variant/30 text-on-surface font-label font-medium active:scale-95 transition-all text-sm uppercase tracking-wider"
          >
            Back
          </button>
          {staged ? (
            <button
              onClick={confirmAndProceed}
              disabled={inspecting}
              className={`flex-2 py-4 rounded-xl font-label font-bold tracking-tight shadow-xl transition-all flex justify-center items-center gap-2 uppercase ${inspecting
                ? 'bg-surface-container-high text-on-surface-variant border border-outline-variant/20 cursor-not-allowed'
                : warning
                  ? 'bg-linear-to-br from-error to-error-dim text-on-error shadow-error/20 hover:shadow-error/40 active:scale-95'
                  : 'bg-linear-to-br from-secondary to-tertiary text-on-secondary-fixed shadow-secondary/20 hover:shadow-secondary/40 active:scale-95'
                }`}
            >
              {inspecting ? 'Inspecting…' : warning ? 'Proceed Anyway ⚠' : 'Confirm & Process'}
              {!inspecting && <MdArrowForward />}
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current.click()}
              className="flex-2 py-4 rounded-xl bg-surface-container-high border border-outline-variant/20 text-on-surface-variant font-label font-bold tracking-tight transition-all flex justify-center items-center gap-2 uppercase text-sm"
            >
              Select File <MdArrowForward />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
