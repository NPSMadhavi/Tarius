import { useEffect } from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import ContactSection from '../sections/contact';

export default function ContactPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="tarius-cp-root">
      <style>{`
        .tarius-cp-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: #f7f7f7;
          font-family: 'Poppins', 'Inter', sans-serif;
          color: #1a1a1a;
        }

        .tarius-cp-root main {
          animation: none;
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

        @keyframes tariusCpSlideUp {
          from {
            opacity: 0;
            transform: translateY(44px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tarius-cp-hero {
          background: linear-gradient(to bottom, #f6f6f6, #efefef);
          padding: 150px 24px 56px;
          text-align: center;
        }

        .tarius-cp-breadcrumb {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          color: #6b7280;
          animation: tariusCpSlideUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .tarius-cp-breadcrumb a {
          color: inherit;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .tarius-cp-breadcrumb a:hover {
          color: #ef0715;
        }

        .tarius-cp-title {
          margin: 24px auto 0;
          max-width: 1000px;
          font-size: clamp(34px, 4.4vw, 60px);
          font-weight: 500;
          line-height: 1.15;
          letter-spacing: -0.015em;
          color: #1a1a1a;
          animation: tariusCpSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
        }

        .tarius-cp-sub {
          margin: 18px auto 0;
          max-width: 660px;
          font-size: 15px;
          line-height: 1.65;
          color: #4b5563;
          animation: tariusCpSlideUp 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
        }
      `}</style>

      <Navbar activeTab="Contact" />

      <main id="top" style={{ flex: 1 }}>
        <section className="tarius-cp-hero">
          <nav aria-label="Breadcrumb" className="tarius-cp-breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page" style={{ fontWeight: 500, color: '#1a1a1a' }}>
              Contact us
            </span>
          </nav>
          <h1 className="tarius-cp-title">
            Have a project in mind or need a reliable engineering solution?
          </h1>
          <p className="tarius-cp-sub">
            Connect with our team to discuss your requirements. We&apos;re here to help you
            find the right products and technical support for your needs.
          </p>
        </section>

        <ContactSection hideHeader />
      </main>

      <Footer />
    </div>
  );
}
