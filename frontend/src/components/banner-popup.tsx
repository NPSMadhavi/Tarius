import React, { useEffect, useState } from 'react';

interface ActiveBanner {
  id: number;
  image_url: string;
  is_shown: boolean;
}

const SESSION_KEY = 'tarius_banner_shown_session';

export const BannerPopup: React.FC = () => {
  const [banner, setBanner] = useState<ActiveBanner | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === 'true') return;
    } catch {
      return;
    }

    let cancelled = false;
    let timerId: number | undefined;

    fetch('/api/banners')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.success && Array.isArray(data.data)) {
          const active = data.data.find((b: ActiveBanner) => b.is_shown);
          if (active) {
            timerId = window.setTimeout(() => {
              if (cancelled) return;
              setBanner(active);
              try {
                sessionStorage.setItem(SESSION_KEY, 'true');
              } catch {
                // ignore
              }
            }, 2500);
          }
        }
      })
      .catch(() => {
        // ignore
      });

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  useEffect(() => {
    if (!banner) return;
    const rafId = window.requestAnimationFrame(() => setVisible(true));
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [banner]);

  if (!banner) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.35s ease, transform 0.35s ease',
      }}
      onClick={() => setBanner(null)}
    >
      <style>{`
        @media (max-width: 767px) {
          .tarius-banner-modal {
            width: 92vw !important;
            max-width: 92vw !important;
            height: auto !important;
            max-height: 84vh !important;
          }
          .tarius-banner-img {
            width: 100% !important;
            height: auto !important;
            max-width: 92vw !important;
            max-height: 84vh !important;
            object-fit: contain !important;
          }
        }
      `}</style>
      <div
        className="tarius-banner-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          width: 'auto',
          maxWidth: '90vw',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        <button
          type="button"
          onClick={() => setBanner(null)}
          aria-label="Close banner"
          title="Close"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            zIndex: 2,
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            color: '#ffffff',
            fontSize: '20px',
            lineHeight: 1,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ×
        </button>
        <img
          className="tarius-banner-img"
          src={banner.image_url}
          alt="Announcement Banner"
          style={{
            width: 'auto',
            maxWidth: '90vw',
            maxHeight: '70vh',
            display: 'block',
          }}
        />
      </div>
    </div>
  );
};

export default BannerPopup;
