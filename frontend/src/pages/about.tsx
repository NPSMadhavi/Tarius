import { useEffect, useRef, useState, type ReactNode } from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import aboutCleanroomImg from '../assets/about-cleanroom.jpg';
import aboutEquipmentImg1 from '../assets/about-equipment-1.jpg';
import aboutEquipmentImg2 from '../assets/about-equipment-2.jpg';
import promiseQualityImg from '../assets/promise-quality.jpg';
import promisePrecisionImg from '../assets/promise-precision.jpg';
import promiseEfficiencyImg from '../assets/promise-efficiency.jpg';

const INTRO = [
  'Tarius Technology Private Limited is a Singapore-based company established in 2012, specializing in semiconductor products, equipment, and engineering services. With a growing presence across Southeast Asia, we are committed to delivering quality products and dependable solutions that meet the evolving needs of our customers.',
  'Over the years, we have built our business around three key principles: quality, precision, and efficiency. Through our technical expertise and customer-focused approach, we strive to provide reliable solutions that support the demanding requirements of the semiconductor and solar industries.',
];

const WHAT_WE_DO: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: 'Semiconductor Equipment',
    text: 'Providing specialized equipment and processing solutions to support semiconductor manufacturing requirements.',
    icon: (
      <>
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
        <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
      </>
    ),
  },
  {
    title: 'Solar Equipment',
    text: 'Offering equipment and solutions designed to support solar manufacturing processes.',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
      </>
    ),
  },
  {
    title: 'Parts & Consumables',
    text: 'Supplying essential spare parts and consumables to support equipment maintenance and reliable operations.',
    icon: (
      <>
        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8M12 13v8" />
      </>
    ),
  },
  {
    title: 'Repair & Refurbishment',
    text: 'Providing repair, refurbishment, and exchange programs to help extend equipment life and maintain performance.',
    icon: (
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.2-.4-.4-2.2 2.8-2.2z" />
    ),
  },
];

const PROMISE_SLIDES = [
  {
    num: '01',
    tab: 'Quality',
    title: 'Quality in Products',
    text: 'We are committed to supplying quality products that meet customer requirements and support reliable operations.',
    image: promiseQualityImg,
  },
  {
    num: '02',
    tab: 'Precision',
    title: 'Precision in Engineering',
    text: 'We focus on engineering accuracy and attention to detail to deliver dependable equipment and technical solutions.',
    image: promisePrecisionImg,
  },
  {
    num: '03',
    tab: 'Efficiency',
    title: 'Efficiency in Service',
    text: 'We aim to provide responsive and efficient service to support our customers and their operational needs.',
    image: promiseEfficiencyImg,
  },
];

