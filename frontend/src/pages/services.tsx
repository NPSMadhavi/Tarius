import { useEffect, useRef, useState } from 'react';
import { fetchWithRetry } from '../utils/fetchWithRetry';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import serviceDesignImg from '../assets/service-design.jpg';
import serviceManufactureImg from '../assets/service-manufacture.jpg';
import serviceFabricationImg from '../assets/service-fabrication.jpg';
import serviceSparePartsImg from '../assets/service-spare-parts.jpg';
import serviceInstallationImg from '../assets/service-installation.jpg';
import serviceConsultationImg from '../assets/service-consultation.jpg';
import serviceFieldImg from '../assets/service-field.jpg';
import serviceGasVacuumImg from '../assets/service-gas-vacuum.jpg';

const DEFAULT_IMAGE_BY_SLUG: Record<string, string> = {
  design: serviceDesignImg,
  manufacture: serviceManufactureImg,
  fabrication: serviceFabricationImg,
  'spare-parts': serviceSparePartsImg,
  installation: serviceInstallationImg,
  consultation: serviceConsultationImg,
  'process-consultation': serviceConsultationImg,
  'field-service': serviceFieldImg,
  field: serviceFieldImg,
  'gas-vacuum': serviceGasVacuumImg,
  'gas-vacuum-systems': serviceGasVacuumImg,
};

interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  image_url?: string | null;
}

