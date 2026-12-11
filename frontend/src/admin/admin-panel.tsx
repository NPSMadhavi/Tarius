import React, { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar, { type AdminModule } from './sidebar';
import ServicesModule, { type ServiceRecord } from './services';
import ProductsModule, { type ProductRecord } from './products';
import EnquiryModule, { type InquiryRecord } from './enquiry';
import SubscribeModule, { type SubscriberRecord } from './subscribe';
import BannerModule, { type BannerRecord } from './banner';

export const AdminPanel: React.FC<{ onLogout: () => void }> = ({
  onLogout,
}) => {
  const [activeModule, setActiveModule] = useState<AdminModule>(() => {
    const saved = sessionStorage.getItem('tarius_admin_active_module');
    if (saved === 'banner' || saved === 'services' || saved === 'products' || saved === 'enquiry' || saved === 'subscribe') {
      return saved;
    }
    return 'banner';
  });

  const mainRef = useRef<HTMLElement | null>(null);

  // The public site stays mounted behind the fixed admin panel. Lock the
  // document scroll so only the admin main area shows a scrollbar.
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, []);

  useEffect(() => {
    sessionStorage.setItem('tarius_admin_active_module', activeModule);
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeModule]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [banners, setBanners] = useState<BannerRecord[]>([]);

  const loadData = useCallback(() => {
    return Promise.all([
      fetch('/api/services').then((r) => r.json()),
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/inquiries').then((r) => r.json()),
      fetch('/api/subscribers').then((r) => r.json()),
      fetch('/api/banners').then((r) => r.json()),
    ]).then(([svcRes, prodRes, inqRes, subRes, banRes]) => {
      if (svcRes.success && Array.isArray(svcRes.data)) setServices(svcRes.data);
      if (prodRes.success && Array.isArray(prodRes.data)) setProducts(prodRes.data);
      if (inqRes.success && Array.isArray(inqRes.data)) setInquiries(inqRes.data);
      if (subRes.success && Array.isArray(subRes.data)) setSubscribers(subRes.data);
      if (banRes.success && Array.isArray(banRes.data)) setBanners(banRes.data);
    }).catch(() => {
      // Keep the current dashboard data if a refresh fails.
    });
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const navItems: { id: AdminModule; label: string; count: number }[] = [
    { id: 'banner', label: 'Banner', count: banners.length },
    { id: 'services', label: 'Services', count: services.length },
    { id: 'products', label: 'Products', count: products.length },
    { id: 'enquiry', label: 'Enquiry', count: inquiries.length },
    { id: 'subscribe', label: 'Subscribe', count: subscribers.length },
  ];

  return (
    <div
      className="tarius-admin"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: '#f3f4f6',
        display: 'flex',
        fontFamily: "'Poppins', 'Inter', sans-serif",
        color: '#1a1a1a',
      }}
    >
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        navItems={navItems}
        onLogout={() => {
          try {
            sessionStorage.removeItem('tarius_admin_active_module');
          } catch {
            // ignore
          }
          setActiveModule('banner');
          onLogout();
        }}
      />

      <main
        ref={mainRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'clamp(12px, 2.6vw, 40px)',
          minWidth: 0,
          minHeight: 0,
          boxSizing: 'border-box',
        }}
      >
        {activeModule === 'banner' && (
          <BannerModule banners={banners} onRefresh={loadData} />
        )}
        {activeModule === 'services' && (
          <ServicesModule services={services} onRefresh={loadData} />
        )}
        {activeModule === 'products' && (
          <ProductsModule products={products} onRefresh={loadData} />
        )}
        {activeModule === 'enquiry' && (
          <EnquiryModule inquiries={inquiries} onRefresh={loadData} />
        )}
        {activeModule === 'subscribe' && (
          <SubscribeModule subscribers={subscribers} onRefresh={loadData} />
        )}
      </main>
    </div>
  );
};

export default AdminPanel;
