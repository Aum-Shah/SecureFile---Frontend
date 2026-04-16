import { useEffect, useRef, useState } from 'react';
import { MdArrowForward, MdLock, MdShield, MdSpeed, MdCode } from 'react-icons/md';
import BackgroundDecor from './BackgroundDecor';


const FEATURES = [
  {
    icon: MdShield,
    title: 'AES-256 Encryption',
    desc: 'Military-grade symmetric cipher used by governments and security agencies worldwide.',
    color: 'text-secondary',
    glow: 'shadow-[0_0_12px_rgba(83,221,252,0.3)]',
    border: 'border-secondary/20',
    bg: 'bg-secondary/10',
  },
  {
    icon: MdSpeed,
    title: 'Dual Cipher Support',
    desc: 'Choose between AES-256-GCM or Caesar Cipher for exploring cryptography concepts.',
    color: 'text-tertiary',
    glow: 'shadow-[0_0_12px_rgba(105,156,255,0.3)]',
    border: 'border-tertiary/20',
    bg: 'bg-tertiary/10',
  },
  {
    icon: MdCode,
    title: 'Open Architecture',
    desc: 'Built with React + Vite. Modular, transparent, and auditable source code.',
    color: 'text-primary',
    glow: 'shadow-[0_0_12px_rgba(147,170,255,0.3)]',
    border: 'border-primary/20',
    bg: 'bg-primary/10',
  },
];

const TEAM = [
  {
    initial: 'D',
    name: 'Devansh Shah (Leader)',
    role: 'Frontend & Cryptography',
    gradient: 'from-secondary to-tertiary',
    textColor: 'text-on-secondary-fixed',
    photo: null, // e.g. 'https://example.com/devansh.jpg'
  },
  {
    initial: 'A',
    name: 'Aum Shah',
    role: 'Backend & API Design',
    gradient: 'from-primary to-secondary',
    textColor: 'text-on-primary',
    photo: null,
  },
  {
    initial: 'P',
    name: 'Parshva Shah',
    role: 'UI/UX & Documentation',
    gradient: 'from-tertiary to-primary',
    textColor: 'text-on-primary',
    photo: null,
  },
];

