import { useState, useEffect } from 'react';
import { MdEnhancedEncryption, MdHistoryEdu, MdArrowForward } from 'react-icons/md';

export default function AlgorithmSelect({ algorithm, setAlgorithm, nextStep }) {
  const [selectedAlgo, setSelectedAlgo] = useState(algorithm || 'AES');

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Enter') { setAlgorithm(selectedAlgo); nextStep(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedAlgo, nextStep, setAlgorithm]);

  const algorithms = [
    { id: 'AES', name: 'AES-256', icon: MdEnhancedEncryption, description: 'Advanced Encryption Standard. Military-grade symmetric encryption (Recommended).' },
    { id: 'Caesar', name: 'Caesar Cipher', icon: MdHistoryEdu, description: 'Educational classic substitution cipher. Fast but not secure against modern attacks.' },
  ];

  return (
    <div className="flex flex-col items-start gap-6 animate-in slide-in-from-right duration-500 w-full">
      <div className="z-10 mt-4">
        <span className="inline-block px-3 py-1 bg-surface-container-high rounded-lg text-tertiary text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-4 border border-tertiary/20">
          Step 01
        </span>
        <h2 className="text-4xl font-headline font-bold text-on-surface leading-[1.1] tracking-tighter mb-4">
          Select <br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-tertiary to-primary">Cryptography</span>
        </h2>
        <p className="text-on-surface-variant font-body text-sm max-w-[280px] leading-relaxed">
          Choose your preferred mathematical protocol to securely encode or decode your files.
        </p>
      </div>

      <div className="w-full space-y-4">
        {algorithms.map((algo) => (
          <div
            key={algo.id}
            onClick={() => setSelectedAlgo(algo.id)}
            className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden ${selectedAlgo === algo.id
              ? 'bg-surface-container-high border-secondary shadow-[0_0_15px_rgba(83,221,252,0.2)] scale-[1.02]'
              : 'glass-card border-outline-variant/30 hover:border-tertiary/50 hover:bg-surface-container'
              }`}
          >
            {selectedAlgo === algo.id && (
              <div className="absolute top-0 right-0 w-2 h-full bg-secondary shadow-[0_0_10px_#53ddfc]"></div>
            )}
            <div className="flex items-center gap-4 mb-2">
              <div className={`p-2 rounded-lg ${selectedAlgo === algo.id ? 'bg-secondary/20 text-secondary' : 'bg-surface-bright text-on-surface-variant'}`}>
                <algo.icon className={selectedAlgo === algo.id ? 'text-glow' : ''} />
              </div>
              <h3 className="text-xl font-headline font-bold text-on-surface tracking-tight">{algo.name}</h3>
            </div>
            <p className="text-[12px] text-on-surface-variant font-label leading-relaxed ml-12">
              {algo.description}
            </p>
          </div>
        ))}

        <div className="flex gap-4 w-full pt-6">
          <button
            onClick={() => {
              setAlgorithm(selectedAlgo);
              nextStep();
            }}
            className="w-full py-4 rounded-xl bg-linear-to-br from-primary to-tertiary text-on-primary font-label font-bold tracking-tight shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all flex justify-center items-center gap-2 uppercase"
          >
            Acknowledge <MdArrowForward />
          </button>
        </div>
      </div>
    </div>
  );
}
