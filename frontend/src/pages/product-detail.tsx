import { useEffect, useState } from 'react';
import tariusLogo from '../assets/tarius-logo.png';

export function ProductPlaceholder({ category: _category }: { category: string }) {
  void _unusedPlaceholderHelper;
  return (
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
  );
}

function _unusedPlaceholderHelper() {
  const c = '';
  const p = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        background: 'radial-gradient(circle at 30% 20%, #ffffff, #eceef1)',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <svg viewBox="0 0 48 48" width="52" height="52" style={{ color: '#ef0715', opacity: 0.8 }} aria-hidden="true">
          {c.includes('furnace') ? (
            <g {...p}>
              <rect x="8" y="8" width="32" height="32" rx="3" />
              <path d="M8 16h32M8 24h32M8 32h32" />
              <path d="M13 12h8M13 20h12M13 28h10M13 36h14" strokeWidth={2.2} />
            </g>
          ) : c.includes('control') ? (
            <g {...p}>
              <rect x="6" y="9" width="36" height="24" rx="3" />
              <path d="M18 39h12M24 33v6" />
              <path d="M12 27l6-7 5 4 7-9 6 5" strokeWidth={2} />
            </g>
          ) : c.includes('dispensing') ? (
            <g {...p}>
              <rect x="18" y="5" width="12" height="20" rx="2" />
              <path d="M16 25h16l-3 8H19z" />
              <path d="M24 33v6" strokeWidth={2} />
              <circle cx="24" cy="43" r="1.6" fill="currentColor" />
            </g>
          ) : c.includes('clean') || c.includes('dry') ? (
            <g {...p}>
              <circle cx="24" cy="26" r="15" />
              <circle cx="24" cy="26" r="3" />
              <path d="M24 11a15 15 0 0 1 13 7.5" strokeWidth={2.2} />
            </g>
          ) : (
            <g {...p}>
              <path d="M6 18h14v12H6M42 18H28v12h14" />
              <rect x="20" y="14" width="8" height="20" rx="2" />
              <path d="M24 14V7M19 7h10" strokeWidth={2} />
              <circle cx="24" cy="24" r="2" />
            </g>
          )}
        </svg>
        <span
          style={{
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#6b7280',
          }}
        >
          Image coming soon
        </span>
      </div>
    </div>
  );
}

export interface ProductImageItem {
  url: string;
  is_cover?: boolean;
}

export interface ProductSpecTable {
  tableTitle?: string;
  tableHeading?: string;
  columns: string[];
  rows: string[][];
  notes?: string;
}

export interface ProductSpecSection {
  sectionHeading?: string;
  tableHeading?: string;
  columns?: string[];
  rows?: string[][];
  notes?: string;
  tables?: ProductSpecTable[];
}

export interface ProductFeatureSection {
  sectionHeading?: string;
  cards: { heading: string; points: string[] }[];
}

export interface ProductDetailRecord {
  id: number;
  name: string;
  model?: string | null;
  category: string;
  description: string;
  detailed_description?: string | null;
  specs?: string | null;
  image_url?: string | null;
  images?: ProductImageItem[];
  spec_section?: ProductSpecSection | null;
  feature_section?: ProductFeatureSection | null;
}

interface ProductDetailViewProps {
  product: ProductDetailRecord;
  allProducts: ProductDetailRecord[];
  getDisplayCategory: (p: ProductDetailRecord) => string;
  onBack: () => void;
  onSelectCategory: (category: string) => void;
  onOpenProduct: (id: number) => void;
}

