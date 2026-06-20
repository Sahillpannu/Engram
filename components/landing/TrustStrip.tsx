'use client';

const ROLES = ['Founders', 'Engineers', 'Researchers', 'Executives', 'Creators', 'Students'];

export function TrustStrip() {
  return (
    <section className="landing-trust">
      <div className="landing-trust-inner">
        <span className="landing-trust-label">Built for people who live online</span>
        <div className="landing-trust-divider" />
        <div className="landing-trust-roles">
          {ROLES.map((role) => (
            <span key={role} className="landing-trust-role">
              {role}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustStrip;
