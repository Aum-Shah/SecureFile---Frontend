import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdLock,
  MdSettings,
  MdCheck,
  MdRestartAlt,
  MdArrowBack,
} from 'react-icons/md';
import Upload from './components/Upload';
import AlgorithmSelect from './components/AlgorithmSelect';
import KeyInput from './components/KeyInput';
import Processing from './components/Processing';
import DownloadResult from './components/DownloadResult';
import SettingsModal from './components/SettingsModal';
import { useApiConfig } from './hooks/useApiConfig';

const STEPS = [
  { id: 'algorithm', num: 1, label: 'Algorithm' },
  { id: 'key', num: 2, label: 'Key & Mode' },
  { id: 'upload', num: 3, label: 'File' },
  { id: 'processing', num: 4, label: 'Process' },
  { id: 'download', num: 5, label: 'Download' },
];

export default function App() {
  const navigate = useNavigate();

  const [step, setStep] = useState('algorithm');
  const [file, setFile] = useState(null);
  const [algorithm, setAlgorithm] = useState('AES');
  const [mode, setMode] = useState('encrypt');
  const [securityKey, setSecurityKey] = useState('');
  const [caesarShift, setCaesarShift] = useState(3);
  const [processedBlob, setProcessedBlob] = useState(null);
  const [processedFilename, setProcessedFilename] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { apiUrl, setApiUrl, DEFAULT_URL } = useApiConfig();

  const currentStepIdx = STEPS.findIndex((s) => s.id === step);

  const resetDashboard = useCallback(() => {
    setStep('algorithm');
    setFile(null);
    setAlgorithm('AES');
    setMode('encrypt');
    setSecurityKey('');
    setCaesarShift(3);
    setProcessedBlob(null);
    setProcessedFilename(null);
  }, []);

  const goHome = useCallback(() => {
    resetDashboard();
    navigate('/');
  }, [navigate, resetDashboard]);

  const goToStep = useCallback((target) => {
    setStep(target);
  }, []);

  const jumpToStep = (targetId, idx) => {
    if (step === 'processing') return;
    if (idx < currentStepIdx) {
      if (step === 'download') {
        setProcessedBlob(null);
        setProcessedFilename(null);
      }
      setStep(targetId);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background bg-ambient text-on-background">
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiUrl={apiUrl}
        setApiUrl={setApiUrl}
        defaultUrl={DEFAULT_URL}
      />

      {/* Header */}
      <header className="border-b border-outline-variant/20 bg-background/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-3xl w-full mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goHome}
            className="flex items-center gap-2.5 text-on-surface hover:text-secondary transition-colors group"
            title="Back to Home"
          >
            <MdArrowBack className="text-base text-on-surface-variant group-hover:text-secondary transition-colors" />
            <div className="w-8 h-8 rounded-lg bg-surface-container-high border border-secondary/30 flex items-center justify-center">
              <MdLock className="text-secondary text-base" />
            </div>
            <span className="font-headline font-bold text-lg tracking-tight">
              SecureFile
            </span>
          </button>

          <div className="flex items-center gap-2">
            {step !== 'algorithm' && step !== 'processing' && (
              <button
                type="button"
                onClick={resetDashboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-outline-variant/30 bg-surface-container-high/60 hover:border-secondary/40 text-xs font-label font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
                title="Reset workflow"
              >
                <MdRestartAlt className="text-base" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="API Settings"
              aria-label="API Settings"
              className="w-9 h-9 rounded-xl bg-surface-container-high border border-outline-variant/30 hover:border-primary/50 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
            >
              <MdSettings className="text-lg" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Wizard Container */}
      <main className="flex-1 max-w-xl w-full mx-auto px-6 py-8 sm:py-12 flex flex-col justify-center">
        {/* Stepper */}
        <nav aria-label="Workflow steps" className="mb-6">
          <ol className="flex items-center justify-between gap-1">
            {STEPS.map((s, idx) => {
              const isActive = s.id === step;
              const isCompleted = idx < currentStepIdx;
              const canJump = isCompleted && step !== 'processing';

              return (
                <li key={s.id} className="flex-1">
                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => jumpToStep(s.id, idx)}
                    className={`w-full flex flex-col items-center gap-1.5 py-2 rounded-xl transition-colors ${canJump
                      ? 'hover:bg-surface-container/70 cursor-pointer'
                      : 'cursor-default'
                      }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full text-xs font-label font-bold flex items-center justify-center border transition-all ${isActive
                        ? 'bg-secondary text-on-secondary-fixed border-secondary shadow-[0_0_12px_rgba(83,221,252,0.35)]'
                        : isCompleted
                          ? 'bg-secondary/15 border-secondary/40 text-secondary'
                          : 'bg-surface-container border-outline-variant/30 text-on-surface-variant/60'
                        }`}
                    >
                      {isCompleted ? <MdCheck className="text-sm" /> : s.num}
                    </span>
                    <span
                      className={`text-[11px] font-label font-semibold hidden sm:block ${isActive
                        ? 'text-secondary'
                        : isCompleted
                          ? 'text-on-surface-variant'
                          : 'text-on-surface-variant/50'
                        }`}
                    >
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Compact Summary Strip */}
        {currentStepIdx > 0 && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-surface-container/70 border border-outline-variant/25 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-label text-on-surface-variant">
            <span className="font-semibold text-on-surface">
              {algorithm === 'AES' ? 'AES-256' : 'Caesar Cipher'}
            </span>
            <span className="text-outline">·</span>
            <span
              className={`capitalize font-semibold ${mode === 'encrypt' ? 'text-secondary' : 'text-error'
                }`}
            >
              {mode}
              {algorithm === 'Caesar' ? ` (Shift ${caesarShift})` : ''}
            </span>
            {file && (
              <>
                <span className="text-outline">·</span>
                <span className="truncate max-w-50" title={file.name}>
                  {file.name}
                </span>
              </>
            )}
          </div>
        )}

        {/* Active Step Card */}
        <div
          key={step}
          className="step-enter surface-card rounded-2xl border border-outline-variant/30 p-6 sm:p-8 shadow-xl shadow-black/30"
        >
          {step === 'algorithm' && (
            <AlgorithmSelect
              algorithm={algorithm}
              setAlgorithm={setAlgorithm}
              nextStep={() => goToStep('key')}
              disableKeyboard={settingsOpen}
            />
          )}

          {step === 'key' && (
            <KeyInput
              algorithm={algorithm}
              mode={mode}
              setMode={setMode}
              securityKey={securityKey}
              setSecurityKey={setSecurityKey}
              caesarShift={caesarShift}
              setCaesarShift={setCaesarShift}
              nextStep={() => goToStep('upload')}
              prevStep={() => goToStep('algorithm')}
            />
          )}

          {step === 'upload' && (
            <Upload
              algorithm={algorithm}
              apiUrl={apiUrl}
              file={file}
              setFile={setFile}
              mode={mode}
              nextStep={() => goToStep('processing')}
              prevStep={() => goToStep('key')}
              disableKeyboard={settingsOpen}
            />
          )}

          {step === 'processing' && (
            <Processing
              file={file}
              algorithm={algorithm}
              mode={mode}
              securityKey={securityKey}
              caesarShift={caesarShift}
              apiUrl={apiUrl}
              setProcessedBlob={setProcessedBlob}
              setProcessedFilename={setProcessedFilename}
              nextStep={() => goToStep('download')}
              prevStep={() => goToStep('upload')}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {step === 'download' && (
            <DownloadResult
              file={file}
              algorithm={algorithm}
              mode={mode}
              processedBlob={processedBlob}
              processedFilename={processedFilename}
              onProcessAnother={resetDashboard}
              onGoHome={goHome}
            />
          )}
        </div>
      </main>
    </div>
  );
}