function PromiseMeters() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(raw);
    };

    const onScroll = () => {
      if (window.innerWidth >= 900 && window.innerWidth <= 1440 && window.devicePixelRatio >= 1.9) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    let touchStartY = 0;
    const advanceProgress = (delta: number, e: Event) => {
      if (window.innerWidth < 900 || window.innerWidth > 1440 || window.devicePixelRatio < 1.9) return;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top > 160 || rect.bottom < 200) return;
      const cur = progressRef.current;
      if ((delta > 0 && cur < 1) || (delta < 0 && cur > 0)) {
        e.preventDefault();
        if (rect.top < 70 || (cur > 0 && cur < 1 && Math.abs(rect.top - 72) > 2)) {
          window.scrollTo({ top: window.scrollY + rect.top - 72, behavior: 'instant' as ScrollBehavior });
        }
        const next = Math.min(1, Math.max(0, cur + delta));
        progressRef.current = next;
        setProgress(next);
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      const stepDelta = Math.sign(e.deltaY) * Math.min(0.08, Math.max(0.03, Math.abs(e.deltaY) / 1800));
      advanceProgress(stepDelta, e);
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) touchStartY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      const dy = touchStartY - e.touches[0].clientY;
      if (Math.abs(dy) < 6) return;
      touchStartY = e.touches[0].clientY;
      advanceProgress(dy / 900, e);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  const scaled = progress * PROMISE_SLIDES.length;
  const active = progress >= 1 ? PROMISE_SLIDES.length - 1 : Math.min(PROMISE_SLIDES.length - 1, Math.floor(scaled));
  const elapsed = progress >= 1 ? 1 : scaled - active;
  const current = PROMISE_SLIDES[active];

  const scrollToSlide = (idx: number) => {
    if (window.innerWidth >= 900 && window.innerWidth <= 1440) {
      const next = idx / PROMISE_SLIDES.length + 0.02;
      progressRef.current = next;
      setProgress(next);
      return;
    }
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = window.scrollY + rect.top + (idx / PROMISE_SLIDES.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <div ref={trackRef} className="tarius-ap-promise-track" style={{ position: 'relative', minHeight: '280vh' }}>
      <div
        className="tarius-ap-promise-sticky"
        style={{
          position: 'sticky',
          top: '96px',
          minHeight: 'calc(100vh - 96px)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          className="tarius-ap-promise-grid"
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
            gap: '48px',
            alignItems: 'center',
          }}
        >
      <div>
        <span className="tarius-ap-eyebrow">
          <span className="tarius-ap-eyebrow-dot" />
          Our promise
        </span>
        <h2 className="tarius-ap-section-title" style={{ maxWidth: 460 }}>
          Three Principles. One Commitment
        </h2>

        <div
          className="tarius-ap-promise-stage"
          style={{
            position: 'relative',
            marginTop: '44px',
            minHeight: '210px',
            overflow: 'hidden',
          }}
        >
          {PROMISE_SLIDES.map((s, idx) => {
            const offset = idx < active ? -40 : idx > active ? 40 : 0;
            return (
              <div
                key={s.num}
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 'clamp(16px, 3vw, 32px)',
                  transform: `translateY(${offset}px)`,
                  opacity: idx === active ? 1 : 0,
                  transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                  pointerEvents: idx === active ? 'auto' : 'none',
                }}
              >
                <span
                  style={{
                    fontSize: 'clamp(56px, 9vw, 108px)',
                    fontWeight: 500,
                    lineHeight: 0.88,
                    color: '#ef0715',
                    letterSpacing: '-0.03em',
                    flexShrink: 0,
                  }}
                >
                  {s.num}
                </span>
                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: '22px',
                      fontWeight: 500,
                      color: '#1a1a1a',
                    }}
                  >
                    {s.title}
                  </h3>
                  <p
                    style={{
                      margin: '10px 0 0',
                      fontSize: '14.5px',
                      lineHeight: 1.65,
                      color: '#4b5563',
                      maxWidth: '360px',
                    }}
                  >
                    {s.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div
  className="tarius-ap-promise-progress"
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
    marginTop: '44px',
  }}
>
          {PROMISE_SLIDES.map((s, idx) => {
            const isPast = idx < active;
            const isCurrent = idx === active;
            const fillPct = isPast ? 100 : isCurrent ? elapsed * 100 : 0;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => scrollToSlide(idx)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <div
                  style={{
                    height: '2px',
                    width: '100%',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    marginBottom: '10px',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${fillPct}%`,
                      backgroundColor: '#ef0715',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: isCurrent ? 600 : 400,
                    color: isCurrent ? '#1a1a1a' : '#6b7280',
                  }}
                >
                  {s.num} &nbsp;{s.tab}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
  className="tarius-ap-promise-image"
  style={{
    position: 'relative',
    borderRadius: '20px',
    overflow: 'hidden',
    background: 'linear-gradient(to bottom right, #f6f7f9, #eceef1)',
    aspectRatio: '4 / 3.4',
  }}
>
        <span
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            zIndex: 2,
            backgroundColor: '#ffffff',
            color: '#1a1a1a',
            fontSize: '12px',
            fontWeight: 500,
            padding: '5px 12px',
            borderRadius: '9999px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}
        >
          {current.num} / 03
        </span>
        {PROMISE_SLIDES.map((s, idx) => (
          <img
            key={s.num}
            src={s.image}
            alt={s.title}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              opacity: idx === active ? 1 : 0,
              transform: idx === active ? 'scale(1)' : 'scale(1.03)',
              transition: 'opacity 600ms ease, transform 600ms ease',
            }}
          />
        ))}
      </div>
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const whoRef = useRef<HTMLDivElement | null>(null);
  const [whoVisible, setWhoVisible] = useState(false);
  const whatRef = useRef<HTMLElement | null>(null);
  const [whatVisible, setWhatVisible] = useState(false);
  const whatCardsRef = useRef<HTMLDivElement | null>(null);
  const [whatCardsVisible, setWhatCardsVisible] = useState(false);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [ctaVisible, setCtaVisible] = useState(false);

  useEffect(() => {
    const el = whoRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWhoVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.innerWidth > 768) return;
    const grid = whatCardsRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.tarius-ap-what-card'));
    if (!cards.length) return;
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('mobile-card-visible');
            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach((card) => cardObserver.observe(card));
    return () => cardObserver.disconnect();
  }, []);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCtaVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.innerWidth > 768) return;
    const grid = whatCardsRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.tarius-ap-what-card'));
    if (!cards.length) return;
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('mobile-card-visible');
            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach((card) => cardObserver.observe(card));
    return () => cardObserver.disconnect();
  }, []);

  useEffect(() => {
    const el = whatCardsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWhatCardsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.innerWidth > 768) return;
    const grid = whatCardsRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.tarius-ap-what-card'));
    if (!cards.length) return;
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('mobile-card-visible');
            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach((card) => cardObserver.observe(card));
    return () => cardObserver.disconnect();
  }, []);

  useEffect(() => {
    const el = whatRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWhatVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.innerWidth > 768) return;
    const grid = whatCardsRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.tarius-ap-what-card'));
    if (!cards.length) return;
    const cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('mobile-card-visible');
            cardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    cards.forEach((card) => cardObserver.observe(card));
    return () => cardObserver.disconnect();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleTiltMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleTiltLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div className="tarius-ap-root">
      <style>{`
        .tarius-ap-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: #ffffff;
          font-family: 'Poppins', 'Inter', sans-serif;
          color: #1a1a1a;
        }

        .tarius-ap-root main {
          animation: tariusPageEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes tariusPageEnter {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tarius-ap-wrap {
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          box-sizing: border-box;
        }

        .tarius-ap-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-ap-eyebrow-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
        }

        /* HERO */
        .tarius-ap-hero {
          background: linear-gradient(to bottom, #f6f6f6, #efefef);
          padding: 150px 0 72px;
        }

        .tarius-ap-breadcrumb {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          color: #6b7280;
        }

        .tarius-ap-breadcrumb a {
          color: inherit;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .tarius-ap-breadcrumb a:hover {
          color: #ef0715;
        }

        @keyframes tariusApSlideUp {
          from {
            opacity: 0;
            translate: 0 44px;
          }
          to {
            opacity: 1;
            translate: 0 0;
          }
        }

        .tarius-ap-hero-title {
          margin: 16px auto 0;
          max-width: 860px;
          font-size: clamp(34px, 4.4vw, 60px);
          font-weight: 500;
          line-height: 1.1;
          letter-spacing: -0.015em;
          text-align: center;
          animation: tariusApSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .tarius-ap-bento {
          margin-top: 56px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-template-rows: 220px 230px;
          gap: 14px;
        }

        @media (min-width: 961px) and (max-width: 1400px) {
          .tarius-ap-bento {
            grid-template-rows: 190px 200px !important;
          }
        }

        .tarius-ap-bento > * {
          animation: tariusApSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .tarius-ap-bento > *:nth-child(1) { animation-delay: 120ms; }
        .tarius-ap-bento > *:nth-child(2) { animation-delay: 240ms; }
        .tarius-ap-bento > *:nth-child(3) { animation-delay: 360ms; }
        .tarius-ap-bento > *:nth-child(4) { animation-delay: 480ms; }
        .tarius-ap-bento > *:nth-child(5) { animation-delay: 600ms; }

        .tarius-ap-bento-img-card,
        .tarius-ap-bento-stat,
        .tarius-ap-bento-tall {
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.55s cubic-bezier(0.22, 1, 0.36, 1);
          transform-style: preserve-3d;
        }

        .tarius-ap-bento-img-card:hover,
        .tarius-ap-bento-stat:hover,
        .tarius-ap-bento-tall:hover {
          z-index: 1;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.14);
        }

        .tarius-ap-bento-img-card {
          overflow: hidden;
          border-radius: 18px;
          background: linear-gradient(to bottom right, #ffffff, #e9ebee);
        }

        .tarius-ap-bento-img-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
          display: block;
        }

        .tarius-ap-bento-img-card:hover img {
          transform: scale(1.05);
        }

        .tarius-ap-bento-stat {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-radius: 18px;
          background-color: #ef0715;
          padding: 24px;
          color: #ffffff;
        }

        .tarius-ap-bento-num {
          font-size: clamp(44px, 4.4vw, 64px);
          font-weight: 400;
          line-height: 1;
          letter-spacing: -0.02em;
        }

        .tarius-ap-bento-text {
          max-width: 260px;
          font-size: 14px;
          line-height: 1.5;
          color: rgba(255, 255, 255, 0.9);
        }

        .tarius-ap-bento-tall {
          grid-column: 2;
          grid-row: 1 / span 2;
          overflow: hidden;
          border-radius: 18px;
        }

        .tarius-ap-bento-tall img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 64% 50%;
          transition: transform 0.7s ease;
          display: block;
        }

        .tarius-ap-bento-tall:hover img {
          transform: scale(1.05);
        }

        @media (prefers-reduced-motion: reduce) {
          .tarius-ap-bento > * { animation: none; }
          .tarius-ap-bento > *:hover img { transform: none; }
        }

        /* WHO WE ARE */
        .tarius-ap-who {
          background-color: #fbfaf8;
          padding: 120px 0;
          overflow-x: hidden;
        }

        .tarius-ap-who-grid {
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: 64px;
          align-items: start;
        }

        .tarius-ap-who-grid > div:first-child {
          opacity: 0;
          transform: translateX(-60px);
          transition: opacity 1600ms cubic-bezier(0.16, 1, 0.3, 1), transform 1600ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-ap-who-grid > div:last-child {
          opacity: 0;
          transform: translateX(60px);
          transition: opacity 1600ms cubic-bezier(0.16, 1, 0.3, 1) 150ms, transform 1600ms cubic-bezier(0.16, 1, 0.3, 1) 150ms;
        }

        .tarius-ap-who-grid.visible > div:first-child,
        .tarius-ap-who-grid.visible > div:last-child {
          opacity: 1;
          transform: translateX(0);
        }

        .tarius-ap-section-title {
          margin: 16px 0 0;
          font-size: 48px;
          font-weight: 500;
          line-height: 114%;
          letter-spacing: 0px;
        }

        .tarius-ap-who-paras {
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding-top: 36px;
        }

        .tarius-ap-who-paras p {
          margin: 0;
          font-size: 16px;
          line-height: 1.65;
          color: #4a4646;
        }

        /* WHAT WE DO */
        .tarius-ap-what-header {
          opacity: 0;
          transform: translateY(60px);
          transition: opacity 1500ms cubic-bezier(0.16, 1, 0.3, 1), transform 1500ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-ap-what.visible .tarius-ap-what-header {
          opacity: 1;
          transform: translateY(0);
        }

        @keyframes tariusApFadeIn {
          from {
            opacity: 0;
            transform: scale(0.97);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .tarius-ap-what-grid > * {
          opacity: 0;
        }

        .tarius-ap-what-grid.visible > * {
          animation: tariusApFadeIn 900ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        .tarius-ap-what-grid.visible > *:nth-child(1) { animation-delay: 80ms; }
        .tarius-ap-what-grid.visible > *:nth-child(2) { animation-delay: 260ms; }
        .tarius-ap-what-grid.visible > *:nth-child(3) { animation-delay: 440ms; }
        .tarius-ap-what-grid.visible > *:nth-child(4) { animation-delay: 620ms; }
        .tarius-ap-what {
          background-color: #f3f3f3;
          padding: 120px 0;
        }

        .tarius-ap-what-grid {
          margin-top: 56px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        .tarius-ap-what-card {
          position: relative;
          overflow: hidden;
          border-radius: 18px;
          border: 1px solid rgba(0, 0, 0, 0.06);
          background-color: #ffffff;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }

        .tarius-ap-what-card::before {
          content: '';
          position: absolute;
          inset: -60%;
          background: conic-gradient(
            from 0deg,
            transparent 0deg 260deg,
            rgba(239, 7, 21, 0.95) 320deg,
            transparent 360deg
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          animation: tariusBeamSpin 2.6s linear infinite;
          z-index: 0;
        }

        .tarius-ap-what-card:hover::before {
          opacity: 1;
        }

        .tarius-ap-what-card::after {
          content: '';
          position: absolute;
          inset: 1.5px;
          border-radius: 16.5px;
          background-color: #ffffff;
          z-index: 0;
        }

        .tarius-ap-what-card > * {
          position: relative;
          z-index: 1;
        }

        @keyframes tariusBeamSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .tarius-ap-what-card:hover {
          box-shadow: 0 24px 50px rgba(0, 0, 0, 0.09);
          transform: translateY(-2px);
        }

        .tarius-ap-what-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background-color: #ffecec;
          color: #ef0715;
          display: grid;
          place-items: center;
          transition: background-color 0.25s ease, color 0.25s ease;
        }

        .tarius-ap-what-card:hover .tarius-ap-what-icon {
          background-color: #ef0715;
          color: #ffffff;
        }

        .tarius-ap-what-card h3 {
          margin: 24px 0 10px;
          font-size: 18px;
          font-weight: 500;
          line-height: 1.35;
        }

        .tarius-ap-what-card p {
          margin: 0;
          font-size: 14px;
          line-height: 1.65;
          color: #6b7280;
        }

        /* OUR PROMISE */
        .tarius-ap-promise {
          border-top: 1px solid rgba(0, 0, 0, 0.06);
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
          background-color: #ffffff;
          padding: 120px 0;
        }

        .tarius-ap-meters {
          margin-top: 64px;
          display: flex;
          flex-direction: column;
          gap: 56px;
        }

        .tarius-ap-meter-row {
          display: grid;
          grid-template-columns: 220px 1fr 190px;
          align-items: center;
          gap: 32px;
        }

        .tarius-ap-meter-label {
          margin: 0;
          font-size: clamp(22px, 1.9vw, 30px);
          font-weight: 700;
          text-transform: uppercase;
          line-height: 1;
          letter-spacing: -0.01em;
        }

        .tarius-ap-meter-sub {
          display: block;
          margin-top: 8px;
          font-size: 12px;
          color: #6b7280;
        }

        .tarius-ap-bars {
          display: flex;
          height: 26px;
          gap: 5px;
        }

        .tarius-ap-bar-slot {
          position: relative;
          flex: 1;
          overflow: hidden;
          border-radius: 4px;
          background-color: rgba(0, 0, 0, 0.07);
        }

        .tarius-ap-bar-fill {
          position: absolute;
          inset: 0;
          border-radius: 4px;
          background: linear-gradient(to bottom, #ff2424, #d80000);
          box-shadow: 0 0 14px rgba(240, 0, 0, 0.35);
        }

        .tarius-ap-pct {
          text-align: right;
          font-size: clamp(28px, 2.8vw, 48px);
          font-weight: 600;
          line-height: 1;
          letter-spacing: -0.04em;
          font-variant-numeric: tabular-nums;
        }

        /* CTA BAND */
        .tarius-ap-cta-section {
          padding: 80px 0 96px;
          background-color: #f3f3f3;
        }

        .tarius-ap-cta-box {
          border-radius: 24px;
          background: radial-gradient(circle at 50% 0%, rgba(239, 7, 21, 0.28), transparent 65%), #141414;
          padding: 96px 32px;
          text-align: center;
          color: #ffffff;
          opacity: 0;
          transform: translateY(60px);
          transition: opacity 1100ms cubic-bezier(0.16, 1, 0.3, 1), transform 1100ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-ap-cta-box.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-ap-cta-box h2 {
          margin: 0 auto;
          max-width: 680px;
          font-size: clamp(28px, 3.2vw, 44px);
          font-weight: 500;
          line-height: 1.15;
          color: #ffffff;
        }

        .tarius-ap-cta-box p {
          margin: 14px auto 28px;
          max-width: 680px;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.78);
        }

        .tarius-ap-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: #ef0715;
          color: #ffffff;
          height: 46px;
          padding: 0 24px;
          border-radius: 9999px;
          font-size: 18px;
          font-weight: 500;
          text-decoration: none;
          transition: background-color 0.2s ease;
        }

        .tarius-ap-cta-btn:hover {
          background-color: #c80611;
        }

        @media (max-width: 960px) {
          .tarius-ap-hero {
            padding: 150px 0 56px !important;
          }
          .tarius-ap-who,
          .tarius-ap-what,
          .tarius-ap-promise {
            padding: 64px 0 !important;
          }
          .tarius-ap-cta-section {
            padding: 40px 0 56px !important;
          }
          .tarius-ap-section-title {
            font-size: 32px;
          }
          .tarius-ap-bento {
            grid-template-columns: 1fr;
            grid-template-rows: auto;
            gap: 14px;
          }
          .tarius-ap-bento > :nth-child(1) { order: 1; }
          .tarius-ap-bento > :nth-child(2) { order: 3; grid-column: auto; grid-row: auto; height: 240px; }
          .tarius-ap-bento > :nth-child(3) { order: 2; }
          .tarius-ap-bento > :nth-child(4) { order: 4; }
          .tarius-ap-bento > :nth-child(5) { order: 5; }
          .tarius-ap-bento-tall {
            grid-column: auto;
            grid-row: auto;
            height: 240px;
          }
          .tarius-ap-bento-img-card {
            height: 240px;
          }
          .tarius-ap-bento-stat {
            flex-direction: row;
            align-items: center;
            justify-content: flex-start;
            gap: 16px;
            padding: 20px 24px;
          }
          .tarius-ap-bento-num {
            flex-shrink: 0;
            line-height: 1;
          }
          .tarius-ap-bento-text {
            max-width: none;
          }
          .tarius-ap-who-grid,
          .tarius-ap-what-grid {
            grid-template-columns: 1fr;
          }
          @media (max-width: 768px) {
            .tarius-ap-what-grid > .tarius-ap-what-card,
            .tarius-ap-what-grid.visible > .tarius-ap-what-card {
              animation: none !important;
              opacity: 0;
              transform: translateY(32px);
              transition: opacity 0.55s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .tarius-ap-what-grid > .tarius-ap-what-card.mobile-card-visible,
            .tarius-ap-what-grid.visible > .tarius-ap-what-card.mobile-card-visible {
              opacity: 1;
              transform: translateY(0);
            }
            .tarius-ap-what-card:active::before {
              transform: scaleY(1);
            }
            .tarius-ap-what-card:active {
              transform: translateY(-4px);
              box-shadow: 0 20px 44px -18px rgba(15, 23, 42, 0.14);
            }
            .tarius-ap-what-card:active .tarius-ap-what-icon {
              background-color: #ef0715;
              color: #ffffff;
              transform: scale(1.06);
            }
          }
          .tarius-ap-who-grid {
            gap: 26px;
          }
          .tarius-ap-who-paras {
            padding-top: 0;
          }
          .tarius-ap-meter-row {
            grid-template-columns: 1fr auto;
            gap: 14px 16px;
          }
          .tarius-ap-bars {
            grid-column: span 2;
            grid-row: 2;
            height: 20px;
            gap: 3px;
          }
          .tarius-ap-promise-sticky {
            min-height: auto !important;
            align-items: flex-start !important;
            padding-top: 0px;
            padding-bottom: 0px;
          }
          .tarius-ap-promise .tarius-ap-section-title {
            margin-top: 12px !important;
          }
          .tarius-ap-promise-grid {
            gap: 28px !important;
          }
          .tarius-ap-promise-stage {
            min-height: 195px !important;
            margin-top: 32px !important;
          }
          .tarius-ap-promise-stage > div {
            gap: 10px !important;
          }
          .tarius-ap-promise-stage p {
            margin-top: 8px !important;
          }
          .tarius-ap-promise-progress {
            margin-top: 2px !important;
          }
          .tarius-ap-promise-progress > button > div {
            margin-bottom: 6px !important;
          }
          .tarius-ap-promise-image img {
            transform: scale(1) !important;
          }
        }
        @media (min-width: 900px) and (max-width: 1440px) {
          html body .tarius-ap-what-desc {
            font-size: 22px !important;
            line-height: 1.5 !important;
          }
        }
      `}</style>

      <Navbar activeTab="About us" />

      <main id="top" style={{ flex: 1 }}>
        {/* HERO */}
        <section className="tarius-ap-hero">
          <div className="tarius-ap-wrap">
            <nav aria-label="Breadcrumb" className="tarius-ap-breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page" style={{ fontWeight: 500, color: '#1a1a1a' }}>
                About us
              </span>
            </nav>

            <div style={{ marginTop: 24, textAlign: 'center' }}>
              
              <h1 className="tarius-ap-hero-title">
                Engineering Precision. Delivering Excellence.
              </h1>
            </div>

            <div className="tarius-ap-bento">
              <div
                className="tarius-ap-bento-img-card"
                onMouseMove={handleTiltMove}
                onMouseLeave={handleTiltLeave}
              >
                <img
                  src={aboutEquipmentImg1}
                  alt="Semiconductor Wafer Processing System"
                  style={{ filter: 'sepia(0.22) saturate(0.88) brightness(1.03) contrast(0.98)' }}
                />
              </div>

              <div
                className="tarius-ap-bento-tall"
                onMouseMove={handleTiltMove}
                onMouseLeave={handleTiltLeave}
              >
                <img
                  src={aboutCleanroomImg}
                  alt="Semiconductor engineer inspecting silicon wafer in cleanroom"
                />
              </div>

              <div
                className="tarius-ap-bento-stat"
                onMouseMove={handleTiltMove}
                onMouseLeave={handleTiltLeave}
              >
                <span className="tarius-ap-bento-num">2012</span>
                <span className="tarius-ap-bento-text">
                  Established in Singapore, with a growing presence across Southeast Asia.
                </span>
              </div>

              <div
                className="tarius-ap-bento-stat"
                onMouseMove={handleTiltMove}
                onMouseLeave={handleTiltLeave}
              >
                <span className="tarius-ap-bento-num">3</span>
                <span className="tarius-ap-bento-text">
                  Built on three key principles: quality, precision, and efficiency.
                </span>
              </div>

              <div
                className="tarius-ap-bento-img-card"
                onMouseMove={handleTiltMove}
                onMouseLeave={handleTiltLeave}
              >
                <img
                  src={aboutEquipmentImg2}
                  alt="Automated Wafer Handling and Gas Control System"
                />
              </div>
            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section className="tarius-ap-who">
          <div ref={whoRef} className={`tarius-ap-wrap tarius-ap-who-grid ${whoVisible ? 'visible' : ''}`}>
            <div>
              <span className="tarius-ap-eyebrow">
                <span className="tarius-ap-eyebrow-dot" />
                Who we are
              </span>
              <h2 className="tarius-ap-section-title">
                Engineering Expertise You Can Rely On
              </h2>
            </div>
            <div className="tarius-ap-who-paras">
              {INTRO.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* WHAT WE DO */}
        <section ref={whatRef} className={`tarius-ap-what ${whatVisible ? 'visible' : ''}`}>
          <div className="tarius-ap-wrap">
            <div className="tarius-ap-what-header" style={{ textAlign: 'center' }}>
              <span className="tarius-ap-eyebrow">
                <span className="tarius-ap-eyebrow-dot" />
                What we do
              </span>
              <h2
                className="tarius-ap-section-title"
                style={{ maxWidth: 720, marginLeft: 'auto', marginRight: 'auto' }}
              >
                From Equipment to Engineering Excellence
              </h2>
              <p
                className="tarius-ap-what-desc"
                style={{
                  margin: '16px auto 0',
                  maxWidth: 620,
                  fontSize: 15,
                  lineHeight: 1.65,
                  color: '#3a3637',
                }}
              >
                We provide a wide range of products and engineering services to support
                semiconductor and solar manufacturing industries.
              </p>
            </div>

            <div ref={whatCardsRef} className={`tarius-ap-what-grid ${whatCardsVisible ? 'visible' : ''}`}>
              {WHAT_WE_DO.map((w) => (
                <article key={w.title} className="tarius-ap-what-card">
                  <span className="tarius-ap-what-icon">
                    <svg
                      viewBox="0 0 24 24"
                      width="22"
                      height="22"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {w.icon}
                    </svg>
                  </span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* OUR PROMISE */}
        <section className="tarius-ap-promise">
          <div className="tarius-ap-wrap">
            <PromiseMeters />
          </div>
        </section>

        {/* CTA BAND */}
        <section className="tarius-ap-cta-section">
          <div className="tarius-ap-wrap">
            <div ref={ctaRef} className={`tarius-ap-cta-box ${ctaVisible ? 'visible' : ''}`}>
              <h2>Let&apos;s Build Reliable Solutions Together.</h2>
              <p>
                Connect with our team to discuss your equipment and engineering requirements.
              </p>
              <a href="/contact" className="tarius-ap-cta-btn">
                Contact Our Team{' '}
                <svg
                  width="15"
                  height="15"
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
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
