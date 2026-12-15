import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchWithRetry } from '../utils/fetchWithRetry';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import ProductDetailView, {
  ProductPlaceholder,
  type ProductDetailRecord,
} from './product-detail';

type ProductRecord = ProductDetailRecord;

const DISPLAY_CATEGORIES = [
  'Furnace Systems',
  'Precision Dispensing',
  'Wafer Cleaning & Drying',
  'Process Control',
  'Gas & Vacuum',
] as const;

function getDisplayCategory(p: ProductRecord): string {
  if (DISPLAY_CATEGORIES.includes(p.category as (typeof DISPLAY_CATEGORIES)[number])) {
    return p.category;
  }
  const text = `${p.name} ${p.model || ''} ${p.description}`.toLowerCase();
  if (text.includes('furnace') || text.includes('diffusion') || text.includes('small batch')) {
    return 'Furnace Systems';
  }
  if (text.includes('dispens') || text.includes('snipe') || text.includes('valve')) {
    return 'Precision Dispensing';
  }
  if (text.includes('spin') || text.includes('dryer') || text.includes('solvent') || text.includes('clean')) {
    return 'Wafer Cleaning & Drying';
  }
  if (text.includes('astra') || text.includes('controller') || text.includes('vtc') || text.includes('control')) {
    return 'Process Control';
  }
  if (text.includes('gas') || text.includes('vacuum') || text.includes('steamer') || text.includes('source')) {
    return 'Gas & Vacuum';
  }
  return p.category || 'Furnace Systems';
}

const PROCESSES = [
  {
    title: 'Atmospheric',
    sizes: '75, 100, 125, 150 & 200 mm wafers',
    groups: [
      {
        name: 'OXIDATION',
        items: [
          'Dry, or with HCl / DCE enhancement',
          'Pyrogenic (internal or external torch), with HCl / DCE',
          'DI H2O bubbler',
        ],
      },
      {
        name: 'DOPING',
        items: ['POCl3 phosphorus deposition', 'BBr3 boron deposition', 'Solid source'],
      },
      {
        name: 'ANNEAL / ALLOY / SINTER',
        items: ['N2', 'Forming gas', 'Inert or noble gas'],
      },
    ],
  },
  {
    title: 'LPCVD',
    sizes: '75, 100, 125 & 200 mm wafers',
    groups: [
      {
        name: 'SILICON',
        items: ['Polysilicon: intrinsic, phosphorus-doped, SIPOS', 'Amorphous silicon'],
      },
      {
        name: 'NITRIDES',
        items: ['Silicon nitride', 'Low-stress silicon nitride', 'Oxynitride'],
      },
      {
        name: 'OXIDES & GLASSES',
        items: ['HTO, LTO, TEOS, doped TEOS', 'PSG, BPSG'],
      },
    ],
  },
  {
    title: 'Photovoltaics',
    sizes: '125 & 156 mm square and pseudo-square',
    groups: [
      {
        name: 'PROCESSES',
        items: [
          'Inline POCl3 phosphorus deposition',
          'Thermal oxidation',
          'LPCVD silicon nitride',
          'Annealing',
        ],
      },
    ],
  },
];

