import React, { useEffect, useState } from 'react';
import tariusLogo from '../assets/tarius-logo.png';

export interface NavItem {
  label: string;
  href: string;
}

interface NavbarProps {
  activeTab?: string;
  onTabChange?: (label: string) => void;
}

const defaultNavItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Products', href: '/products' },
  { label: 'Contact', href: '/contact' },
];

function getActiveTabFromPath(fallback: string) {
  if (typeof window === 'undefined') return fallback;
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '' || path === '/') return 'Home';
  if (path === '/about') return 'About us';
  if (path === '/services' || path.startsWith('/services/')) return 'Services';
  if (path === '/products' || path.startsWith('/products/')) return 'Products';
  if (path === '/contact') return 'Contact';
  return fallback;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab = 'Home',
  onTabChange,
}) => {
  const currentActive = getActiveTabFromPath(activeTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => {
      const heroEl = document.querySelector('.tarius-hero-wrapper');
      if (heroEl) {
        setIsScrolled(heroEl.getBoundingClientRect().bottom <= 116);
      } else {
        setIsScrolled(window.scrollY > 10);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    if (onTabChange) {
      onTabChange(item.label);
    }
    setMobileMenuOpen(false);

    if (item.href.startsWith('#')) {
      const targetId = item.href.substring(1);
      const element = document.getElementById(targetId);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      {/* Self-contained component styles without external CSS file */}
      <style>{`
        .tarius-navbar-wrapper {
          width: 100%;
          padding: 16px 20px;
          display: flex;
          justify-content: center;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          box-sizing: border-box;
          background: transparent;
          transition: background-color 0.25s ease, backdrop-filter 0.25s ease;
        }

        .tarius-navbar-wrapper.tarius-navbar-scrolled {
          background: rgba(238, 238, 238, 0.96);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }

        .tarius-navbar-capsule {
          width: 100%;
          max-width: 1400px;
          height: 76px;
          background: #ffffff;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px 0 40px;
          box-shadow: none;
          border: 1px solid rgba(229, 231, 235, 0.9);
          position: relative;
          box-sizing: border-box;
          transition: all 0.3s ease;
        }

        /* BRAND LOGO */
        .tarius-logo {
          display: inline-flex;
          align-items: center;
          text-decoration: none;
          cursor: pointer;
          user-select: none;
          padding: 4px 0;
        }

        .tarius-logo-img {
          height: 28px;
          width: auto;
          display: block;
          object-fit: contain;
        }

        /* NAVIGATION LINKS */
        .tarius-nav-links {
          display: flex;
          align-items: center;
          gap: 32px;
          height: 100%;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .tarius-nav-item {
          height: 100%;
          display: flex;
          align-items: center;
          position: relative;
        }

        .tarius-nav-link {
          font-family: 'Poppins', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 170%;
          color: #1a1a1a;
          text-transform: none;
          letter-spacing: 0;
          text-decoration: none;
          padding: 0 4px;
          transition: color 0.2s ease;
          cursor: pointer;
          background: none;
          border: none;
        }

        .tarius-nav-link:hover {
          color: #ef0715;
        }

        .tarius-nav-item.active .tarius-nav-link {
          color: #ef0715;
          font-weight: 500;
        }

        /* CTA BUTTON */
        .tarius-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: #ef0715;
          color: #ffffff;
          height: 46px;
          padding: 0 24px;
          border-radius: 9999px;
          text-decoration: none;
          font-family: 'Poppins', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 170%;
          letter-spacing: 0;
          text-transform: none;
          box-shadow: none;
          transition: background-color 0.2s ease, transform 0.2s ease;
          border: none;
          cursor: pointer;
          flex-shrink: 0;
        }

        .tarius-cta-btn:hover {
          background: #c90010;
          transform: translateY(-1px);
        }

        .tarius-cta-btn:hover .tarius-arrow-icon {
          transform: translateX(3px);
        }

        .tarius-cta-btn:active {
          transform: translateY(0) scale(0.98);
        }

        .tarius-arrow-icon {
          width: 17px;
          height: 17px;
          stroke: #ffffff;
          display: block;
          transition: transform 0.2s ease;
        }

        /* MOBILE MENU TOGGLE */
        .tarius-mobile-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          color: #1a1a1a;
          border-radius: 8px;
        }

        .tarius-mobile-dropdown {
          display: none;
        }

        /* RESPONSIVE BREAKPOINTS */
        @media (max-width: 1279px) {
          .tarius-navbar-capsule {
            width: min(84vw, 1060px);
            max-width: 84vw;
            margin-left: auto;
            margin-right: auto;
            height: clamp(58px, 5.5vw, 68px);
            padding: 0 clamp(8px, 1vw, 12px) 0 clamp(18px, 2.2vw, 28px);
          }
          .tarius-logo-img {
            height: clamp(20px, 2.2vw, 26px);
          }
          .tarius-nav-links {
            gap: clamp(14px, 2.2vw, 32px);
          }
          .tarius-nav-link {
            font-size: clamp(13px, 1.15vw, 15px);
            white-space: nowrap;
          }
          .tarius-cta-btn {
            height: clamp(40px, 3.8vw, 46px);
            padding: 0 clamp(6px, 0.8vw, 10px) 0 clamp(14px, 1.6vw, 22px);
            font-size: clamp(12px, 1.1vw, 14px);
            gap: clamp(8px, 1vw, 12px);
            white-space: nowrap;
          }
        }

        @media (min-resolution: 1.2dppx) and (max-resolution: 1.35dppx) and (min-width: 600px) {
          .tarius-navbar-capsule {
            height: 64px;
            width: 86vw;
            max-width: 86vw;
            padding: 0 16px 0 40px;
          }
          .tarius-logo-img {
            height: 28px;
          }
          .tarius-cta-btn {
            height: 46px;
            padding: 0 24px;
            font-size: 18px;
          }
          .tarius-nav-link {
            font-size: 18px;
          }
        }

        @media (min-resolution: 1.4dppx) and (max-resolution: 1.65dppx) and (min-width: 600px) {
          .tarius-navbar-capsule {
            height: 64px;
            width: 88vw;
            max-width: 88vw;
            padding: 0 16px 0 40px;
          }
          .tarius-logo-img {
            height: 28px;
          }
          .tarius-cta-btn {
            height: 46px;
            padding: 0 24px;
            font-size: 18px;
          }
          .tarius-nav-link {
            font-size: 18px;
          }
        }

        @media (max-width: 1100px) and (min-width: 821px) {
          .tarius-navbar-capsule {
            width: 100%;
            max-width: 1060px;
            height: 48px;
            padding: 0 6px 0 16px;
          }
          .tarius-logo-img {
            height: 18px;
          }
          .tarius-nav-links {
            gap: 14px;
          }
          .tarius-nav-link {
            font-size: 12.5px;
          }
          .tarius-cta-btn {
            height: 34px;
            padding: 0 6px 0 12px;
            font-size: 11.5px;
            gap: 6px;
          }
        }

        @media (max-width: 960px) {
          .tarius-nav-links {
            gap: 20px;
          }
          .tarius-navbar-capsule {
            padding: 0 8px 0 24px;
          }
        }

        @media (max-width: 820px) {
          .tarius-nav-links {
            display: none;
          }
          .tarius-mobile-toggle {
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .tarius-navbar-capsule {
            width: 100%;
            max-width: 100%;
            padding: 0 10px 0 14px;
            height: 60px;
          }
          .tarius-logo-img {
            height: 22px;
          }
          .tarius-cta-btn {
            display: none;
          }
          .tarius-arrow-circle {
            width: 28px;
            height: 28px;
          }
          .tarius-arrow-icon {
            width: 14px;
            height: 14px;
          }

          .tarius-mobile-toggle {
            width: 38px;
            height: 38px;
            border-radius: 9999px;
            border: 1px solid #d1d5db;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            background: transparent;
            cursor: pointer;
          }

          .tarius-hamburger {
            width: 18px;
            height: 14px;
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }

          .tarius-hamburger-line {
            display: block;
            width: 100%;
            height: 2px;
            background-color: currentColor;
            border-radius: 9999px;
            transform-origin: center;
            transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
          }

          .tarius-mobile-toggle.open .tarius-hamburger-line:nth-child(1) {
            transform: translateY(6px) rotate(45deg);
          }

          .tarius-mobile-toggle.open .tarius-hamburger-line:nth-child(2) {
            opacity: 0;
            transform: scaleX(0);
          }

          .tarius-mobile-toggle.open .tarius-hamburger-line:nth-child(3) {
            transform: translateY(-6px) rotate(-45deg);
          }

          .tarius-mobile-dropdown {
            display: flex;
            flex-direction: column;
            position: absolute;
            top: 80px;
            max-height: calc(100dvh - 96px);
            overflow-y: auto;
            box-sizing: border-box;
            left: 20px;
            right: 20px;
            background: #ffffff;
            border-radius: 20px;
            padding: 16px 20px;
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
            border: 1px solid rgba(220, 224, 230, 0.9);
            gap: 12px;
            z-index: 1001;
            opacity: 0;
            transform: translateY(-12px) scaleY(0.95);
            transform-origin: top center;
            pointer-events: none;
            visibility: hidden;
            transition: opacity 0.25s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.28s;
          }

          .tarius-mobile-dropdown.open {
            opacity: 1;
            transform: translateY(0) scaleY(1);
            pointer-events: auto;
            visibility: visible;
          }

          .tarius-mobile-dropdown a {
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: 500;
            color: #1a1a1a;
            text-decoration: none;
            padding: 8px 12px;
            border-radius: 8px;
            transition: all 0.2s;
          }

          .tarius-mobile-dropdown a.active {
            color: #ef0715;
            background: rgba(229, 9, 20, 0.08);
          }
        }
      `}</style>

      <header className={`tarius-navbar-wrapper${isScrolled ? ' tarius-navbar-scrolled' : ''}`}>
        <nav className="tarius-navbar-capsule" aria-label="Main Navigation">
          {/* BRAND LOGO */}
          <a
            href="/"
            className="tarius-logo"
            aria-label="Tarius Technology Home"
          >
            <img
              src={tariusLogo}
              alt="tarius technology"
              className="tarius-logo-img"
            />
          </a>

          {/* NAVIGATION LINKS (Desktop) */}
          <ul className="tarius-nav-links" role="menubar">
            {defaultNavItems.map((item) => {
              const isActive = currentActive === item.label;
              return (
                <li
                  key={item.label}
                  className={`tarius-nav-item ${isActive ? 'active' : ''}`}
                  role="none"
                >
                  <a
                    href={item.href}
                    className="tarius-nav-link"
                    role="menuitem"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* CTA BUTTON */}
          <a
            href="/contact"
            className="tarius-cta-btn"
            aria-label="Get in touch"
            onClick={(e) =>
              handleNavClick(e, { label: 'Contact', href: '#contact' })
            }
          >
            <span>Get in touch</span>
            <svg
              className="tarius-arrow-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>

          {/* MOBILE MENU TOGGLE BUTTON */}
          <button
            className={`tarius-mobile-toggle${mobileMenuOpen ? ' open' : ''}`}
            type="button"
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className="tarius-hamburger" aria-hidden="true">
              <span className="tarius-hamburger-line" />
              <span className="tarius-hamburger-line" />
              <span className="tarius-hamburger-line" />
            </span>
          </button>
        </nav>

        {/* MOBILE DROPDOWN */}
        <div
          className={`tarius-mobile-dropdown${mobileMenuOpen ? ' open' : ''}`}
          role="menu"
          aria-hidden={!mobileMenuOpen}
        >
            {defaultNavItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={currentActive === item.label ? 'active' : ''}
                role="menuitem"
                onClick={(e) => handleNavClick(e, item)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="/contact"
              role="menuitem"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                marginTop: 6,
                backgroundColor: '#ef0715',
                color: '#ffffff',
                textAlign: 'center',
                borderRadius: 9999,
                padding: '10px 16px',
                fontWeight: 500,
              }}
            >
              Get in touch →
            </a>
          </div>
      </header>
    </>
  );
};

export default Navbar;