export default function ProductDetailView({
  product,
  allProducts,
  getDisplayCategory,
  onBack,
  onSelectCategory,
  onOpenProduct,
}: ProductDetailViewProps) {
  const [detailImgIdx, setDetailImgIdx] = useState(0);

  const galleryImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.map((img) => img.url)
      : product.image_url
      ? [product.image_url]
      : [];
  const activeGalleryImg = galleryImages[detailImgIdx] || galleryImages[0] || null;

  useEffect(() => {
    if (galleryImages.length <= 1) return;
    const timer = window.setInterval(() => {
      setDetailImgIdx((prev) => (prev + 1) % galleryImages.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [galleryImages.length]);

  const highlights = product.specs
    ? product.specs
        .split(/[,;•|]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const specTables: ProductSpecTable[] =
    product.spec_section?.tables && product.spec_section.tables.length > 0
      ? product.spec_section.tables.filter(
          (t) => Array.isArray(t.columns) && t.columns.length > 0 && Array.isArray(t.rows) && t.rows.length > 0
        )
      : product.spec_section &&
        Array.isArray(product.spec_section.columns) &&
        product.spec_section.columns.length > 0 &&
        Array.isArray(product.spec_section.rows) &&
        product.spec_section.rows.length > 0
      ? [
          {
            tableHeading: product.spec_section.tableHeading,
            columns: product.spec_section.columns,
            rows: product.spec_section.rows,
            notes: product.spec_section.notes,
          },
        ]
      : [];

  const hasSpecs = specTables.length > 0;

  const hasFeatures =
    !!product.feature_section &&
    Array.isArray(product.feature_section.cards) &&
    product.feature_section.cards.length > 0;

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aSame = getDisplayCategory(a) === getDisplayCategory(product) ? 0 : 1;
      const bSame = getDisplayCategory(b) === getDisplayCategory(product) ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, 3);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-pd-reveal]'));
    if (els.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [product.id]);

  return (
    <>
      <style>{`
        @keyframes tariusPdFadeUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .tarius-pp-detail-img-box {
          animation: tariusPdFadeUp 650ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .tarius-pp-detail-grid > div:last-child {
          animation: tariusPdFadeUp 650ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
        }
        [data-pd-reveal] {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        [data-pd-reveal].is-visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>
      {/* HEADER */}
      <section className="tarius-pp-detail">
        <div className="tarius-pp-wrap">
          <nav
            aria-label="Breadcrumb"
            className="tarius-pp-breadcrumb"
            style={{ justifyContent: 'flex-start', marginBottom: 20 }}
          >
            <a
              href="/"
              onClick={(e) => {
                if (new URLSearchParams(window.location.search).get('from') === 'home') {
                  e.preventDefault();
                  try {
                    sessionStorage.setItem('tarius_scroll_target', 'products');
                  } catch {
                    // ignore
                  }
                  window.location.href = '/';
                }
              }}
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            {new URLSearchParams(window.location.search).get('from') !== 'home' && (
              <>
                <a
                  href="/products"
                  onClick={(e) => {
                    e.preventDefault();
                    onBack();
                  }}
                >
                  Products
                </a>
                <span aria-hidden="true">/</span>
              </>
            )}
            <a
              href="/products"
              onClick={(e) => {
                e.preventDefault();
                onSelectCategory(getDisplayCategory(product));
              }}
            >
              {getDisplayCategory(product)}
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page" style={{ fontWeight: 500, color: '#1a1a1a' }}>
              {product.name}
            </span>
          </nav>

          <div className="tarius-pp-detail-grid">
            <div>
              <div className="tarius-pp-detail-img-box">
                {activeGalleryImg ? (
                  galleryImages.map((src, idx) => (
                    <img
                      key={`${src}-${idx}`}
                      src={src}
                      alt={product.name}
                      style={{
                        position: idx === 0 ? 'relative' : 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        opacity: idx === detailImgIdx ? 1 : 0,
                        transition: 'opacity 600ms ease',
                        pointerEvents: idx === detailImgIdx ? 'auto' : 'none',
                      }}
                    />
                  ))
                ) : (
                  <ProductPlaceholder category={getDisplayCategory(product)} />
                )}
              </div>
              {galleryImages.length > 1 && (
                <div
  className="tarius-pd-thumbnails"
  style={{
    display: 'flex',
    gap: 10,
    marginTop: 12,
    overflowX: 'auto',
    paddingBottom: 4,
  }}
>
                  {galleryImages.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDetailImgIdx(idx)}
                      style={{
                        width: 92,
                        height: 76,
                        flexShrink: 0,
                        borderRadius: 12,
                        border:
                          idx === detailImgIdx
                            ? '2px solid #ef0715'
                            : '2px solid transparent',
                        background:
                          'radial-gradient(circle at 30% 20%, #ffffff, #eceef1)',
                        padding: 6,
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={src}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#ef0715',
                }}
              >
                {getDisplayCategory(product)}
              </span>
              <h1
                style={{
                  margin: '8px 0 0',
                  fontSize: 'clamp(26px, var(--screen-height) * 0.045, 46px)',
                  fontWeight: 500,
                  lineHeight: 1.12,
                }}
              >
                {product.name}
              </h1>
              {product.model && (
                <p style={{ margin: '8px 0 0', fontSize: 13, color: '#6b7280' }}>
                  Model: {product.model}
                </p>
              )}
              <p
                style={{
                  margin: '18px 0 0',
                  fontSize: 16,
                  lineHeight: 1.65,
                  color: '#3a3637',
                }}
              >
                {product.description}
              </p>

              {highlights.length > 0 && (
                <div
                  style={{
                    marginTop: 22,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(125px, 100%), 1fr))',
                    gap: 10,
                  }}
                >
                  {highlights.map((h) => (
                    <div
                      key={h}
                      style={{
                        borderRadius: 12,
                        border: '1px solid rgba(0,0,0,0.06)',
                        backgroundColor: '#ffffff',
                        padding: '12px 14px',
                        fontSize: 13,
                        fontWeight: 500,
                        lineHeight: 1.35,
                      }}
                    >
                      <span
                        style={{
                          display: 'block',
                          width: 20,
                          height: 4,
                          borderRadius: 999,
                          backgroundColor: '#ef0715',
                          marginBottom: 6,
                        }}
                      />
                      {h}
                    </div>
                  ))}
                </div>
              )}

              {product.detailed_description && (
                <p
                  style={{
                    margin: '20px 0 0',
                    fontSize: 15,
                    lineHeight: 1.75,
                    color: '#4a4646',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {product.detailed_description}
                </p>
              )}

              <div style={{ marginTop: 'var(--page-space, 28px)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a href="/contact" className="tarius-pp-cta-btn">
                  Enquire about this product{' '}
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
          </div>
        </div>
      </section>

      {/* SPECIFICATIONS */}
      {hasSpecs && (
        <section
  data-pd-reveal
  className="tarius-pd-specifications"
  style={{ background: '#ffffff', padding: '80px 0' }}
>
          <div className="tarius-pp-wrap">
            <span className="tarius-pp-eyebrow">
              <span className="tarius-pp-eyebrow-dot" />
              {product.spec_section!.sectionHeading || 'Specifications'}
            </span>
            {specTables.map((tbl, ti) => (
              <div key={ti} style={{ marginTop: ti === 0 ? 12 : 40 }}>
                {(ti === 0 ? (tbl.tableHeading || 'Models & technical data') : tbl.tableHeading) && (
                  <h2
                    style={{
                      margin: '0 0 18px',
                      fontSize: 'clamp(26px, 2.8vw, 38px)',
                      fontWeight: 500,
                    }}
                  >
                    {ti === 0 ? (tbl.tableHeading || 'Models & technical data') : tbl.tableHeading}
                  </h2>
                )}
                {tbl.tableTitle && (
                  <h3
                    style={{
                      margin: '0 0 12px',
                      fontSize: 12,
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#1a1a1a',
                    }}
                  >
                    {tbl.tableTitle}
                  </h3>
                )}
                <div
                  style={{
                    overflowX: 'auto',
                    borderRadius: 12,
                    border: '1px solid rgba(0,0,0,0.07)',
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      textAlign: 'left',
                      fontSize: 13.5,
                    }}
                  >
                    <thead
                      style={{
                        background: '#f6f5f4',
                        fontSize: 11.5,
                        textTransform: 'uppercase',
                        color: '#6b7280',
                      }}
                    >
                      <tr>
                        {tbl.columns.map((col, ci) => (
                          <th key={ci} style={{ padding: '12px 16px', fontWeight: 600 }}>
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => (
                        <tr key={ri} style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              style={{
                                padding: '12px 16px',
                                fontWeight: ci === 0 ? 600 : 400,
                                color: ci === 0 ? '#1a1a1a' : '#4a4646',
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {tbl.notes && (
                  <p style={{ marginTop: 10, fontSize: 12.5, color: '#6b7280' }}>
                    {tbl.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FEATURES */}
      {hasFeatures && (
        <section
  data-pd-reveal
  className="tarius-pd-features"
  style={{
    background: hasSpecs ? '#f7f7f7' : '#ffffff',
    padding: '80px 0',
  }}
>
          <div className="tarius-pp-wrap">
            <span className="tarius-pp-eyebrow">
              <span className="tarius-pp-eyebrow-dot" />
              Features
            </span>
            <h2
              style={{
                margin: '12px 0 32px',
                fontSize: 'clamp(26px, 2.8vw, 38px)',
                fontWeight: 500,
              }}
            >
              {product.feature_section!.sectionHeading || "What's included"}
            </h2>
            <div className="tarius-pp-grid tarius-pp-related">
              {product.feature_section!.cards.map((card, ci) => (
                <div
                  key={ci}
                  style={{
                    borderRadius: 16,
                    border: '1px solid rgba(0,0,0,0.06)',
                    background: '#ffffff',
                    padding: 24,
                  }}
                >
                  <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>
                    {card.heading}
                  </h3>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: 13.5,
                      lineHeight: 1.7,
                      color: '#4a4646',
                    }}
                  >
                    {card.points.map((pt, pi) => (
                      <li key={pi}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RELATED PRODUCTS */}
      {related.length > 0 && (
        <section
  data-pd-reveal
  className="tarius-pd-related-products"
  style={{ background: '#ffffff', padding: '80px 0' }}
>
          <div className="tarius-pp-wrap">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: 16,
                marginBottom: 32,
              }}
            >
              <div>
                <span className="tarius-pp-eyebrow">
                  <span className="tarius-pp-eyebrow-dot" />
                  Related products
                </span>
                <h2
                  style={{
                    margin: '12px 0 0',
                    fontSize: 'clamp(26px, 2.8vw, 38px)',
                    fontWeight: 500,
                  }}
                >
                  You may also need
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (new URLSearchParams(window.location.search).get('from') === 'home') {
                    window.location.href = '/products';
                    return;
                  }
                  onBack();
                  window.scrollTo(0, 0);
                }}
                style={{
                  padding: '10px 18px',
                  borderRadius: 999,
                  border: '1px solid rgba(0,0,0,0.12)',
                  background: '#ffffff',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                View all products{' '}
                <svg
                  width="14"
                  height="14"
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
              </button>
            </div>
            <div className="tarius-pp-grid tarius-pp-related">
              {related.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onOpenProduct(r.id)}
                  className="tarius-pp-card"
                >
                  <div className="tarius-pp-card-media">
                    {r.image_url ? (
                      <img src={r.image_url} alt={r.name} loading="lazy" />
                    ) : (
                      <ProductPlaceholder category={getDisplayCategory(r)} />
                    )}
                    <span className="tarius-pp-badge">{getDisplayCategory(r)}</span>
                  </div>
                  <div className="tarius-pp-card-body">
                    <h3 className="tarius-pp-card-title">{r.name}</h3>
                    <p className="tarius-pp-card-desc">{r.description}</p>
                    {r.specs && (
                      <ul
                        style={{
                          listStyle: 'none',
                          padding: 0,
                          margin: '14px 0 0',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 6,
                        }}
                      >
                        {r.specs
                          .split(/[,;•|]/)
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .slice(0, 3)
                          .map((chip) => (
                            <li
                              key={chip}
                              style={{
                                borderRadius: 999,
                                backgroundColor: '#f4f3f3',
                                padding: '4px 10px',
                                fontSize: 11.5,
                                fontWeight: 500,
                                color: '#3a3637',
                              }}
                            >
                              {chip}
                            </li>
                          ))}
                      </ul>
                    )}
                    <span className="tarius-pp-card-footer">
                      <span>View details</span>
                      <span className="tarius-pp-arrow-circle" aria-hidden="true">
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
                      </span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
