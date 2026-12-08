import React, { useEffect, useRef, useState } from 'react';
import { fetchWithRetry } from '../utils/fetchWithRetry';
import serviceDesignImg from '../assets/service-design.jpg';
import serviceManufactureImg from '../assets/service-manufacture.jpg';
import serviceFabricationImg from '../assets/service-fabrication.jpg';
import serviceSparePartsImg from '../assets/service-spare-parts.jpg';
import serviceInstallationImg from '../assets/service-installation.jpg';
import serviceConsultationImg from '../assets/service-consultation.jpg';
import serviceFieldImg from '../assets/service-field.jpg';
import serviceGasVacuumImg from '../assets/service-gas-vacuum.jpg';

interface ServiceItem {
  id: number | string;
  slug?: string;
  title: string;
  description: string;
  image_url?: string | null;
  featured?: boolean;
}

const DEFAULT_IMAGE_BY_SLUG: Record<string, string> = {
  design: serviceDesignImg,
  manufacture: serviceManufactureImg,
  fabrication: serviceFabricationImg,
  'spare-parts': serviceSparePartsImg,
  installation: serviceInstallationImg,
  'process-consultation': serviceConsultationImg,
  'field-service': serviceFieldImg,
  'gas-vacuum': serviceGasVacuumImg,
};

