import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdLock, MdSettings } from 'react-icons/md';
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

  // Reset wizard to step 1 — stays on /dashboard
  const resetDashboard = () => {
    setStep('algorithm');
    setFile(null);
    setAlgorithm('AES');
    setMode('encrypt');
    setSecurityKey('');
    setCaesarShift(3);
    setProcessedBlob(null);
    setProcessedFilename(null);
  };

  // Full reset — navigates back to landing (/)
  const goHome = () => {
    resetDashboard();
    navigate('/');
  };

  // Direction-aware step navigation
  const goForward = (to) => setStep(to);
  const goBack = (to) => setStep(to);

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

      {/* TopAppBar */}
      <header className="fixed top-0 w-full grid grid-cols-3 items-center px-4 sm:px-6 h-14 sm:h-16 bg-slate-950/60 backdrop-blur-xl z-50 shadow-2xl shadow-cyan-900/10">
        {/* Col 1 — Logo: resets wizard to step 1, stays on /dashboard */}
        <button
          onClick={resetDashboard}
          className="flex items-center gap-2 group justify-self-start"
          title="Back to step 1"
        >
          <MdLock className="text-cyan-400 text-xl sm:text-2xl group-hover:text-cyan-300 transition-colors shrink-0" />
          <span className="text-base sm:text-xl font-bold tracking-tighter text-slate-100 font-headline group-hover:text-white transition-colors">SecureFile</span>
        </button>

        {/* Col 2 — Step dots (always centered) */}
        <div className="flex items-center justify-center gap-3 sm:gap-1.5">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`rounded-full transition-all duration-300 ${step === s
                ? 'w-4 sm:w-5 h-2 bg-secondary shadow-[0_0_8px_#53ddfc]'
                : i < STEPS.indexOf(step)
                  ? 'w-2 h-2 bg-secondary/40'
                  : 'w-2 h-2 bg-surface-variant'
                }`}
            />
          ))}
        </div>

        {/* Col 3 — Settings button */}
        <div className="justify-self-end">
          <button
            onClick={() => setSettingsOpen(true)}
            title="API Settings"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface-bright flex items-center justify-center border border-outline-variant/20 hover:border-primary/40 hover:bg-surface-container-high transition-all cursor-pointer"
          >
            <MdSettings className="text-base sm:text-lg text-on-surface-variant hover:text-primary transition-colors" />
          </button>
        </div>
      </header>

      {/* Wizard */}
      <>
        <BackgroundDecor />
        <main className="grow flex items-center justify-center p-6 pt-24 relative z-10 w-full max-w-lg mx-auto">
          {/* key={step} forces remount on every step change, triggering the CSS animation */}
          <div key={step} className="w-full relative step-enter">

            {step === 'algorithm' && (
              <AlgorithmSelect
                algorithm={algorithm}
                setAlgorithm={setAlgorithm}
                nextStep={() => goForward('key')}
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
                nextStep={() => goForward('upload')}
                prevStep={() => goBack('algorithm')}
              />
            )}

            {step === 'upload' && (
              <Upload
                mode={mode}
                setFile={setFile}
                nextStep={() => goForward('processing')}
                prevStep={() => goBack('key')}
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
                nextStep={() => goForward('download')}
              />
            )}

            {step === 'download' && (
              <DownloadResult
                file={file}
                algorithm={algorithm}
                mode={mode}
                processedBlob={processedBlob}
                processedFilename={processedFilename}
                resetFlow={goHome}
              />
            )}
          </div>
        </main>
      </>
    </div>
  );
}

export default App;