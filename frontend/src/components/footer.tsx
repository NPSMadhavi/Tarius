import React, { useState } from 'react';
import tariusLogo from '../assets/tarius-logo.png';
import { executeRecaptcha } from '../utils/recaptcha';
import ScrollToTop from './scroll-to-top';
import starImg1 from '../assets/service-design.jpg';
import starImg2 from '../assets/service-manufacture.jpg';
import starImg3 from '../assets/service-fabrication.jpg';
import starImg4 from '../assets/service-installation.jpg';

const STAR_IMAGES = [starImg1, starImg2, starImg3, starImg4];

const MARQUEE_ITEMS = [
  'Driven by Innovation',
  'Precision in Every Process',
  'Engineered for Performance',
  'Built on Reliability',
];

const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Products', href: '/products' },
  { label: 'Services', href: '/services' },
  { label: 'Contact Us', href: '/contact' },
];

const SERVICE_LINKS = [
  'Design',
  'Manufacture',
  'Fabrication & Assembly',
  'Spare Parts & Consumables',
  'Installation',
  'Process Consultation',
  'Field Service',
  'Science-Based Gas & Vacuum Systems',
];

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setMsg({ text: 'Please enter a valid email address.', bad: true });
      return;
    }
    try {
      const recaptchaToken = await executeRecaptcha('newsletter_subscribe');
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, recaptchaToken }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMsg({
          text: data.alreadySubscribed
            ? 'You are already subscribed.'
            : 'Thank you for subscribing!',
          bad: false,
        });
        setEmail('');
      } else {
        setMsg({
          text: data.message || 'Failed to subscribe.',
          bad: true,
        });
      }
    } catch {
      setMsg({
        text: 'Unable to reach server. Please try again.',
        bad: true,
      });
    }
  };

  return (
    <footer className="tarius-footer">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');

        .tarius-footer {
          width: 100%;
          background-color: #ffffff;
          color: #1a1a1a;
          font-family: 'Poppins', 'Inter', sans-serif;
          border-top: 1px solid rgba(0, 0, 0, 0.07);
          overflow: hidden;
        }

        /* TOP MARQUEE */
        .tarius-footer-marquee {
          width: 100%;
          border-bottom: 1px solid rgba(0, 0, 0, 0.07);
          padding: 28px 0;
          overflow: hidden;
          background-color: #ffffff;
        }

        .tarius-footer-marquee:hover .tarius-footer-marquee-track {
          animation-play-state: paused;
        }

        .tarius-footer-marquee-track {
          display: flex;
          align-items: center;
          width: max-content;
          animation: tariusFooterMarquee 28s linear infinite;
        }

        .tarius-footer-marquee-group {
          display: flex;
          align-items: center;
          gap: 36px;
          padding-right: 36px;
        }

        .tarius-footer-marquee-text {
          font-family: 'Bebas Neue', 'Impact', 'Arial Narrow', sans-serif;
          font-size: clamp(24px, 3vw, 44px);
          font-weight: 700;
          -webkit-text-stroke: 1px currentColor;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: #1a1a1a;
          white-space: nowrap;
          line-height: 1;
          cursor: pointer;
          transition: color 0.25s ease;
        }

        .tarius-footer-marquee-text:hover {
          color: #9ca3af;
        }

        .tarius-footer-marquee-star {
          width: 68px;
          height: 68px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tarius-footer-star-path {
          transform-origin: 50px 50px;
          animation: tariusStarSpin 10s linear infinite;
        }

        @keyframes tariusStarSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes tariusFooterMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        /* MAIN FOOTER BODY */
        .tarius-footer-wrap {
          width: 100%;
          max-width: 1720px;
          margin: 0 auto;
          padding: 0 clamp(16px, 2.6vw, 40px);
          box-sizing: border-box;
        }

        .tarius-footer-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.8fr) minmax(0, 1.1fr) minmax(0, 1.35fr);
          gap: clamp(20px, 3vw, 64px);
          padding-top: clamp(40px, 5vw, 64px);
          padding-bottom: clamp(32px, 4vw, 48px);
          align-items: start;
        }

        .tarius-footer-logo {
          height: 24px;
          width: auto;
          object-fit: contain;
          display: block;
        }

        .tarius-footer-desc {
          margin: 20px 0 0 0;
          max-width: 340px;
          font-size: 14px;
          line-height: 1.75;
          color: #6b7280;
        }

        .tarius-footer-col-title {
          margin: 0 0 18px 0;
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #1a1a1a;
        }

        .tarius-footer-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .tarius-footer-link {
          font-size: 15px;
          color: #4a4646;
          text-decoration: none;
          transition: color 0.2s ease;
          line-height: 1.4;
        }

        .tarius-footer-link:hover {
          color: #ef0715;
        }

        .tarius-footer-sub-desc {
          font-size: 15px;
          line-height: 1.7;
          color: #4a4646;
          margin: 0;
        }

        .tarius-footer-sub-form {
          margin-top: 18px;
          display: flex;
          overflow: hidden;
          border-radius: 10px;
          border: 1px solid rgba(0, 0, 0, 0.12);
          background-color: #ffffff;
          transition: border-color 0.2s ease;
        }

        .tarius-footer-sub-form:focus-within {
          border-color: #ef0715;
        }

        .tarius-footer-sub-input {
          height: 48px;
          min-width: 0;
          flex: 1;
          background: transparent;
          padding: 0 16px;
          border: none;
          font-size: 14px;
          color: #1a1a1a;
          outline: none;
          font-family: inherit;
          box-sizing: border-box;
        }

        .tarius-footer-sub-input::placeholder {
          color: #9ca3af;
        }

        .tarius-footer-sub-btn {
          background-color: #1a1a1a;
          padding: 0 22px;
          border: none;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.14em;
          color: #ffffff;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s ease;
          flex-shrink: 0;
        }

        .tarius-footer-sub-btn:hover {
          background-color: #ef0715;
        }

        .tarius-footer-sub-status {
          margin-top: 10px;
          min-height: 18px;
          font-size: 12.5px;
          color: #6b7280;
        }

        .tarius-footer-sub-status--bad {
          color: #ef0715;
        }

        /* BOTTOM BAR */
        .tarius-footer-bottom {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 16px 20px;
          border-top: 1px solid rgba(0, 0, 0, 0.07);
          padding: 22px 0;
          font-size: 14px;
          color: #6b7280;
        }

        @media (max-width: 1023px) {
          .tarius-footer-grid {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: 28px;
          }
          .tarius-footer-brand,
          .tarius-footer-subscribe {
            grid-column: span 2;
          }
          .tarius-footer-marquee-text {
            font-size: 26px;
          }
        }

        @media (max-width: 639px) {
          .tarius-footer-grid {
            grid-template-columns: minmax(0, 1fr);
          }
          .tarius-footer-brand,
          .tarius-footer-subscribe {
            grid-column: span 1;
          }
          .tarius-footer-bottom {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }
        }
      `}</style>

      {/* Top Marquee Banner */}
      <div className="tarius-footer-marquee" aria-hidden="true">
        <div className="tarius-footer-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="tarius-footer-marquee-group">
              {MARQUEE_ITEMS.map((item, idx) => {
                const clipId = `tarius-star-clip-${dup}-${idx}`;
                return (
                  <React.Fragment key={`${dup}-${item}`}>
                    <span className="tarius-footer-marquee-star">
                      <svg width="68" height="68" viewBox="0 0 100 100">
                        <defs>
                          <clipPath id={clipId}>
                            <path
                              className="tarius-footer-star-path"
                              d="M50 0 Q55 45 100 50 Q55 55 50 100 Q45 55 0 50 Q45 45 50 0 Z"
                            />
                          </clipPath>
                        </defs>
                        <image
                          href={STAR_IMAGES[idx % STAR_IMAGES.length]}
                          width="100"
                          height="100"
                          preserveAspectRatio="xMidYMid slice"
                          clipPath={`url(#${clipId})`}
                        />
                      </svg>
                    </span>
                    <span className="tarius-footer-marquee-text">{item}</span>
                  </React.Fragment>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="tarius-footer-wrap">
        <div className="tarius-footer-grid">
          <div className="tarius-footer-brand">
            <img
              src={tariusLogo}
              alt="Tarius Technology"
              className="tarius-footer-logo"
            />
            <p className="tarius-footer-desc">
              Established in Singapore in 2012, Tarius Technology delivers semiconductor and solar
              equipment, engineering solutions, spare parts, and technical services with a
              commitment to quality and reliability.
            </p>
          </div>

          <nav aria-label="Quick links">
            <h4 className="tarius-footer-col-title">Quick Links</h4>
            <ul className="tarius-footer-list">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="tarius-footer-link">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Our services">
            <h4 className="tarius-footer-col-title">Our Services</h4>
            <ul className="tarius-footer-list">
              {SERVICE_LINKS.map((title) => (
                <li key={title}>
                  <a href="/services" className="tarius-footer-link">
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="tarius-footer-subscribe">
            <h4 className="tarius-footer-col-title">Subscribe</h4>
            <p className="tarius-footer-sub-desc">
              Sign up with your email address to receive news and updates.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="tarius-footer-sub-form">
              <input
                type="email"
                aria-label="Email address"
                placeholder="Email address..."
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMsg(null);
                }}
                className="tarius-footer-sub-input"
              />
              <button type="submit" className="tarius-footer-sub-btn">
                GO
              </button>
            </form>
            <div
              role="status"
              className={`tarius-footer-sub-status ${msg?.bad ? 'tarius-footer-sub-status--bad' : ''}`}
            >
              {msg?.text}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="tarius-footer-wrap">
        <div className="tarius-footer-bottom">
          <span>© {new Date().getFullYear()} Tarius Technology Pte. Ltd. All rights reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/privacy-policy');
                window.dispatchEvent(new Event('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">|</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/terms-and-conditions');
                window.dispatchEvent(new Event('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              Terms &amp; Conditions
            </a>
            <span aria-hidden="true">|</span>
            <a
              href="/privacy-policy#cookies"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/privacy-policy#cookies');
                window.dispatchEvent(new Event('popstate'));
                setTimeout(() => {
                  document.getElementById('cookies')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              Cookie Policy
            </a>
          </span>
        </div>
      </div>
      <ScrollToTop />
    </footer>
  );
};

export default Footer;
