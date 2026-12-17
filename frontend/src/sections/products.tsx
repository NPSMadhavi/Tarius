import React, { useEffect, useRef, useState } from 'react';
import { fetchWithRetry } from '../utils/fetchWithRetry';
import tariusLogo from '../assets/tarius-logo.png';

interface ProductItem {
  id: number;
  name: string;
  model?: string | null;
  description: string;
  image_url?: string | null;
}

export const Products: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const resumeTimerRef = useRef<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [eyebrowVisible, setEyebrowVisible] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);

  useEffect(() => {
    fetchWithRetry('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setProducts(data.data);
          setActiveIndex(Math.floor(data.data.length / 2));
        }
      })
      .catch(() => {
        setProducts([]);
      });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      setEyebrowVisible(rect.top < vh * 0.88);
      setContentVisible(rect.top < vh * 0.74);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (products.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % products.length);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [products.length, isPaused]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const pauseAutoScroll = () => {
    setIsPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
      resumeTimerRef.current = null;
    }, 5000);
  };

  const handlePrev = () => {
    if (products.length === 0) return;
    pauseAutoScroll();
    setActiveIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleNext = () => {
    if (products.length === 0) return;
    pauseAutoScroll();
    setActiveIndex((prev) => (prev + 1) % products.length);
  };

  const activeProduct = products[activeIndex];
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <>
      <style>{`
        .tarius-products-section {
          width: 100%;
          background-color: transparent;
          padding: 80px 0 110px;
          display: flex;
          justify-content: center;
          box-sizing: border-box;
          overflow: hidden;
        }

        .tarius-products-container {
          width: 100%;
          max-width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .tarius-products-header {
          text-align: center;
          max-width: 1400px;
          padding: 0 24px;
          margin-bottom: 52px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-sizing: border-box;
        }

        .tarius-products-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 500ms ease-out, transform 500ms ease-out;
        }

        .tarius-products-eyebrow.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-products-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
          display: inline-block;
        }

        .tarius-products-eyebrow-text {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 100%;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-products-title {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 48px;
          font-weight: 500;
          line-height: 114%;
          letter-spacing: 0px;
          text-align: center;
          color: #1a1a1a;
          margin: 0 0 18px 0;
          opacity: 0;
          transform: translateY(48px);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) 80ms;
        }

        .tarius-products-title.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-products-subtitle {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 22px;
          font-weight: 400;
          line-height: 1.5;
          letter-spacing: 0;
          text-align: center;
          color: #4b5563;
          margin: 0;
          max-width: 1400px;
          opacity: 0;
          transform: translateY(48px);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) 160ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) 160ms;
        }

        .tarius-products-subtitle.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* 3D Coverflow Carousel */
        .tarius-coverflow-stage {
          position: relative;
          width: 100%;
          height: 460px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 28px;
          perspective: 1100px;
        }

        .tarius-coverflow-card {
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.12);
          border: 1px solid rgba(229, 231, 235, 0.8);
          overflow: hidden;
          cursor: pointer;
          transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, z-index 0ms;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tarius-coverflow-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 4px;
          box-sizing: border-box;
          display: block;
          transition: transform 300ms ease;
        }

        .tarius-coverflow-card--center:hover .tarius-coverflow-img {
          transform: scale(1.08);
        }

        .tarius-coverflow-placeholder {
          padding: 24px;
          text-align: center;
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 600;
          color: #6b7280;
        }

        .tarius-product-active-info {
          text-align: center;
          margin-bottom: 22px;
          min-height: 60px;
        }

        .tarius-product-active-name {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 22px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 6px 0;
        }

        .tarius-product-active-desc {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 14px;
          color: #6b7280;
          margin: 0;
          min-height: 22px;
        }

        .tarius-coverflow-controls {
          display: inline-flex;
          align-items: center;
          gap: 16px;
        }

        .tarius-coverflow-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          color: #1a1a1a;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 180ms ease, background-color 180ms ease;
        }

        .tarius-coverflow-btn:hover {
          border-color: #ef0715;
          color: #ef0715;
        }

        .tarius-coverflow-counter {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: #4b5563;
          min-width: 54px;
          text-align: center;
        }

        @media (max-width: 640px) {
          .tarius-products-section {
            padding: 48px 16px;
          }
          .tarius-products-header {
            margin-bottom: 24px;
          }
          .tarius-products-title {
            font-size: 32px;
          }
          .tarius-products-subtitle {
            font-size: 16px;
          }
          .tarius-coverflow-stage {
            height: 290px;
          }
          .tarius-coverflow-card {
            width: 220px;
            height: 220px;
          }
        }

        @media (min-resolution: 1.2dppx) and (max-resolution: 1.35dppx) {
          .tarius-coverflow-stage {
            height: 360px;
          }
          .tarius-coverflow-card {
            width: 300px;
            height: 300px;
          }
        }

        @media (min-resolution: 1.4dppx) and (max-resolution: 1.65dppx) {
          .tarius-coverflow-stage {
            height: clamp(280px, 45vw, 460px);
            perspective: 1100px;
          }
          .tarius-coverflow-card {
            width: clamp(220px, 41vw, 420px);
            height: clamp(220px, 41vw, 420px);
          }
        }
      `}</style>

      <section ref={sectionRef} className="tarius-products-section" id="products">
        <div className="tarius-products-container">
          <div className="tarius-products-header">
            <div
              className={`tarius-products-eyebrow ${
                eyebrowVisible ? 'visible' : ''
              }`}
            >
              <span className="tarius-products-dot" aria-hidden="true" />
              <span className="tarius-products-eyebrow-text">OUR PRODUCTS</span>
            </div>

            <h2
              className={`tarius-products-title ${
                contentVisible ? 'visible' : ''
              }`}
            >
              Precision Equipment.
              <br className="tarius-products-mobile-br" />
              {' '}Reliable
              <br className="tarius-products-desktop-br" />
              {' '}Solutions.
            </h2>

            <p
              className={`tarius-products-subtitle ${
                contentVisible ? 'visible' : ''
              }`}
            >
              We offer a wide range of semiconductor and solar equipment,
              specialized systems, spare parts, and consumables. Each is designed to deliver reliable performance and support
              efficient manufacturing.
            </p>
          </div>

          {products.length > 0 && (
            <>
              <div
                className="tarius-coverflow-stage"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                {products.map((product, index) => {
                  const n = products.length;
                  let offset = index - activeIndex;
                  if (offset > n / 2) offset -= n;
                  if (offset < -n / 2) offset += n;
                  const a = Math.abs(offset);
                  const isVisible = a <= 5;
                  if (!isVisible) return null;

                  const sg = Math.sign(offset);
                  const lead = Math.min(a, 1);
                  const dpr = window.devicePixelRatio || 1;
                  const vw = window.innerWidth;
                  const isMobile = vw <= 768;
                  // At 150% scale viewport is ~683px — scale everything to fit
                  const scaleFactor = dpr >= 1.4
                    ? Math.min(0.54, (vw / 1024) * 0.54)
                    : dpr >= 1.2 ? 0.72 : 1;
                  const cs = 380 * scaleFactor;
                  const gap = 155 * scaleFactor;
                  const x = isMobile
                    ? sg * lead * 200
                    : sg * (lead * cs * 0.78 + Math.max(0, a - 1) * gap);
                  const z = -lead * 150 - Math.max(0, a - 1) * 60;
                  const rotateY = -sg * lead * 38;
                  const isCenter = offset === 0;
                  const isHovered = isCenter && hoveredIndex === index;
                  const scale = (1 + (1 - lead) * 0.08) * (isHovered ? 1.06 : 1) * (!isMobile && dpr >= 1.4 ? 1.15 : 1);
                  const zIndex = isHovered ? 120 : 100 - Math.round(a * 10);
                  const opacity = isMobile ? (a > 1.5 ? 0 : 1) : (a > 4.2 ? 0 : 1);

                  return (
                    <div
                      key={product.id}
                      className={`tarius-coverflow-card${isCenter ? ' tarius-coverflow-card--center' : ''}`}
                      onClick={() => {
                        if (index === activeIndex) {
                          window.location.href = `/products?id=${product.id}&from=home`;
                        } else {
                          setActiveIndex(index);
                        }
                      }}
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      style={{
                        transform: `translateX(${x}px) translateZ(${z}px) rotateY(${rotateY}deg) scale(${scale})`,
                        zIndex,
                        opacity,
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="tarius-coverflow-img"
                        />
                      ) : (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            padding: '10px',
                            boxSizing: 'border-box',
                            backgroundColor: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              borderRadius: '12px',
                              border: '1px solid #e5e7eb',
                              backgroundColor: '#f8f9fb',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '16px',
                              boxSizing: 'border-box',
                              textAlign: 'center',
                            }}
                          >
                            <svg
                              width="98"
                              height="98"
                              viewBox="0 0 64 64"
                              fill="none"
                              stroke="#94a3b8"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              style={{ marginBottom: '12px', flexShrink: 0 }}
                            >
                              <rect x="18" y="18" width="28" height="28" rx="4" />
                              <rect x="25" y="25" width="14" height="14" rx="2" />
                              <path d="M24 10v8M32 10v8M40 10v8" />
                              <path d="M24 46v8M32 46v8M40 46v8" />
                              <path d="M10 24h8M10 32h8M10 40h8" />
                              <path d="M46 24h8M46 32h8M46 40h8" />
                            </svg>
                            <img
                              src={tariusLogo}
                              alt="Tarius Technology"
                              style={{
                                height: '24px',
                                width: 'auto',
                                objectFit: 'contain',
                                marginBottom: '10px',
                                pointerEvents: 'none',
                              }}
                            />
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                letterSpacing: '0.1em',
                                textTransform: 'uppercase',
                                color: '#6b7280',
                                lineHeight: 1.3,
                              }}
                            >
                              NO IMAGE AVAILABLE
                            </span>
                           
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {activeProduct && (
                <div className="tarius-product-active-info">
                  <h3 className="tarius-product-active-name">
                    {activeProduct.name}
                  </h3>
                  <p className="tarius-product-active-desc">
                    {activeProduct.model || activeProduct.description}
                  </p>
                </div>
              )}

              <div className="tarius-coverflow-controls">
                <button
                  type="button"
                  className="tarius-coverflow-btn"
                  onClick={handlePrev}
                  aria-label="Previous product"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <span className="tarius-coverflow-counter">
                  {pad(activeIndex + 1)} / {pad(products.length)}
                </span>
                <button
                  type="button"
                  className="tarius-coverflow-btn"
                  onClick={handleNext}
                  aria-label="Next product"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default Products;