export default function ServicesPage() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [ctaVisible, setCtaVisible] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>(() => {
    try {
      const cached = sessionStorage.getItem('tarius_services_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [loading, setLoading] = useState(() => {
    try {
      return !sessionStorage.getItem('tarius_services_cache');
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.tarius-sp-card'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [services, loading]);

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
    window.scrollTo(0, 0);
    fetchWithRetry('/api/services')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.data)) {
          setServices(data.data);
          try {
            sessionStorage.setItem('tarius_services_cache', JSON.stringify(data.data));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // ignore
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="tarius-sp-root">
      <style>{`
        .tarius-sp-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: #ffffff;
          font-family: 'Poppins', 'Inter', sans-serif;
          color: #1a1a1a;
        }

        .tarius-sp-root main {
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

        .tarius-sp-wrap {
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          box-sizing: border-box;
        }

        .tarius-sp-hero {
          background: linear-gradient(to bottom, #f6f6f6, #efefef);
          padding: 150px 0 64px;
          text-align: center;
        }

        .tarius-sp-breadcrumb {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          color: #6b7280;
        }

        .tarius-sp-breadcrumb a {
          color: inherit;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .tarius-sp-breadcrumb a:hover {
          color: #ef0715;
        }

        .tarius-sp-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 24px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-sp-eyebrow-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
        }

        @keyframes tariusSpSlideUp {
          from {
            opacity: 0;
            transform: translateY(44px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes tariusSpCardFadeIn {
          from {
            opacity: 0;
            transform: scale(0.97);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .tarius-sp-title {
          margin: 16px auto 0;
          max-width: 1000px;
          font-size: clamp(34px, 4.4vw, 60px);
          font-weight: 500;
          line-height: 1.1;
          letter-spacing: -0.015em;
          color: #1a1a1a;
          animation: tariusSpSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .tarius-sp-sub {
          margin: 20px auto 0;
          max-width: 680px;
          font-size: 15px;
          line-height: 1.65;
          color: #3a3637;
          animation: tariusSpSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        /* SERVICES GRID */
        .tarius-sp-grid-section {
          padding: 56px 0 32px;
          background-color: #f7f7f7;
        }

        .tarius-sp-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .tarius-sp-grid > * {
          opacity: 0;
        }

        .tarius-sp-grid > *.visible {
          animation: tariusSpCardFadeIn 750ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        .tarius-sp-card {
          position: relative;
          display: grid;
          grid-template-columns: 1fr 38%;
          min-height: 230px;
          overflow: hidden;
          border-radius: 16px;
          background-color: #f1f1f1;
          text-decoration: none;
          color: inherit;
        }

        .tarius-sp-card-fill {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          right: 38%;
          background-color: #ef0715;
          transform-origin: bottom;
          transform: scaleY(0);
          transition: transform 0.5s cubic-bezier(0.7, 0, 0.2, 1);
          z-index: 0;
        }

        .tarius-sp-card:hover .tarius-sp-card-fill,
        .tarius-sp-card:focus-visible .tarius-sp-card-fill {
          transform: scaleY(1);
        }

        .tarius-sp-card-body {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          padding: 24px;
        }

        .tarius-sp-card-num {
          font-size: 12px;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: #ef0715;
          transition: color 0.3s ease;
        }

        .tarius-sp-card:hover .tarius-sp-card-num,
        .tarius-sp-card:focus-visible .tarius-sp-card-num {
          color: rgba(255, 255, 255, 0.85);
        }

        .tarius-sp-card-title {
          margin: 8px 0 0;
          font-size: clamp(18px, 1.6vw, 23px);
          font-weight: 500;
          line-height: 1.25;
          letter-spacing: -0.005em;
          color: #1a1a1a;
          transition: color 0.3s ease;
        }

        .tarius-sp-card:hover .tarius-sp-card-title,
        .tarius-sp-card:focus-visible .tarius-sp-card-title {
          color: #ffffff;
        }

        .tarius-sp-card-desc {
          margin: 10px 0 0;
          font-size: 13.5px;
          line-height: 1.6;
          color: #6b7280;
          transition: color 0.3s ease;
        }

        .tarius-sp-card:hover .tarius-sp-card-desc,
        .tarius-sp-card:focus-visible .tarius-sp-card-desc {
          color: rgba(255, 255, 255, 0.88);
        }

        .tarius-sp-card-cta {
          margin-top: auto;
          padding-top: 20px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #1a1a1a;
          transition: color 0.3s ease;
        }

        .tarius-sp-card:hover .tarius-sp-card-cta,
        .tarius-sp-card:focus-visible .tarius-sp-card-cta {
          color: #ffffff;
        }

        .tarius-sp-card-arrow {
          transition: transform 0.3s ease;
        }

        .tarius-sp-card:hover .tarius-sp-card-arrow {
          transform: translateX(4px);
        }

        .tarius-sp-card-media {
          position: relative;
          overflow: hidden;
        }

        .tarius-sp-card-media img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
          display: block;
        }

        .tarius-sp-card:hover .tarius-sp-card-media img {
          transform: scale(1.06);
        }

        /* CTA BAND */
        .tarius-sp-cta-section {
          padding: 48px 0 96px;
          background-color: #f7f7f7;
        }

        .tarius-sp-cta-box {
          border-radius: 24px;
          background: radial-gradient(circle at 50% 0%, rgba(239, 7, 21, 0.28), transparent 65%), #141414;
          padding: 96px 32px;
          text-align: center;
          color: #ffffff;
          opacity: 0;
          transform: translateY(60px);
          transition: opacity 1100ms cubic-bezier(0.16, 1, 0.3, 1), transform 1100ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-sp-cta-box.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-sp-cta-box h2 {
          margin: 0 auto;
          max-width: 680px;
          font-size: clamp(28px, 3.2vw, 44px);
          font-weight: 500;
          line-height: 1.15;
          color: #ffffff;
        }

        .tarius-sp-cta-box p {
          margin: 14px auto 28px;
          max-width: 680px;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.78);
        }

        .tarius-sp-cta-btn {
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

        .tarius-sp-cta-btn:hover {
          background-color: #c80611;
        }

        @media (max-width: 520px) {
          .tarius-sp-card { grid-template-columns: 1fr; }
          .tarius-sp-card-media { height: 160px; grid-row: 1; }
        }

        @media (max-width: 900px) {
          .tarius-sp-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <Navbar activeTab="Services" />

      <main id="top" style={{ flex: 1 }}>
        <section className="tarius-sp-hero">
          <div className="tarius-sp-wrap">
            <nav aria-label="Breadcrumb" className="tarius-sp-breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page" style={{ fontWeight: 500, color: '#1a1a1a' }}>
                Services
              </span>
            </nav>
            <div>
              
            </div>
            <h1 className="tarius-sp-title">
              Everything your line needs, from one partner
            </h1>
            <p className="tarius-sp-sub">
              From design and manufacture to installation and field service, one
              Singapore-based team supports your equipment at every stage of its life.
            </p>
          </div>
        </section>

        <section className="tarius-sp-grid-section">
          <div className="tarius-sp-wrap">
            {loading ? (
              <p style={{ textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
                Loading services...
              </p>
            ) : services.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
                No services available.
              </p>
            ) : (
              <div ref={gridRef} className="tarius-sp-grid">
                {services.map((service, index) => (
                  <a
                    key={service.id}
                    href="/contact"
                    aria-label={`Enquire about ${service.title}`}
                    className="tarius-sp-card"
                    style={{ animationDelay: `${(index % 2) * 180}ms` }}
                  >
                    <span aria-hidden="true" className="tarius-sp-card-fill" />
                    <div className="tarius-sp-card-body">
                      <span className="tarius-sp-card-num">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="tarius-sp-card-title">{service.title}</h3>
                      <p className="tarius-sp-card-desc">{service.description}</p>
                      <span className="tarius-sp-card-cta">
                        Enquire Now
                        <span aria-hidden="true" className="tarius-sp-card-arrow">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </svg>
                        </span>
                      </span>
                    </div>
                    <div className="tarius-sp-card-media">
                      <img
                        src={
                          service.image_url ||
                          (service.slug && DEFAULT_IMAGE_BY_SLUG[service.slug]) ||
                          serviceDesignImg
                        }
                        alt={service.title}
                        loading="lazy"
                      />
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="tarius-sp-cta-section">
          <div className="tarius-sp-wrap">
            <div ref={ctaRef} className={`tarius-sp-cta-box ${ctaVisible ? 'visible' : ''}`}>
              <h2>Let&apos;s Build Reliable Solutions Together.</h2>
              <p>
                Connect with our team to discuss your equipment and engineering requirements.
              </p>
              <a href="/contact" className="tarius-sp-cta-btn">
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