export default function ProductsPage() {
  const [selectedId, setSelectedId] = useState<number | null>(() => {
    const idParam = new URLSearchParams(window.location.search).get('id');
    const parsed = idParam ? Number(idParam) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });
  const gridRef = useRef<HTMLDivElement | null>(null);
  const processesRef = useRef<HTMLElement | null>(null);
  const [processesVisible, setProcessesVisible] = useState(false);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const [ctaVisible, setCtaVisible] = useState(false);

  useEffect(() => {
    const el = processesRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setProcessesVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [selectedId]);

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
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchWithRetry('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.data)) {
          setProducts(data.data);
        }
      })
      .catch(() => {
        // ignore
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const present = new Set(products.map(getDisplayCategory));
    const ordered = DISPLAY_CATEGORIES.filter((c) => present.has(c));
    const extra = Array.from(present).filter(
      (c) => !DISPLAY_CATEGORIES.includes(c as (typeof DISPLAY_CATEGORIES)[number])
    );
    return [...ordered, ...extra];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const cat = getDisplayCategory(p);
      const matchCat = filter === 'all' || cat === filter;
      const matchQuery =
        !q ||
        [p.name, p.model || '', cat, p.description]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return matchCat && matchQuery;
    });
  }, [products, filter, query]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('.tarius-pp-card'));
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
  }, [filtered, selectedId, loading]);

  const selectedProduct = useMemo(
    () => (selectedId !== null ? products.find((p) => p.id === selectedId) ?? null : null),
    [products, selectedId]
  );

  const openProduct = (id: number) => {
    setSelectedId(id);
    window.history.pushState({ productId: id }, '', `/products?id=${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPopState = () => {
      const idParam = new URLSearchParams(window.location.search).get('id');
      const parsed = idParam ? Number(idParam) : NaN;
      setSelectedId(Number.isFinite(parsed) && parsed > 0 ? parsed : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <div className="tarius-pp-root">
      <style>{`
        .tarius-pp-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: #f7f7f7;
          font-family: 'Poppins', 'Inter', sans-serif;
          color: #1a1a1a;
        }

        .tarius-pp-root main {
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

        .tarius-pp-wrap {
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          box-sizing: border-box;
        }

        .tarius-pp-hero {
          background: linear-gradient(to bottom, #f6f6f6, #efefef);
          padding: 150px 0 56px;
          text-align: center;
        }

        .tarius-pp-breadcrumb {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          color: #6b7280;
        }

        .tarius-pp-breadcrumb a {
          color: inherit;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .tarius-pp-breadcrumb a:hover {
          color: #ef0715;
        }

        @keyframes tariusPpSlideUp {
          from {
            opacity: 0;
            transform: translateY(44px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes tariusPpCardFadeIn {
          from {
            opacity: 0;
            transform: scale(0.97);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .tarius-pp-title {
          margin: 24px auto 0;
          max-width: 780px;
          font-size: clamp(30px, 3.5vw, 48px);
          font-weight: 500;
          line-height: 1.1;
          letter-spacing: -0.015em;
          color: #1a1a1a;
          animation: tariusPpSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .tarius-pp-sub {
          margin: 20px auto 0;
          max-width: 700px;
          font-size: 15px;
          line-height: 1.65;
          color: #3a3637;
          animation: tariusPpSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        /* Keep the catalog sized by available width, including scaled desktops. */
        #catalog .tarius-pp-wrap {
          max-width: 1256px;
          container-type: inline-size;
        }

        #catalog .tarius-pp-grid {
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        }

        #catalog .tarius-pp-card {
          scroll-margin-top: 182px;
          overflow-wrap: anywhere;
        }

        #catalog .tarius-pp-card-media img {
          mix-blend-mode: multiply;
          padding: 24px;
        }

        #catalog .tarius-pp-card-media svg {
          width: 62px;
          height: 62px;
        }

        #catalog .tarius-pp-card-body {
          padding: 24px;
        }

        #catalog .tarius-pp-card-title {
          font-size: 18px;
          line-height: 1.45;
        }

        #catalog .tarius-pp-card-desc {
          font-size: 14px;
        }

        #catalog .tarius-pp-card-footer,
.tarius-pp-related .tarius-pp-card-footer {
  padding-top: 24px;
  font-size: 13.5px;
}

        /* The floating shortcut would cover the card actions without a side gutter. */
        .tarius-pp-root:has(#catalog) {
          container-name: products-page;
          container-type: inline-size;
        }

        @container (max-width: 1120px) {
          #catalog .tarius-pp-tab {
            padding: 8px 10px;
          }
        }

        /* FILTER BAR */
        .tarius-pp-filter-bar {
          position: sticky;
          top: 116px;
          z-index: 30;
          padding: 0 0 12px 0;
        }

        .tarius-pp-tabs {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          border-radius: 16px;
          border: 1px solid rgba(0, 0, 0, 0.06);
          background-color: #ffffff;
          padding: 6px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
        }

        .tarius-pp-tab {
          flex: 1 0 auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 16px;
          line-height: 22px;
          border-radius: 12px;
          border: none;
          background: transparent;
          font-size: 13.5px;
          font-weight: 500;
          color: #1a1a1a;
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          transition: background-color 0.2s ease, color 0.2s ease;
        }

        .tarius-pp-tab:hover {
          background-color: #f3f2f2;
        }

        .tarius-pp-tab--active {
          background-color: #1a1a1a;
          color: #ffffff;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
        }

        .tarius-pp-tab--active:hover {
          background-color: #1a1a1a;
        }

        .tarius-pp-tab-count {
          border-radius: 999px;
          padding: 1px 6px;
          line-height: 15px;
          font-size: 11px;
          background-color: #efeeee;
          color: #6b7280;
        }

        .tarius-pp-tab--active .tarius-pp-tab-count {
          background-color: rgba(255, 255, 255, 0.2);
          color: #ffffff;
        }

        /* SEARCH & COUNT */
        .tarius-pp-toolbar {
          margin: 20px 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }

        .tarius-pp-count {
          font-size: 13px;
          color: #6b7280;
          margin: 0;
        }

        .tarius-pp-search-wrap {
          position: relative;
          width: 300px;
          max-width: 100%;
        }

        .tarius-pp-search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          width: 16px;
          height: 16px;
          color: #6b7280;
          pointer-events: none;
        }

        .tarius-pp-search {
          width: 100%;
          height: 44px;
          border-radius: 12px;
          border: 1px solid rgba(0, 0, 0, 0.08);
          background-color: #ffffff;
          padding: 0 12px 0 40px;
          font-size: 13px;
          font-family: inherit;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s ease;
        }

        .tarius-pp-search:focus {
          border-color: #ef0715;
        }

        /* PRODUCT GRID */
        .tarius-pp-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        #catalog .tarius-pp-grid > * {
          opacity: 0;
        }

        #catalog .tarius-pp-grid > *.visible {
          animation: tariusPpCardFadeIn 750ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        .tarius-pp-card {
          display: flex;
          flex-direction: column;
          width: 100%;
          overflow: hidden;
          border-radius: 20px;
          border: 1px solid rgba(0, 0, 0, 0.06);
          background-color: #ffffff;
          text-align: left;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
          cursor: pointer;
          padding: 0;
          font-family: inherit;
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .tarius-pp-card:hover {
          transform: translateY(-4px);
          border-color: rgba(239, 7, 21, 0.25);
          box-shadow: 0 24px 50px rgba(0, 0, 0, 0.09);
        }

        .tarius-pp-card-media {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          background: linear-gradient(to bottom right, #ffffff, #eceef1);
        }

        .tarius-pp-card-media img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 20px;
          box-sizing: border-box;
          transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .tarius-pp-card:hover .tarius-pp-card-media img {
          transform: scale(1.05);
        }

        .tarius-pp-badge {
          position: absolute;
          left: 16px;
          top: 16px;
          border-radius: 999px;
          background-color: rgba(255, 255, 255, 0.92);
          padding: 4px 12px;
          font-size: 11px;
          font-weight: 500;
          color: #1a1a1a;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
        }

        .tarius-pp-card-body {
          display: flex;
          flex: 1;
          flex-direction: column;
          padding: 22px 24px 24px;
        }

        .tarius-pp-card-title {
          margin: 0;
          font-size: 18px;
          font-weight: 500;
          line-height: 1.35;
          color: #1a1a1a;
          transition: color 0.2s ease;
        }

        .tarius-pp-card:hover .tarius-pp-card-title {
          color: #ef0715;
        }

        .tarius-pp-card-desc {
          margin: 8px 0 0;
          font-size: 13.5px;
          line-height: 1.6;
          color: #6b7280;
        }

        .tarius-pp-card-footer {
          margin-top: auto;
          padding-top: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 16px;
          font-weight: 500;
          color: #1a1a1a;
        }

        .tarius-pp-arrow-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: #f1f0f0;
          display: grid;
          place-items: center;
          transition: background-color 0.2s ease, color 0.2s ease;
        }

        .tarius-pp-card:hover .tarius-pp-arrow-circle {
          background-color: #ef0715;
          color: #ffffff;
        }

        /* PROCESSES */
        .tarius-pp-processes {
          margin-top: 80px;
          background-color: #ffffff;
          padding: 88px 0;
        }

        .tarius-pp-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-pp-eyebrow-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
        }

        .tarius-pp-processes-header {
          opacity: 0;
          transform: translateY(48px);
          transition: opacity 900ms cubic-bezier(0.16, 1, 0.3, 1), transform 900ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-pp-processes.visible .tarius-pp-processes-header {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-pp-proc-grid {
          margin-top: 48px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .tarius-pp-proc-grid > * {
          opacity: 0;
        }

        .tarius-pp-processes.visible .tarius-pp-proc-grid > * {
          animation: tariusPpCardFadeIn 800ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
        }

        .tarius-pp-processes.visible .tarius-pp-proc-grid > *:nth-child(1) { animation-delay: 200ms; }
        .tarius-pp-processes.visible .tarius-pp-proc-grid > *:nth-child(2) { animation-delay: 420ms; }
        .tarius-pp-processes.visible .tarius-pp-proc-grid > *:nth-child(3) { animation-delay: 640ms; }

        .tarius-pp-proc-card {
          border-radius: 20px;
          border: 1px solid rgba(0, 0, 0, 0.06);
          background-color: #fbfaf9;
          padding: 24px;
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .tarius-pp-proc-card:hover {
          transform: translateY(-4px);
          border-color: rgba(239, 7, 21, 0.25);
          box-shadow: 0 24px 50px rgba(0, 0, 0, 0.09);
        }

        /* DETAIL VIEW */
        .tarius-pp-detail {
          background: linear-gradient(to bottom, #f6f6f6, #efefef);
          padding: 130px 0 64px;
        }

        .tarius-pp-detail-grid {
          margin-top: 24px;
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 48px;
          align-items: start;
        }

        .tarius-pp-detail-img-box {
          position: relative;
          aspect-ratio: 4 / 3;
          border-radius: 22px;
          border: 1px solid rgba(0, 0, 0, 0.05);
          background: radial-gradient(circle at 30% 20%, #ffffff, #eceef1);
          overflow: hidden;
        }

        .tarius-pp-detail-img-box img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 28px;
          box-sizing: border-box;
        }

        /* CTA BAND */
        .tarius-pp-cta-section {
          padding: 64px 0 96px;
          background-color: #f7f7f7;
        }

        .tarius-pp-cta-box {
          border-radius: 24px;
          background: radial-gradient(circle at 50% 0%, rgba(239, 7, 21, 0.28), transparent 65%), #141414;
          padding: 96px 32px;
          text-align: center;
          color: #ffffff;
          opacity: 0;
          transform: translateY(60px);
          transition: opacity 1100ms cubic-bezier(0.16, 1, 0.3, 1), transform 1100ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-pp-cta-box.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-pp-cta-box h2 {
          margin: 0 auto;
          max-width: 680px;
          font-size: clamp(28px, 3.2vw, 44px);
          font-weight: 500;
          line-height: 1.15;
          color: #ffffff;
        }

        .tarius-pp-cta-box p {
          margin: 14px auto 28px;
          max-width: 680px;
          font-size: 14px;
          color: rgba(255, 255, 255, 0.78);
        }

       .tarius-pp-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: #ef0715;
  color: #ffffff;
  padding: 12px 26px;
  border-radius: 999px;
  font-family: 'Poppins', 'Inter', sans-serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 170%;
  letter-spacing: 0;
  text-transform: none;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

        .tarius-pp-cta-btn:hover {
          background-color: #c80611;
        }

        @media (max-width: 1024px) {
          .tarius-pp-grid,
          .tarius-pp-proc-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .tarius-pp-detail-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
  .tarius-pp-grid,
  .tarius-pp-proc-grid {
    grid-template-columns: 1fr;
  }
}

/* Product cards - 150% scale only */

@media (min-width: 821px)
  and (min-resolution: 1.45dppx)
  and (max-resolution: 1.55dppx) {

  #catalog > .tarius-pp-wrap {
    max-width: 960px;
    width: 100%;
    margin-inline: auto;
    padding-inline: 24px;
  }

  #catalog .tarius-pp-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }

  #catalog .tarius-pp-card {
    min-width: 0;
    border-radius: 16px;
    box-sizing: border-box;
  }

  #catalog .tarius-pp-card-media {
    aspect-ratio: auto;
    height: clamp(140px, 28vh, 200px);
  }

  #catalog .tarius-pp-card-media img {
    padding: 16px;
    object-fit: contain;
  }

  #catalog .tarius-pp-card-body {
    padding: 14px;
  }

  #catalog .tarius-pp-card-title {
    font-size: 14px;
    line-height: 1.35;
  }

  #catalog .tarius-pp-card-desc {
    font-size: 12px;
    line-height: 1.5;
  }

  #catalog .tarius-pp-card-body ul {
    margin-top: 10px !important;
    gap: 5px !important;
  }

  #catalog .tarius-pp-card-body li {
    font-size: 10px !important;
  }

  #catalog .tarius-pp-card-footer,
