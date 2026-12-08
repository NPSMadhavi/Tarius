import React, { useEffect, useState } from 'react';

interface ActiveBanner {
  id: number;
  image_url: string;
  is_shown: boolean;
}

const SESSION_KEY = 'tarius_banner_shown_session';

export const BannerPopup: React.FC = () => {
  const [banner, setBanner] = useState<ActiveBanner | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === 'true') return;
    } catch {
      return;
    }

    fetch('/api/banners')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.data)) {
          const active = data.data.find((b: ActiveBanner) => b.is_shown);
          if (active) {
            setBanner(active);
            try {
              sessionStorage.setItem(SESSION_KEY, 'true');
            } catch {
              // ignore
            }
          }
        }
      })
      .catch(() => {
        // ignore
      });
  }, []);

  useEffect(() => {
    if (!banner) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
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
        zIndex: 2500,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={() => setBanner(null)}
    >
      <div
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
