import React, { useEffect, useRef, useState } from 'react';
import heroImage from '../assets/hero-cleanroom.webp';

const ArrowRightIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export const Hero: React.FC = () => {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [contentBottom, setContentBottom] = useState(0);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [viewport, setViewport] = useState(() => ({
    width:
      typeof document !== 'undefined'
        ? document.documentElement.clientWidth
        : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const updateViewport = () => {
      const sticky = stickyRef.current;
      if (sticky) {
        setViewport({ width: sticky.clientWidth, height: sticky.clientHeight });
      }
      if (contentRef.current) {
        const el = contentRef.current;
        setContentBottom(el.offsetTop + el.offsetHeight);
      }
    };

    const handleScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      setScrollProgress(progress);
    };

    updateViewport();
    handleScroll();

    let ro: ResizeObserver | null = null;
    if (contentRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        if (contentRef.current) {
          setContentBottom(contentRef.current.offsetTop + contentRef.current.offsetHeight);
        }
      });
      ro.observe(contentRef.current);
    }

    window.addEventListener('resize', updateViewport);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Scroll-driven expansion & overlay math
  const expandP = Math.min(1, scrollProgress / 0.55);
  const isDarkOverlaid = expandP > 0.35;
  const overlayOpacity = Math.min(0.62, expandP * 0.62);

  const is150Scale = window.devicePixelRatio >= 1.4 && window.devicePixelRatio <= 1.65;
  const startW = Math.min(viewport.width - 32, is150Scale ? 1060 : 1160);
  const imgGap = is150Scale ? 20 : 24;
  const startTop = Math.max(viewport.height * 0.46, contentBottom > 0 ? contentBottom + imgGap : 0);
  const heightCap = is150Scale
    ? viewport.height - startTop - 8
    : viewport.height - startTop - 20;
  const startH = Math.max(
    1,
    viewport.width <= 768 ? heightCap : Math.min(startW / 2.42, heightCap)
  );
  const startRadius = 24;

  const endPad = 16;
  const { width: fullW, height: fullH } = viewport;
  const currentW = startW + (fullW - endPad * 2 - startW) * expandP;
  const currentH = startH + (fullH - endPad * 2 - startH) * expandP;
  const currentTop = startTop + (endPad - startTop) * expandP;
  const currentRadius = startRadius;

  const contentScrollY = is150Scale
    ? expandP * Math.max(0, Math.min(260, viewport.height - contentBottom - 48))
    : expandP * Math.max(0, Math.min(185, viewport.height - contentBottom - 48));
  const contentOffsetY = is150Scale ? -(expandP * 60) : 0;
  const ctaScrollY = 0;
  const subtitleMarginTop = 14 + expandP * 10;
  const ctaMarginTop = 28 + expandP * 10;

  // Exit transition for progress >= 0.82
  const exitP = Math.max(0, (scrollProgress - 0.82) / 0.18);
  const heroTranslateY = 0;
  const heroScale = 1 - exitP * 0.03;

  return (
    <>
      <style>{`
        .tarius-hero-wrapper {
          position: relative;
          height: 360vh;
          width: 100%;
        }

        .tarius-hero-sticky {
          position: sticky;
          top: 0;
          height: var(--screen-height);
          width: 100%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding-top: 8px;
          padding-bottom: 4px;
          box-sizing: border-box;
          transform-origin: center top;
          background: transparent;
        }

        .tarius-hero-content {
          position: relative;
          z-index: 20;
          margin-left: auto;
          margin-right: auto;
          max-width: 1280px;
          text-align: center;
          padding: 172px 16px 0;
          pointer-events: auto;
          box-sizing: border-box;
        }

        .tarius-hero-badge {
          margin-left: auto;
          margin-right: auto;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border-radius: 9999px;
          padding: 4px 8px;
          background-color: rgba(255, 255, 255, 0.8);
          color: #000000;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
          border: 1px solid transparent;
          will-change: margin-bottom, margin-top;
        }

        .tarius-hero-badge-text {
          font-family: 'Poppins', 'Inter', sans-serif;
          color: #000000;
          font-size: 14px;
          padding: 0 4px;
          font-weight: 500;
        }

        @keyframes tariusHeroSlideUp {
          from {
            opacity: 0;
            transform: translateY(36px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tarius-hero-title {
          font-family: 'Poppins', 'Inter', sans-serif;
          margin: 0 auto;
          max-width: 980px;
          font-size: 72px;
          font-weight: 500;
          line-height: 82px;
          letter-spacing: 0px;
          text-align: center;
          transition: color 300ms ease;
          color: #0B0707;
          animation: tariusHeroSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .tarius-hero-title.dark-overlaid {
          color: #FFFFFF;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
        }

        .tarius-hero-subtitle {
          font-family: 'Poppins', 'Inter', sans-serif;
          margin-left: auto;
          margin-right: auto;
          margin-bottom: 0;
          max-width: 720px;
          font-size: 18px;
          font-weight: 400;
          line-height: 26px;
          letter-spacing: -0.5px;
          text-align: center;
          transition: color 300ms ease;
          will-change: margin-top;
          color: #3B3B3B;
          animation: tariusHeroSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        .tarius-hero-subtitle.dark-overlaid {
          color: #E5E5E5;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
        }

        .tarius-hero-cta-group {
          display: flex;
          animation: tariusHeroSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.24s both;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: center;
          gap: 8px;
          will-change: margin-top, transform;
        }

        .tarius-hero-btn-primary {
          font-family: 'Poppins', 'Inter', sans-serif;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 9999px;
          background-color: #EF0715;
          padding: 10px 14px;
          font-size: 12px;
          font-weight: 600;
          color: #FFFFFF;
          text-decoration: none;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
          transition: background-color 150ms ease;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .tarius-hero-btn-primary:hover {
          background-color: #C90010;
        }

        .tarius-hero-btn-secondary {
          font-family: 'Poppins', 'Inter', sans-serif;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border-radius: 9999px;
          border: 1px solid #E5E5E5;
          background-color: #FFFFFF;
          padding: 10px 14px;
          font-size: 12px;
          font-weight: 600;
          color: #0B0707;
          text-decoration: none;
          transition: border-color 150ms ease;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .tarius-hero-btn-secondary:hover {
          border-color: #D4D4D4;
        }

        .tarius-hero-icon {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        .tarius-hero-icon-red {
          color: #EF0715;
        }

        .tarius-hero-media-card {
          pointer-events: none;
          user-select: none;
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          overflow: hidden;
          z-index: 10;
          border: none;
          outline: none;
          box-shadow: none;
          background: transparent;
          -webkit-mask-image: -webkit-radial-gradient(white, black);
          isolation: isolate;
        }

        @keyframes tariusHeroImageDrift {
          0% {
            transform: scale(1.04) translate3d(0, 0, 0);
          }
          50% {
            transform: scale(1.08) translate3d(-1.2%, -0.8%, 0);
          }
          100% {
            transform: scale(1.04) translate3d(0, 0, 0);
          }
        }

        .tarius-hero-media-img {
          height: 100%;
          width: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          border: none;
          outline: none;
          animation: tariusHeroImageDrift 20s ease-in-out infinite;
          will-change: transform;
        }

        .tarius-hero-media-overlay {
          position: absolute;
          inset: 0;
          background-color: #000000;
          pointer-events: none;
          transition: opacity 150ms ease-out;
          border: none;
          outline: none;
        }

        @media (min-width: 640px) {
          .tarius-hero-wrapper {
            height: 390vh;
          }
          .tarius-hero-content {
            padding-top: 188px;
          }
          .tarius-hero-cta-group {
            gap: 14px;
          }
          .tarius-hero-btn-primary {
            height: 46px;
            padding: 0 24px;
            font-size: 18px;
            font-weight: 500;
          }
          .tarius-hero-btn-secondary {
            gap: 8px;
            height: 46px;
            padding: 0 24px;
            font-size: 18px;
            font-weight: 500;
          }
        }

        @media (min-width: 768px) {
          .tarius-hero-title {
            font-size: 84px;
            line-height: 1.1;
          }
          .tarius-hero-subtitle {
            font-size: 24px;
            line-height: 34px;
            max-width: 720px;
          }
        }

        @media (min-width: 1024px) {
          .tarius-hero-content {
            padding-top: 144px;
          }
          .tarius-hero-title {
            font-size: 72px;
          }
          .tarius-hero-subtitle {
            max-width: 720px;
            font-size: 18px;
            line-height: 26px;
          }
        }

        @media (max-width: 1279px) {
          .tarius-hero-content {
            padding-top: clamp(96px, 11vw, 144px);
            padding-left: clamp(16px, 3vw, 32px);
            padding-right: clamp(16px, 3vw, 32px);
          }
          .tarius-hero-title {
            font-size: clamp(40px, 6vw, 72px);
            line-height: 1.1;
          }
          .tarius-hero-subtitle {
            font-size: clamp(15px, 1.6vw, 18px);
            line-height: 1.5;
            max-width: min(92vw, 720px);
          }
          .tarius-hero-cta-group {
            flex-wrap: wrap;
            justify-content: center;
            gap: clamp(10px, 1.4vw, 14px);
          }
          .tarius-hero-btn-primary,
          .tarius-hero-btn-secondary {
            height: clamp(40px, 4vw, 46px);
            padding: 0 clamp(18px, 2vw, 24px);
            font-size: clamp(14px, 1.4vw, 18px);
          }
        }

        @media (min-resolution: 1.4dppx) and (max-resolution: 1.65dppx) and (min-width: 600px) {
          .tarius-hero-content {
            padding-top: 60px;
          }
          .tarius-hero-wrapper {
            height: 300vh;
          }
        }
      `}</style>

      {/* Scroll-driven pinned hero wrapper */}
      <section id="home" ref={wrapperRef} className="tarius-hero-wrapper">
        <div
          ref={stickyRef}
          className="tarius-hero-sticky"
          style={{
            transform: `translateY(${heroTranslateY}px) scale(${heroScale})`,
          }}
        >
          {/* Layer 3: Hero Content (z-20) */}
          <div
            ref={contentRef}
            className="tarius-hero-content"
            style={{
              transform: `translate3d(0, ${contentScrollY + contentOffsetY}px, 0)`,
            }}
          >
            {/* Main Heading */}
            <h1
              className={`tarius-hero-title ${
                isDarkOverlaid ? 'dark-overlaid' : ''
              }`}
            >
              Precision Engineering
              <br />
              Advanced Technology
            </h1>

            {/* Subtitle */}
            <p
              className={`tarius-hero-subtitle ${
                isDarkOverlaid ? 'dark-overlaid' : ''
              }`}
              style={{
                marginTop: `${subtitleMarginTop}px`,
              }}
            >
              Advanced semiconductor processing equipment and engineering solutions
              designed to power the next generation of manufacturing.
            </p>

            {/* CTA Buttons */}
            <div
              ref={ctaRef}
              className="tarius-hero-cta-group"
              style={{
                marginTop: `${ctaMarginTop}px`,
                transform: `translate3d(0, ${ctaScrollY}px, 0)`,
              }}
            >
              <a href="/contact" className="tarius-hero-btn-primary">
                Get in touch
                <ArrowRightIcon className="tarius-hero-icon" />
              </a>
              <a href="/products" className="tarius-hero-btn-secondary">
                Explore Products
              </a>
            </div>
          </div>

          {/* Layer 1 & 2: Expanding Hero Media Card (z-10) */}
          <div
            className="tarius-hero-media-card"
            style={{
              top: `${currentTop}px`,
              width: `${currentW}px`,
              height: `${currentH}px`,
              borderRadius: `${currentRadius}px`,
            }}
          >
            <img
              src={heroImage}
              alt="Semiconductor manufacturing facility"
              className="tarius-hero-media-img"
            />

            {/* Dark translucent overlay */}
            <div
              className="tarius-hero-media-overlay"
              style={{
                opacity: overlayOpacity,
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
