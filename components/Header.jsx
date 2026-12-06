'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV, SITE } from '@/lib/site';
import { BEAM_THEMES } from '@/components/SiteBackdrop';

const APP_ROUTES = ['/swap', '/portfolio', '/stocks', '/market', '/gpu-market', '/early'];
const APP_NAV = [
  { href: '/stocks', label: 'Stocks' },
  { href: '/swap', label: 'Swap' },
  { href: '/market', label: 'Market' },
  { href: '/gpu-market', label: 'GPU Market' },
  { href: '/early', label: 'Early' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/docs', label: 'Docs' },
];

function Mark() {
  return (
    <img
      src="/beam-logo.webp"
      alt="Beam"
      className="beam-logo-img"
      width={30}
      height={24}
    />
  );
}

function ThemeSelector() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    try {
      setTheme(localStorage.getItem('beam_theme_v1') || 'light');
    } catch {}
  }, []);

  function pick(next) {
    setTheme(next);
    try {
      localStorage.setItem('beam_theme_v1', next);
      document.documentElement.setAttribute('data-beam-theme', next);
      window.dispatchEvent(new Event('beam-theme-change'));
    } catch {}
  }

  return (
    <select
      aria-label="Select theme"
      value={theme}
      onChange={(e) => pick(e.target.value)}
      className="beam-theme-select"
      title="Switch Beam theme"
    >
      {BEAM_THEMES.map((t) => (
        <option key={t.id} value={t.id}>
          Theme: {t.label}
        </option>
      ))}
    </select>
  );
}

function LightHeader({ pathname }) {
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);
  return (
    <header className="al-header">
      <div className="al-bar">
        <div className="al-nav">
          <Link href="/stocks" className="al-brand" aria-label="Beam home">
            <Mark />
            {SITE.shortName}
          </Link>
          <nav className="al-links" aria-label="App">
            {APP_NAV.map((item) => (
              <Link key={item.href} href={item.href} className={isActive(item.href) ? 'active' : ''}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="al-actions">
            <ThemeSelector />
            <Link href="/desk" className="al-connect">Connect wallet</Link>
            <details className="al-mobile">
              <summary aria-label="Open navigation">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </summary>
              <div className="al-mobile-panel">
                {APP_NAV.map((item) => (
                  <Link key={item.href} href={item.href} className={isActive(item.href) ? 'active' : ''}>
                    {item.label}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname === '/early') return null;
  if (APP_ROUTES.includes(pathname)) return <LightHeader pathname={pathname} />;

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Beam home">
          <Mark />
          {SITE.shortName}
        </Link>

        <nav className="nav" aria-label="Primary">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link${isActive(item.href) ? ' active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <ThemeSelector />
          <Link href="/desk" className="btn btn-soft btn-sm">
            Connect Wallet
          </Link>
          <button
            type="button"
            className="mobile-toggle"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
          </button>
        </div>
      </div>

      <div className={`mobile-menu${open ? ' open' : ''}`}>
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={isActive(item.href) ? 'active' : ''}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