.tarius-pp-related .tarius-pp-card-footer {
  padding-top: 12px;
  font-size: 12px;
}

#catalog .tarius-pp-arrow-circle,
.tarius-pp-related .tarius-pp-arrow-circle {
  width: 28px;
  height: 28px;
}

  #catalog .tarius-pp-badge {
    top: 10px;
    left: 10px;
    font-size: 10px;
  }

 #catalog .tarius-pp-filter-bar {
  width: 100%;
  max-width: 960px;
  margin-inline: auto;
  box-sizing: border-box;
}

#catalog .tarius-pp-tabs {
  width: 100%;
  box-sizing: border-box;
  flex-wrap: nowrap;
  gap: 4px;
}

#catalog .tarius-pp-tab {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 11px;
  padding: 8px 6px;
  gap: 4px;
}

#catalog .tarius-pp-tab-count {
  font-size: 10px;
  padding: 1px 5px;
}
}
        }

        @media (max-width: 768px) {
          #catalog .tarius-pp-tabs {
            display: flex;
            flex-wrap: nowrap;
            overflow-x: auto;
            white-space: nowrap;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          #catalog .tarius-pp-tabs::-webkit-scrollbar {
            display: none;
          }
          #catalog .tarius-pp-tab {
            flex: 0 0 auto;
            white-space: nowrap;
          }
        }
      `}</style>

      <Navbar activeTab="Products" />

      <main id="top" style={{ flex: 1 }}>
        {selectedProduct ? (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            allProducts={products}
            getDisplayCategory={getDisplayCategory}
            onBack={() => {
              if (new URLSearchParams(window.location.search).get('from') === 'home') {
                try {
                  sessionStorage.setItem('tarius_scroll_target', 'products');
                } catch {
                  // ignore
                }
                window.location.href = '/';
              } else {
                setSelectedId(null);
              }
            }}
            onSelectCategory={(cat) => {
              setFilter(cat);
              setSelectedId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenProduct={openProduct}
          />
        ) : (
          <>
            <section className="tarius-pp-hero">
              <div className="tarius-pp-wrap">
                <nav aria-label="Breadcrumb" className="tarius-pp-breadcrumb">
                  <a href="/">Home</a>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page" style={{ fontWeight: 500, color: '#1a1a1a' }}>
                    Products
                  </span>
                </nav>
                <h1 className="tarius-pp-title">
                  Precision Equipment. Reliable Solutions.
                </h1>
                <p className="tarius-pp-sub">
                  Furnace systems, precision dispensing, wafer cleaning and drying, process
                  control and gas delivery, supported by one Singapore-based engineering team.
                </p>
              </div>
            </section>

            <section id="catalog">
              <div className="tarius-pp-filter-bar">
                <div className="tarius-pp-wrap">
                  <div role="tablist" aria-label="Filter by category" className="tarius-pp-tabs">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filter === 'all'}
                      onClick={() => setFilter('all')}
                      className={`tarius-pp-tab ${filter === 'all' ? 'tarius-pp-tab--active' : ''}`}
                    >
                      All products
                      <span className="tarius-pp-tab-count">{products.length}</span>
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={filter === cat}
                        onClick={() => setFilter(cat)}
                        className={`tarius-pp-tab ${filter === cat ? 'tarius-pp-tab--active' : ''}`}
                      >
                        {cat}
                        <span className="tarius-pp-tab-count">
                          {products.filter((p) => getDisplayCategory(p) === cat).length}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="tarius-pp-wrap">
                <div className="tarius-pp-toolbar">
                  <p className="tarius-pp-count">
                    Showing <b style={{ color: '#1a1a1a' }}>{filtered.length}</b> of{' '}
                    {products.length} products
                  </p>
                  <label className="tarius-pp-search-wrap">
                    <svg
                      viewBox="0 0 20 20"
                      className="tarius-pp-search-icon"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="9" cy="9" r="6" />
                      <path d="M14 14l4 4" />
                    </svg>
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search name or model, e.g. S400"
                      className="tarius-pp-search"
                    />
                  </label>
                </div>

                {loading ? (
                  <p style={{ textAlign: 'center', color: '#6b7280', fontSize: 14, padding: 40 }}>
                    Loading products...
                  </p>
                ) : filtered.length === 0 ? (
                  <div
                    style={{
                      borderRadius: 16,
                      border: '1px dashed rgba(0,0,0,0.15)',
                      backgroundColor: '#ffffff',
                      padding: '48px 24px',
                      textAlign: 'center',
                    }}
                  >
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>
                      No products match your search.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setFilter('all');
                      }}
                      style={{
                        marginTop: 14,
                        padding: '8px 18px',
                        borderRadius: 999,
                        border: '1px solid #d1d5db',
                        backgroundColor: '#ffffff',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        fontSize: 13,
                      }}
                    >
                      Show all products
                    </button>
                  </div>
                ) : (
                  <div ref={gridRef} className="tarius-pp-grid">
                    {filtered.map((product, index) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => openProduct(product.id)}
                        className="tarius-pp-card"
                        style={{ animationDelay: `${(index % 3) * 140}ms` }}
                      >
                        <div className="tarius-pp-card-media">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} loading="lazy" />
                          ) : (
                            <ProductPlaceholder category={getDisplayCategory(product)} />
                          )}
                          <span className="tarius-pp-badge">{getDisplayCategory(product)}</span>
                        </div>

                        <div className="tarius-pp-card-body">
                          <h3 className="tarius-pp-card-title">{product.name}</h3>
                          <p className="tarius-pp-card-desc">
                            {product.description}
                          </p>
                          {product.specs && (
                            <ul
                              style={{
                                listStyle: 'none',
                                padding: 0,
                                margin: '16px 0 0',
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 6,
                              }}
                            >
                              {product.specs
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
                                strokeWidth={2.4}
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
                )}
              </div>
            </section>

            <section ref={processesRef} className={`tarius-pp-processes ${processesVisible ? 'visible' : ''}`}>
              <div className="tarius-pp-wrap">
                <div className="tarius-pp-processes-header" style={{ textAlign: 'center' }}>
                  <span className="tarius-pp-eyebrow">
                    <span className="tarius-pp-eyebrow-dot" />
                    Available processes
                  </span>
                  <h2
  className="tarius-pp-processes-title"
  style={{
    margin: '16px auto 0',
    maxWidth: '100%',
    fontSize: 'clamp(30px, 3.4vw, 46px)',
    fontWeight: 500,
    lineHeight: 1.15,
  }}
>
  Processes our systems support
</h2>
                  <p
                    style={{
                      margin: '16px auto 0',
                      maxWidth: 640,
                      fontSize: 15,
                      lineHeight: 1.65,
                      color: '#3a3637',
                    }}
                  >
                    Most atmospheric and LPCVD processes come with guaranteed process
                    performance. Custom and specialised processes are reviewed on request.
                  </p>
                </div>

                <div className="tarius-pp-proc-grid">
                  {PROCESSES.map((g) => (
                    <div key={g.title} className="tarius-pp-proc-card">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'baseline',
                          justifyContent: 'space-between',
                          gap: 12,
                          borderBottom: '1px solid rgba(0,0,0,0.07)',
                          paddingBottom: 14,
                        }}
                      >
                        <h3 style={{ margin: 0, fontSize: 20, fontWeight: 500 }}>{g.title}</h3>
                        <span style={{ fontSize: 12, color: '#6b7280' }}>{g.sizes}</span>
                      </div>
                      <div style={{ marginTop: 16 }}>
                        {g.groups.map((s) => (
                          <div key={s.name}>
                            <h4
                              style={{
                                margin: 0,
                                fontSize: 12,
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                color: '#ef0715',
                              }}
                            >
                              {s.name}
                            </h4>
                            <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: '#4a4646', fontSize: 13.5, lineHeight: 1.7 }}>
                              {s.items.map((it) => (
                                <li key={it}>{it}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        <section className="tarius-pp-cta-section">
          <div className="tarius-pp-wrap">
            <div ref={ctaRef} className={`tarius-pp-cta-box ${ctaVisible ? 'visible' : ''}`}>
              <h2>Let&apos;s Build Reliable Solutions Together.</h2>
              <p>
                Connect with our team to discuss your equipment and engineering requirements.
              </p>
              <a href="/contact" className="tarius-pp-cta-btn">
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
