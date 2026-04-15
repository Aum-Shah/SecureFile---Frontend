import { useState } from 'react';
import { MdLock, MdSettings, MdEnhancedEncryption, MdLockOpen } from 'react-icons/md';
import Landing from './components/Landing';
import Upload from './components/Upload';
import AlgorithmSelect from './components/AlgorithmSelect';
import KeyInput from './components/KeyInput';
import Processing from './components/Processing';
import DownloadResult from './components/DownloadResult';
import BackgroundDecor from './components/BackgroundDecor';
import SettingsModal from './components/SettingsModal';
import { useApiConfig } from './hooks/useApiConfig';

const STEPS = ['algorithm', 'key', 'upload', 'processing', 'download'];

function App() {
  const [step, setStep] = useState('landing');
  const [file, setFile] = useState(null);
  const [algorithm, setAlgorithm] = useState('AES');
  const [mode, setMode] = useState('encrypt');
  const [securityKey, setSecurityKey] = useState('');
  const [caesarShift, setCaesarShift] = useState(3);
  const [processedBlob, setProcessedBlob] = useState(null);
  const [processedFilename, setProcessedFilename] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { apiUrl, setApiUrl, DEFAULT_URL } = useApiConfig();

  const isLanding = step === 'landing';

  const resetFlow = () => {
    setStep('landing');
    setFile(null);
    setAlgorithm('AES');
    setMode('encrypt');
    setSecurityKey('');
    setCaesarShift(3);
    setProcessedBlob(null);
    setProcessedFilename(null);
  };

  const vaultLabel = step !== 'algorithm'
    ? `${algorithm} · ${mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}`
    : null;

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden relative bg-background text-on-background font-body">
      {/* Background Orbs */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 -left-32 w-80 h-80 bg-secondary/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Settings modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiUrl={apiUrl}
        setApiUrl={setApiUrl}
        defaultUrl={DEFAULT_URL}
      />

      {/* TopAppBar — hidden on landing */}
      {!isLanding && (
        <header className="fixed top-0 w-full flex items-center justify-between px-6 h-16 bg-slate-950/60 backdrop-blur-xl z-50 shadow-2xl shadow-cyan-900/10 transition-all">
          <div className="flex items-center gap-3">
            <MdLock className="text-cyan-400 text-2xl" />
            <span className="text-xl font-bold tracking-tighter text-slate-100 font-headline">SecureFile</span>
          </div>

          {/* Vault config pill */}
          {vaultLabel && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-high rounded-full border border-outline-variant/20 text-[10px] font-label font-bold uppercase tracking-widest">
              {mode === 'encrypt'
                ? <MdEnhancedEncryption className="text-secondary text-sm" />
                : <MdLockOpen className="text-error text-sm" />}
              <span className={mode === 'encrypt' ? 'text-secondary' : 'text-error'}>{vaultLabel}</span>
            </div>
          )}

          {/* Right: step dots + settings/reset */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {STEPS.map((s, i) => (
                <div
                  key={s}
                  className={`rounded-full transition-all duration-300 ${step === s
                      ? 'w-5 h-2 bg-secondary shadow-[0_0_8px_#53ddfc]'
                      : i < STEPS.indexOf(step)
                        ? 'w-2 h-2 bg-secondary/40'
                        : 'w-2 h-2 bg-surface-variant'
                    }`}
                />
              ))}
            </div>

            {/* Settings button — always visible, opens modal */}
            <button
              onClick={() => setSettingsOpen(true)}
              title="API Settings"
              className="w-9 h-9 rounded-full bg-surface-bright flex items-center justify-center border border-outline-variant/20 hover:border-primary/40 hover:bg-surface-container-high transition-all cursor-pointer group"
            >
              {step !== 'algorithm' ? (
                /* On later steps: overlaid RST text with gear behind */
                <span className="text-[10px] font-label font-bold text-secondary group-hover:hidden">RST</span>
              ) : null}
              <MdSettings className={`text-lg transition-colors ${step !== 'algorithm' ? 'hidden group-hover:block text-primary' : 'text-on-surface-variant group-hover:text-primary'}`} />
            </button>

            {/* Separate reset button on steps 2+ */}
            {step !== 'algorithm' && (
              <button
                onClick={resetFlow}
                title="Reset flow"
                className="text-[10px] font-label font-bold text-secondary/60 hover:text-secondary transition-colors uppercase tracking-wider"
              >
                ← Home
              </button>
            )}
          </div>
        </header>
      )}

      {/* Landing */}
      {step === 'landing' && (
        <Landing onStart={() => setStep('algorithm')} />
      )}

      {/* Wizard steps */}
      {!isLanding && (
        <>
          <BackgroundDecor />
          <main className="grow flex items-center justify-center p-6 pt-24 relative z-10 w-full max-w-lg mx-auto">
            <div className="w-full relative">

              {step === 'algorithm' && (
                <AlgorithmSelect
                  algorithm={algorithm}
                  setAlgorithm={setAlgorithm}
                  nextStep={() => setStep('key')}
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
                  nextStep={() => setStep('upload')}
                  prevStep={() => setStep('algorithm')}
                />
              )}

              {step === 'upload' && (
                <Upload
                  mode={mode}
                  setFile={setFile}
                  nextStep={() => setStep('processing')}
                  prevStep={() => setStep('key')}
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
                  nextStep={() => setStep('download')}
                />
              )}

              {step === 'download' && (
                <DownloadResult
                  file={file}
                  algorithm={algorithm}
                  mode={mode}
                  processedBlob={processedBlob}
                  processedFilename={processedFilename}
                  resetFlow={resetFlow}
                />
              )}
            </div>
          </main>
        </>
      )}
    </div>
  );
}

export default App;
