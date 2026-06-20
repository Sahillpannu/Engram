'use client';

import { Calendar, Mail, Bell } from 'lucide-react';

export function DailyBriefingDemo() {
  return (
    <section className="landing-section landing-section--alt">
      <div className="landing-container landing-split landing-split--reverse">
        <div className="landing-split-visual landing-fade">
          <div className="landing-card">
            <div className="landing-card-header">
              <span className="landing-card-label">Daily Briefing</span>
              <span style={{ fontSize: 10, color: '#9B8A7A', fontFamily: 'JetBrains Mono, monospace' }}>
                Mon, Jun 20
              </span>
            </div>
            <div className="landing-card-body">
              <p className="landing-brief-greeting">Good morning, Hitesh.</p>
              <p className="landing-brief-sub">Here&apos;s what matters today.</p>

              <div className="landing-stat-row">
                <div className="landing-stat-icon">
                  <Calendar size={16} color="#111111" strokeWidth={1.75} />
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#2B2118' }}>Today</p>
                  <p style={{ fontSize: 12, color: '#6B5B4B' }}>3 meetings · First at 10:00 AM</p>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <p className="landing-list-label">
                  <Mail size={12} strokeWidth={1.75} />
                  Important emails
                </p>
                {['Investor follow-up from Sarah Chen', 'Product review agenda from Alex', 'Client proposal feedback'].map(
                  (item) => (
                    <div key={item} className="landing-email-item">
                      <span className="landing-email-dot" />
                      {item}
                    </div>
                  )
                )}
              </div>

              <div>
                <p className="landing-list-label">
                  <Bell size={12} strokeWidth={1.75} />
                  Things to remember
                </p>
                {['Send proposal to Acme client', 'Review Q3 deck before board call', 'Follow up with Rahul on launch timeline'].map(
                  (item) => (
                    <p key={item} className="landing-remember-item">
                      {item}
                    </p>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="landing-split-copy landing-fade">
          <p className="landing-eyebrow">Daily Briefing</p>
          <h2 className="landing-h2">Wake up with perfect context.</h2>
          <p className="landing-body">
            Every morning, Engram prepares a personalized briefing from your calendar, inbox, and previous
            conversations — so you start the day knowing exactly what matters.
          </p>
        </div>
      </div>
    </section>
  );
}

export default DailyBriefingDemo;
