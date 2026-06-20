'use client';

const STEPS = [
  {
    n: '01',
    title: 'Connect everything',
    desc: 'Connect Gmail, Calendar, meetings, and documents in minutes.',
  },
  {
    n: '02',
    title: 'Engram builds your memory',
    desc: 'Emails, conversations, preferences, and knowledge become searchable.',
  },
  {
    n: '03',
    title: 'Ask naturally',
    desc: 'Ask anything and receive answers with complete context.',
  },
];

export function HowItWorks() {
  return (
    <section className="landing-section">
      <div className="landing-container">
        <div className="landing-steps-header landing-fade">
          <p className="landing-eyebrow">How Engram works</p>
          <h2 className="landing-h2">Set up in minutes. Remember for years.</h2>
        </div>
        <div className="landing-steps-grid">
          {STEPS.map(({ n, title, desc }) => (
            <div key={n} className="landing-step landing-fade">
              <p className="landing-step-num">{n}</p>
              <h3 className="landing-step-title">{title}</h3>
              <p className="landing-step-desc">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
