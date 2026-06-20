'use client';

import { useEffect, useState } from 'react';
import { Search, Mail, Calendar, FileText, Check } from 'lucide-react';

const QUERIES = [
  'What did Rahul say about the investor deck?',
  'When is the product review meeting?',
  "Summarize last week's client emails",
];

const ANSWERS: Record<number, { sources: { icon: typeof Mail; label: string }[]; answer: string }> = {
  0: {
    sources: [
      { icon: Mail, label: 'Gmail' },
      { icon: Calendar, label: 'Meeting notes' },
      { icon: FileText, label: 'Documents' },
    ],
    answer:
      'Rahul suggested delaying the launch by two weeks because the onboarding flow needs more polish before investor demos. He mentioned slides 8 and 12 specifically.',
  },
  1: {
    sources: [
      { icon: Calendar, label: 'Google Calendar' },
      { icon: Mail, label: 'Gmail' },
    ],
    answer:
      'Product review is scheduled for Wednesday at 2:00 PM with the design team. Sarah sent the agenda yesterday.',
  },
  2: {
    sources: [
      { icon: Mail, label: 'Gmail' },
      { icon: FileText, label: 'Documents' },
    ],
    answer:
      'Three client threads need follow-up: Acme proposal (pending signature), Beta Corp onboarding (waiting on docs), and Nova Inc pricing discussion.',
  },
};

const BULLETS = [
  'Semantic search',
  'Source citations',
  'Cross-application understanding',
  'Personalized memory',
];

export function MemorySearchDemo() {
  const [qIdx, setQIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState<'typing' | 'sources' | 'answer'>('typing');
  const [sourceCount, setSourceCount] = useState(0);

  const query = QUERIES[qIdx];
  const data = ANSWERS[qIdx];

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;

    if (phase === 'typing') {
      if (typed.length < query.length) {
        t = setTimeout(() => setTyped(query.slice(0, typed.length + 1)), 42);
      } else {
        t = setTimeout(() => {
          setPhase('sources');
          setSourceCount(0);
        }, 500);
      }
    } else if (phase === 'sources') {
      if (sourceCount < data.sources.length) {
        t = setTimeout(() => setSourceCount((c) => c + 1), 280);
      } else {
        t = setTimeout(() => setPhase('answer'), 400);
      }
    } else {
      t = setTimeout(() => {
        setTyped('');
        setPhase('typing');
        setSourceCount(0);
        setQIdx((i) => (i + 1) % QUERIES.length);
      }, 3200);
    }

    return () => clearTimeout(t);
  }, [typed, phase, sourceCount, query, data.sources.length, qIdx]);

  return (
    <section id="features" className="landing-section">
      <div className="landing-container landing-split">
        <div className="landing-split-copy landing-fade">
          <p className="landing-eyebrow">Memory Search</p>
          <h2 className="landing-h2">Remember anything instantly.</h2>
          <p className="landing-body">
            Ask questions the way you naturally think. Engram searches years of emails, meetings, and
            documents in seconds.
          </p>
          <ul className="landing-bullet-list">
            {BULLETS.map((item) => (
              <li key={item} className="landing-bullet-item">
                <Check size={16} strokeWidth={2} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="landing-split-visual landing-fade">
          <div className="landing-card landing-card--muted">
            <div className="landing-search-bar">
              <Search size={16} color="#6B7280" strokeWidth={1.75} />
              <span className="landing-search-input">
                {typed}
                {phase === 'typing' && <span className="landing-caret" />}
              </span>
              <kbd className="landing-kbd">⌘K</kbd>
            </div>

            <div className="landing-card-body--lg">
              {phase !== 'typing' && (
                <div>
                  <p className="landing-answer-label">Found in</p>
                  <div className="landing-source-tags">
                    {data.sources.slice(0, sourceCount).map(({ icon: Icon, label }) => (
                      <span key={label} className="landing-source-tag">
                        <Icon size={12} color="#6B7280" strokeWidth={1.75} />
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {phase === 'answer' && (
                <div className="landing-answer-box">
                  <p className="landing-answer-label">Answer</p>
                  <p className="landing-answer-text">{data.answer}</p>
                </div>
              )}

              {phase === 'typing' && typed.length === 0 && (
                <p style={{ textAlign: 'center', color: '#9B8A7A', fontSize: 14, padding: '3rem 0' }}>
                  Search your memory...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MemorySearchDemo;
