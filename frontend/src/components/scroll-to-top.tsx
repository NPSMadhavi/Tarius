import React, { useEffect, useState } from 'react';

const ScrollToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const form = document.querySelector('.tarius-contact-form-col');
    let formVisible = false;
    const onScroll = () => {
      setVisible(window.scrollY > 300 && !formVisible);
    };
    const observer = new IntersectionObserver(([entry]) => {
      formVisible = entry.isIntersecting;
      onScroll();
    });
    if (form) observer.observe(form);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="tarius-scroll-top"
      aria-label="Scroll to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
      style={{
        position: 'fixed',
        right: '24px',
        bottom: '84px',
        zIndex: 999,
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        backgroundColor: '#111111',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.18)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.25s ease, transform 0.25s ease, background-color 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#E10600';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '#111111';
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  );
};

export default ScrollToTop;
