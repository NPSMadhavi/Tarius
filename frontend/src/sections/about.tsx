import React, { useEffect, useRef, useState } from 'react';

interface AboutProps {
  onLearnMoreClick?: () => void;
}

interface WordToken {
  text: string;
  highlight?: boolean;
}

const ABOUT_WORDS: WordToken[] = [
  { text: 'Established' },
  { text: 'in' },
  { text: 'Singapore' },
  { text: 'in' },
  { text: '2012,' },
  { text: 'Tarius', highlight: true },
  { text: 'Technology', highlight: true },
  { text: 'is' },
  { text: 'a' },
  { text: 'trusted' },
  { text: 'provider' },
  { text: 'of' },
  { text: 'semiconductor', highlight: true },
  { text: 'and', highlight: true },
  { text: 'solar', highlight: true },
  { text: 'equipment,', highlight: true },
  { text: 'components,' },
  { text: 'and' },
  { text: 'engineering' },
  { text: 'services.' },
  { text: 'With' },
  { text: 'a' },
  { text: 'strong' },
  { text: 'focus' },
  { text: 'on' },
  { text: 'quality,', highlight: true },
  { text: 'precision,', highlight: true },
  { text: 'and', highlight: true },
  { text: 'innovation,', highlight: true },
  { text: 'we' },
  { text: 'deliver' },
  { text: 'reliable' },
  { text: 'products,' },
  { text: 'repair' },
  { text: 'and' },
  { text: 'refurbishment' },
  { text: 'solutions,' },
  { text: 'and' },
  { text: 'efficient' },
  { text: 'technical' },
  { text: 'support' },
  { text: 'to' },
  { text: 'meet' },
  { text: 'the' },
  { text: 'evolving' },
  { text: 'needs' },
  { text: 'of' },
  { text: 'our' },
  { text: 'customers' },
  { text: 'across' },
  { text: 'Southeast', highlight: true },
  { text: 'Asia.', highlight: true },
];

export const About: React.FC<AboutProps> = ({ onLearnMoreClick }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealProgress, setRevealProgress] = useState(0);
  const [eyebrowVisible, setEyebrowVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      setEyebrowVisible(rect.top < vh * 0.88);
      const start = vh * 0.78;
      const end = vh * 0.12;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      setRevealProgress(progress);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const totalWords = ABOUT_WORDS.length;

  return (
    <>
      <style>{`
        .tarius-about-section {
          width: 100%;
          background-color: transparent;
          padding: 28px 24px 80px;
          display: flex;
          justify-content: center;
          align-items: center;
          box-sizing: border-box;
        }

        .tarius-about-container {
          width: 100%;
          max-width: 1120px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .tarius-about-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 34px;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 500ms ease-out, transform 500ms ease-out;
        }

        .tarius-about-eyebrow.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-about-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
          display: inline-block;
        }

        .tarius-about-eyebrow-text {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 100%;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-about-statement {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 38px;
          font-weight: 600;
          line-height: 145%;
          letter-spacing: 0px;
          text-align: center;
          color: #c7c7c7;
          margin: 0 0 38px 0;
        }

        .tarius-about-word {
          transition: color 500ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tarius-about-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background-color: #ef0715;
          color: #ffffff;
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          height: 46px;
          padding: 0 24px;
          border-radius: 9999px;
          text-decoration: none;
          transition: background-color 0.2s ease, transform 0.2s ease;
          border: none;
          cursor: pointer;
        }

        .tarius-about-btn:hover {
          background-color: #c90010;
          transform: translateY(-1px);
        }

        .tarius-about-btn:active {
          transform: translateY(0) scale(0.98);
        }

        @media (max-width: 1279px) {
          .tarius-about-section {
            padding: clamp(28px, 3vw, 36px) clamp(18px, 3vw, 24px) clamp(48px, 6vw, 80px);
          }
          .tarius-about-container {
            max-width: clamp(680px, 74vw, 1120px);
          }
          .tarius-about-eyebrow {
            margin-bottom: clamp(20px, 2.5vw, 34px);
          }
          .tarius-about-statement {
            line-height: 1.45;
            margin-bottom: clamp(24px, 3vw, 40px);
          }
        }

        @media (max-height: 640px) {
          .tarius-about-section {
            padding-top: 72px;
            padding-bottom: 48px;
          }
          .tarius-about-container {
            max-width: 820px;
          }
          .tarius-about-eyebrow {
            margin-bottom: 20px;
          }
          .tarius-about-statement {
            font-size: 26px;
            line-height: 1.42;
            margin-bottom: 24px;
          }
        }

        @media (max-width: 768px) {
          .tarius-about-section {
            padding: 40px 20px 64px;
          }
          .tarius-about-statement {
            font-size: 1.15rem !important;
            margin-bottom: 28px;
          }
        }

        @media (min-resolution: 1.4dppx) and (max-resolution: 1.65dppx) {
          .tarius-about-container {
            max-width: 94vw;
          }
        }

        @media (min-resolution: 1.4dppx) and (max-resolution: 1.65dppx) {
          .tarius-about-section {
            padding-top: 10px;
          }
        }
      `}</style>

      <section ref={sectionRef} className="tarius-about-section" id="about">
        <div className="tarius-about-container">
          <div className={`tarius-about-eyebrow ${eyebrowVisible ? 'visible' : ''}`}>
            <span className="tarius-about-dot" aria-hidden="true" />
            <span className="tarius-about-eyebrow-text">ABOUT US</span>
          </div>

          <p className="tarius-about-statement">
            {ABOUT_WORDS.map((word, index) => {
              const isRevealed = revealProgress * totalWords > index + 0.5;
              const color = isRevealed
                ? word.highlight
                  ? '#ef0715'
                  : '#1a1a1a'
                : '#c7c7c7';

              return (
                <React.Fragment key={`${word.text}-${index}`}>
                  <span className="tarius-about-word" style={{ color }}>
                    {word.text}
                  </span>
                  {index < totalWords - 1 ? ' ' : ''}
                </React.Fragment>
              );
            })}
          </p>

          <a
            href="/about"
            className="tarius-about-btn"
            onClick={(e) => {
              if (onLearnMoreClick) {
                e.preventDefault();
                onLearnMoreClick();
              }
            }}
          >
            <span>Learn More</span>
            <svg
              width="16"
              height="16"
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
      </section>
    </>
  );
};

export default About;
