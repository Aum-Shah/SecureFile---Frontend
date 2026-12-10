import { useState } from 'react';
import {
  MdArrowForward,
  MdLock,
  MdShield,
  MdSpeed,
  MdVerifiedUser,
} from 'react-icons/md';

const FEATURES = [
  {
    icon: MdShield,
    title: 'AES-256 Encryption',
    desc: 'Strong symmetric encryption powered by your passphrase to protect sensitive files and binary archives.',
    iconBg: 'bg-secondary/10 border-secondary/25 text-secondary',
  },
  {
    icon: MdSpeed,
    title: 'Dual Cipher Support',
    desc: 'Switch seamlessly between modern AES-256 and classical Caesar substitution (shifts 1–25).',
    iconBg: 'bg-tertiary/10 border-tertiary/25 text-tertiary',
  },
  {
    icon: MdVerifiedUser,
    title: 'Zero Storage & Header Check',
    desc: 'Pre-flight header inspection prevents double encryption while files stream in memory without disk retention.',
    iconBg: 'bg-primary/10 border-primary/25 text-primary',
  },
];

const TEAM = [
  {
    initial: 'D',
    name: 'Devansh Shah (Leader)',
    role: 'Frontend & Cryptography',
    gradient: 'from-secondary to-tertiary',
    textColor: 'text-on-secondary-fixed',
    photo: null, // e.g. '/team/devansh.jpg' or 'https://...'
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

function MemberAvatar({ member }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(member.photo) && !imgFailed;

  return (
    <div
      className={`w-10 h-10 rounded-full shrink-0 overflow-hidden shadow-sm ${
        !showPhoto
          ? `bg-linear-to-br ${member.gradient} flex items-center justify-center`
          : 'border border-outline-variant/30'
      }`}
    >
      {showPhoto ? (
        <img
          src={member.photo}
          alt={member.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className={`font-headline font-bold ${member.textColor} text-sm`}>
          {member.initial}
        </span>
      )}
    </div>
  );
}

export default function Landing({ onStart }) {
  return (
    <div className="min-h-screen flex flex-col bg-background bg-ambient text-on-background">
      {/* Top Navbar */}
      <header className="border-b border-outline-variant/20 bg-background/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-surface-container-high border border-secondary/30 flex items-center justify-center">
              <MdLock className="text-secondary text-base" />
            </div>
            <span className="font-headline font-bold text-on-surface text-lg tracking-tight">
              SecureFile
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block px-2.5 py-1 bg-surface-container-high border border-outline-variant/30 rounded-full text-[11px] font-label font-semibold text-on-surface-variant uppercase tracking-wider">
              Mini Project · 4 Sem
            </span>
            <button
              type="button"
              onClick={onStart}
              className="px-4 py-2 rounded-xl bg-surface-container-high border border-outline-variant/40 hover:border-secondary/50 text-on-surface text-xs font-label font-semibold transition-colors"
            >
              Open App
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 sm:py-16 space-y-12">
        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-surface-container-high border border-secondary/30 flex items-center justify-center mx-auto shadow-[0_0_24px_rgba(83,221,252,0.12)]">
            <MdLock className="text-secondary text-2xl" />
          </div>

          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-surface-container-high border border-secondary/20 text-secondary text-[11px] font-label font-bold uppercase tracking-widest">
              Applied Cryptography · Real-Time Processing
            </span>
            <h1 className="text-3xl sm:text-5xl font-headline font-bold text-on-surface tracking-tight leading-[1.1]">
              Secure File{' '}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-secondary to-primary">
                Encryption &amp; Decryption
              </span>
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant font-body leading-relaxed max-w-xl mx-auto">
              Protect files with AES-256 or explore classic Caesar cipher
              transformations instantly, processed in memory with zero server
              storage.
            </p>
          </div>

          <div className="pt-1">
            <button
              id="landing-start-btn"
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-linear-to-r from-secondary to-tertiary text-on-secondary-fixed font-label font-bold text-sm uppercase tracking-wider shadow-[0_8px_24px_rgba(83,221,252,0.22)] hover:shadow-[0_8px_30px_rgba(83,221,252,0.35)] active:scale-[0.99] transition-all"
            >
              Launch SecureFile
              <MdArrowForward className="text-lg" />
            </button>
          </div>
        </section>

        {/* Core Features */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="surface-card rounded-2xl border border-outline-variant/30 hover:border-secondary/40 transition-colors p-5 flex flex-col gap-3"
              >
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${f.iconBg}`}
                >
                  <Icon className="text-lg" />
                </div>
                <div>
                  <h2 className="text-sm font-headline font-bold text-on-surface mb-1">
                    {f.title}
                  </h2>
                  <p className="text-xs text-on-surface-variant font-body leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Project Team */}
        <section className="surface-card rounded-2xl border border-outline-variant/30 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-outline-variant/20 bg-surface-container-low/70">
            <span className="text-[11px] font-label font-semibold text-on-surface-variant uppercase tracking-wider">
              Project Team · Dept. of Computer Engineering
            </span>
            <span className="text-[11px] font-label font-bold text-secondary">
              2025–26
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-outline-variant/20">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="flex items-center gap-3.5 px-5 py-4"
              >
                <MemberAvatar member={member} />
                <div className="min-w-0">
                  <h3 className="text-sm font-headline font-bold text-on-surface truncate">
                    {member.name}
                  </h3>
                  <p className="text-xs text-on-surface-variant font-label truncate">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant/15 py-5">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-label text-on-surface-variant/60">
          <span>SecureFile · Applied Cryptography</span>
          <span>AES-256 · Caesar Cipher · React + FastAPI</span>
        </div>
      </footer>
    </div>
  );
}