export default function Landing({ onStart }) {
  const [visible, setVisible] = useState(false);
  const [featureIndex, setFeatureIndex] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    intervalRef.current = setInterval(() => {
      setFeatureIndex((i) => (i + 1) % FEATURES.length);
    }, 2800);
    return () => {
      clearTimeout(t);
      clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="relative w-full min-h-screen flex flex-col">
      {/* Shared canvas network — same as wizard steps */}
      <BackgroundDecor />

      {/* Glow orbs on top of canvas for extra depth */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[140px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-80 h-80 rounded-full bg-secondary/8 blur-[120px] pointer-events-none z-0" />
      <div className="fixed top-0 left-0 w-64 h-64 rounded-full bg-tertiary/5 blur-[100px] pointer-events-none z-0" />

      {/* Minimal top nav */}
      <nav className={`relative z-10 flex items-center justify-between px-6 pt-8 pb-2 max-w-lg mx-auto w-full transition-all duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="flex items-center gap-2">
          <MdLock className="text-secondary text-lg" />
          <span className="font-headline font-bold text-on-surface text-base tracking-tight">SecureFile</span>
        </div>
        <span className="px-2 py-0.5 bg-surface-container-high border border-outline-variant/20 rounded-full text-[11px] font-label font-bold text-on-surface-variant uppercase tracking-widest">
          Mini Project · 4 Sem
        </span>
      </nav>

      <main className="relative z-10 flex flex-col items-center flex-1 px-6 pt-10 pb-10 max-w-lg mx-auto w-full">

        {/* Lock icon */}
        <div
          className={`relative transition-all duration-1000 ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}
          style={{ transitionDelay: '0ms' }}
        >
          <div className="absolute w-24 h-24 -top-2 -left-2 rounded-full animate-ping bg-secondary/10" />
          <div className="w-20 h-20 rounded-full bg-surface-container-high border border-secondary/30 flex items-center justify-center shadow-[0_0_30px_rgba(83,221,252,0.2)]">
            <MdLock className="text-secondary text-4xl drop-shadow-[0_0_8px_rgba(83,221,252,0.8)]" />
          </div>
        </div>

        {/* Hero */}
        <div
          className={`mt-8 text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          style={{ transitionDelay: '200ms' }}
        >
          <span className="inline-block px-3 py-1 bg-surface-container-high rounded-full text-secondary text-[10px] font-label font-bold uppercase tracking-[0.2em] mb-5 border border-secondary/20">
            File Security · Applied Cryptography
          </span>
          <h1 className="text-5xl font-headline font-extrabold text-on-surface leading-[1.05] tracking-tighter mb-4">
            The Digital <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-tertiary">
              Fortress For
            </span>{' '}<br />
            Your Files
          </h1>
          <p className="text-on-surface-variant font-body text-sm leading-relaxed max-w-[280px] mx-auto">
            Advanced file protection site featuring AES 256 bit encryption and Caesar cryptography.
          </p>
        </div>

        {/* CTA */}
        <div
          className={`mt-8 w-full transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          style={{ transitionDelay: '400ms' }}
        >
          <button
            id="landing-start-btn"
            onClick={onStart}
            className="w-full py-5 rounded-2xl bg-linear-to-br from-secondary to-tertiary text-on-secondary-fixed font-label font-bold text-base uppercase tracking-wider shadow-[0_0_24px_rgba(83,221,252,0.35)] hover:shadow-[0_0_40px_rgba(83,221,252,0.55)] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            Launch SecureFile <MdArrowForward className="text-xl" />
          </button>
        </div>

        {/* Feature cards */}
        <div
          className={`mt-10 w-full grid grid-cols-1 gap-3 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          style={{ transitionDelay: '600ms' }}
        >
          <p className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest mb-1">— Core Features</p>
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            const isActive = featureIndex === i;
            return (
              <div
                key={f.title}
                className={`flex items-start gap-4 p-4 rounded-2xl border glass-card transition-all duration-500 cursor-default ${isActive ? `${f.border} ${f.glow} ${f.bg}` : 'border-outline-variant/20 opacity-50'
                  }`}
              >
                <div className={`mt-0.5 p-2 rounded-lg bg-surface-container shrink-0 ${isActive ? f.color : 'text-on-surface-variant'}`}>
                  <Icon className="text-xl" />
                </div>
                <div className="text-left">
                  <h3 className="text-sm font-headline font-bold text-on-surface mb-0.5">{f.title}</h3>
                  <p className="text-[11px] text-on-surface-variant font-body leading-relaxed">{f.desc}</p>
                </div>
                {isActive && <div className="ml-auto shrink-0 w-1 self-stretch rounded-full bg-linear-to-b from-transparent via-current to-transparent opacity-40" />}
              </div>
            );
          })}
        </div>

        {/* Team section */}
        <div
          className={`mt-10 w-full transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          style={{ transitionDelay: '800ms' }}
        >
          <p className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest mb-3">— Project Team</p>
          <div className="glass-card rounded-2xl border border-outline-variant/20 overflow-hidden">
            {/* Project meta strip */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-outline-variant/10 bg-surface-container-lowest/50">
              <span className="text-[10px] font-label text-on-surface-variant uppercase tracking-widest">Dept. of Computer Engineering</span>
              <span className="text-[10px] font-label font-bold text-secondary">2025-26</span>
            </div>
            {/* Team members */}
            <div className="divide-y divide-outline-variant/10">
              {TEAM.map((member) => (
                <div key={member.name} className="flex items-center gap-4 px-5 py-4 hover:bg-surface-container-high/30 transition-colors">
                  {/* Avatar: photo if set, otherwise gradient initial */}
                  <div className={`w-10 h-10 rounded-full shrink-0 overflow-hidden shadow-md ${!member.photo ? `bg-linear-to-br ${member.gradient} flex items-center justify-center` : ''}`}>
                    {member.photo
                      ? <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                      : <span className={`font-headline font-extrabold ${member.textColor} text-base`}>{member.initial}</span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-headline font-bold text-on-surface truncate">{member.name}</h3>
                    <p className="text-[11px] text-on-surface-variant font-label truncate">{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom spacer label */}
        <div className={`mt-10 text-center transition-all duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '1000ms' }}>
          <p className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-widest">
            Secure File · AES-256-GCM · Applied Cryptography
          </p>
        </div>
      </main>
    </div>
  );
}