'use client';

import { Lock, Trash2, Download, SlidersHorizontal } from 'lucide-react';

const CARDS = [
  {
    icon: Lock,
    title: 'Encrypted storage',
    desc: 'Your memories are stored securely with encryption at rest.',
  },
  {
    icon: Trash2,
    title: 'Delete anything anytime',
    desc: 'Remove any memory permanently — no hidden copies.',
  },
  {
    icon: Download,
    title: 'Export your data',
    desc: 'Download your full memory archive whenever you want.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Control what AI remembers',
    desc: 'Choose exactly what Engram can access and retain.',
  },
];

export function PrivacySection() {
  const hoverIn = (e: React.MouseEvent<HTMLDivElement>) => {
    const icon = e.currentTarget.querySelector('.landing-privacy-icon') as HTMLDivElement;
    if (icon) {
      icon.style.background = 'rgba(217,119,6,0.15)';
      icon.style.borderColor = 'rgba(217,119,6,0.4)';
      icon.style.boxShadow = '0 0 20px rgba(217,119,6,0.1)';
    }
  };

  const hoverOut = (e: React.MouseEvent<HTMLDivElement>) => {
    const icon = e.currentTarget.querySelector('.landing-privacy-icon') as HTMLDivElement;
    if (icon) {
      icon.style.background = '';
      icon.style.borderColor = '';
      icon.style.boxShadow = '';
    }
  };

  return (
    <section className="landing-section landing-section--dark">
      <div className="landing-container">
        <div className="landing-split-copy landing-fade" style={{ marginBottom: '4rem', maxWidth: '42rem' }}>
          <p className="landing-eyebrow">Privacy &amp; Ownership</p>
          <h2 className="landing-h2">Your memories belong to you.</h2>
          <p className="landing-body">
            Engram is built on a simple principle: your data is yours. We don&apos;t sell it, train on it
            without consent, or lock you in.
          </p>
        </div>

        <div className="landing-privacy-grid">
          {CARDS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="landing-privacy-card landing-fade"
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
            >
              <div className="landing-privacy-icon" style={{ background: 'linear-gradient(135deg, rgba(217,119,6,0.12), rgba(217,119,6,0.06))' }}>
                <Icon size={16} color="rgba(245,158,11,0.8)" strokeWidth={1.75} />
              </div>
              <p className="landing-privacy-title">{title}</p>
              <p className="landing-privacy-desc">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PrivacySection;
