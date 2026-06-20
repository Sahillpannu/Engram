'use client';

import { Mail, Calendar, Video, MessageSquare, FileText } from 'lucide-react';

const INTEGRATIONS = [
  { name: 'Gmail', icon: Mail, status: 'Connected' as const },
  { name: 'Google Calendar', icon: Calendar, status: 'Connected' as const },
  { name: 'Zoom', icon: Video, status: 'Connected' as const },
  { name: 'Slack', icon: MessageSquare, status: 'Coming soon' as const },
  { name: 'Notion', icon: FileText, status: 'Coming soon' as const },
];

export function IntegrationsGrid() {
  return (
    <section id="integrations" className="landing-section landing-section--alt">
      <div className="landing-container">
        <div className="landing-split-copy landing-fade" style={{ marginBottom: '4rem' }}>
          <p className="landing-eyebrow">Integrations</p>
          <h2 className="landing-h2">Connect the tools you already use.</h2>
          <p className="landing-body">
            Engram pulls context from your existing workflow — no migration required.
          </p>
        </div>

        <div className="landing-integrations-grid">
          {INTEGRATIONS.map((item) => {
            const Icon = item.icon;
            const connected = item.status === 'Connected';
            return (
              <div key={item.name} className="landing-integration-card landing-fade">
                <div className="landing-integration-left">
                  <div className="landing-integration-icon">
                    <Icon size={20} color="#111111" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="landing-integration-name">{item.name}</p>
                    <p
                      className={`landing-integration-status ${
                        connected ? 'landing-integration-status--connected' : 'landing-integration-status--soon'
                      }`}
                    >
                      {item.status}
                    </p>
                  </div>
                </div>
                {connected && <span className="landing-status-dot" />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default IntegrationsGrid;