export const Services: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [eyebrowVisible, setEyebrowVisible] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);
  const [cardScales, setCardScales] = useState<number[]>([]);

  useEffect(() => {
    fetchWithRetry('/api/services')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setServices(data.data);
          setCardScales(data.data.map(() => 0.72));
        }
      })
      .catch(() => {
        setServices([]);
      });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      setEyebrowVisible(rect.top < vh * 0.88);
      setContentVisible(rect.top < vh * 0.74);

      const nextScales = services.map((_, idx) => {
        const cardEl = cardRefs.current[idx];
        if (!cardEl) return 0.72;
        const cardRect = cardEl.getBoundingClientRect();
        const progress = Math.min(
          1,
          Math.max(0, (vh * 0.95 - cardRect.top) / (vh * 0.45))
        );
        return 0.72 + 0.28 * progress;
      });
      setCardScales(nextScales);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [services]);

  return (
    <>
      <style>{`
        .tarius-services-section {
          width: 100%;
          background-color: transparent;
          padding: 80px 24px 110px;
          display: flex;
          justify-content: center;
          box-sizing: border-box;
        }

        .tarius-services-container {
          width: 100%;
          max-width: 1120px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .tarius-services-header {
          text-align: center;
          max-width: 920px;
          margin-bottom: 64px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .tarius-services-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 500ms ease-out, transform 500ms ease-out;
        }

        .tarius-services-eyebrow.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-services-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
          display: inline-block;
        }

        .tarius-services-eyebrow-text {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 100%;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-services-title {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 48px;
          font-weight: 500;
          line-height: 114%;
          letter-spacing: 0px;
          text-align: center;
          color: #1a1a1a;
          margin: 0 0 16px 0;
          opacity: 0;
          transform: translateY(48px);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) 80ms;
        }

        .tarius-services-title.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-services-subtitle {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 400;
          line-height: 1.5;
          letter-spacing: 0;
          text-align: center;
          color: #4b5563;
          margin: 0;
          max-width: 1000px;
          opacity: 0;
          transform: translateY(48px);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) 160ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) 160ms;
        }

        .tarius-services-subtitle.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-services-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          column-gap: 160px;
          row-gap: 84px;
          align-items: start;
        }

        .tarius-service-card {
          display: flex;
          flex-direction: column;
          text-align: left;
          cursor: pointer;
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tarius-service-card.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-service-card.staggered {
          padding-top: 80px;
        }

        .tarius-service-image-wrap {
          width: 100%;
          aspect-ratio: 16 / 10;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 26px;
          background-color: #dcdcdc;
        }

        .tarius-service-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 400ms ease;
        }

        .tarius-service-card:hover .tarius-service-image {
          transform: scale(1.03);
        }

        .tarius-service-body {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
        }

        .tarius-service-text {
          flex: 1;
        }

        .tarius-service-title {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 34px;
          font-weight: 400;
          line-height: 100%;
          letter-spacing: -0.7px;
          color: #1a1a1a;
          margin: 0 0 14px 0;
        }

        .tarius-service-desc {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 400;
          line-height: 160%;
          letter-spacing: 0;
          color: #6b7280;
          margin: 0;
        }

        .tarius-service-arrow-btn {
          width: 46px;
          height: 46px;
          margin-top: 24px;
          border-radius: 50%;
          background-color: #e2e2e2;
          color: #1a1a1a;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          position: relative;
          overflow: hidden;
          transition: background-color 350ms cubic-bezier(0.22, 1, 0.36, 1), color 350ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tarius-service-card:hover .tarius-service-arrow-btn {
          background-color: #ef0715;
          color: #ffffff;
        }

        .tarius-service-arrow-icon {
          width: 20px;
          height: 20px;
          position: absolute;
          transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tarius-service-card:hover .tarius-service-arrow-icon {
          transform: rotate(45deg);
        }

        .tarius-service-arrow-icon.primary {
          transform: rotate(0deg);
        }

        .tarius-service-arrow-icon.secondary {
          display: none;
        }

        .tarius-service-card:hover .tarius-service-arrow-icon.primary {
          transform: rotate(45deg);
        }

        @media (max-width: 820px) {
          .tarius-services-section {
            padding: 48px 16px;
          }
          .tarius-services-title {
            font-size: 32px;
          }
          .tarius-services-subtitle {
            font-size: 16px;
          }
          .tarius-services-grid {
            grid-template-columns: 1fr;
            row-gap: 28px;
          }
          .tarius-service-title {
            font-size: 24px;
          }
          .tarius-service-desc {
            font-size: 15px;
          }
          .tarius-service-card.staggered {
            padding-top: 0;
          }
          .tarius-services-header {
            margin-bottom: 32px;
          }
        }

        @media (min-resolution: 1.4dppx) and (max-resolution: 1.65dppx) {
          .tarius-service-image-wrap {
            aspect-ratio: 16 / 13;
            max-height: 320px;
          }
        }
      `}</style>

      <section ref={sectionRef} className="tarius-services-section" id="services">
        <div className="tarius-services-container">
          <div className="tarius-services-header">
            <div
              className={`tarius-services-eyebrow ${
                eyebrowVisible ? 'visible' : ''
              }`}
            >
              <span className="tarius-services-dot" aria-hidden="true" />
              <span className="tarius-services-eyebrow-text">OUR SERVICES</span>
            </div>

            <h2
              className={`tarius-services-title ${
                contentVisible ? 'visible' : ''
              }`}
            >
              Everything your line needs, from one partner
            </h2>

            <p
              className={`tarius-services-subtitle ${
                contentVisible ? 'visible' : ''
              }`}
            >
              From design and manufacture to installation and field service, one Singapore-based team
              <br />
              supports your equipment at every stage of its life.
            </p>
          </div>

          <div className="tarius-services-grid">
            {services.map((service, index) => {
              const isStaggered = index % 2 === 1;
              const imgSrc =
                service.image_url ||
                (service.slug && DEFAULT_IMAGE_BY_SLUG[service.slug]) ||
                serviceDesignImg;
              return (
                <article
                  key={service.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className={`tarius-service-card ${
                    isStaggered ? 'staggered' : ''
                  } ${contentVisible ? 'visible' : ''}`}
                  style={{ transitionDelay: `${(index % 2) * 100}ms` }}
                >
                  <div
                    className="tarius-service-image-wrap"
                    style={{
                      transform: `scale(${cardScales[index] ?? 0.72})`,
                      transformOrigin: 'center center',
                      transition: 'transform 120ms ease-out',
                    }}
                  >
                    <img
                      src={imgSrc}
                      alt={service.title}
                      className="tarius-service-image"
                      loading="lazy"
                    />
                  </div>

                  <div className="tarius-service-body">
                    <div className="tarius-service-text">
                      <h3 className="tarius-service-title">{service.title}</h3>
                      <p className="tarius-service-desc">
                        {service.description}
                      </p>
                    </div>

                    <span
                      className={`tarius-service-arrow-btn ${
                        service.featured ? 'featured' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        className="tarius-service-arrow-icon primary"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                      <svg
                        className="tarius-service-arrow-icon secondary"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

export default Services;
