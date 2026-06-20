'use client';

import Link from 'next/link';

const COLUMNS = [
  {
    label: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Integrations', href: '#integrations' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { label: 'Documentation', href: '#' },
      { label: 'Blog', href: '#' },
    ],
  },
  {
    label: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
  {
    label: 'Legal',
    links: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-container">
        <div className="landing-footer-grid">
          <div className="landing-footer-brand">
            <Link href="/" className="landing-footer-logo">
              <span className="landing-footer-logo-mark">E</span>
              <span className="landing-footer-logo-text">Engram</span>
            </Link>
            <p className="landing-footer-tagline">
              Your personal operating system for email, calendar, and memory.
            </p>
          </div>
          {COLUMNS.map(({ label, links }) => (
            <div key={label}>
              <p className="landing-footer-col-label">{label}</p>
              <ul className="landing-footer-links">
                {links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="landing-footer-bottom">
          <p className="landing-footer-copy">© 2026 Engram AI. All rights reserved.</p>
          <p className="landing-footer-tag">Built for people who actually ship.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
