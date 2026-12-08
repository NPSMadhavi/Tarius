import React, { useEffect } from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

const navigateTo = (path: string) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new Event('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    if (window.location.hash === '#cookies') {
      const el = document.getElementById('cookies');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      }
    }
  }, []);

  return (
    <div style={{ minHeight: 'var(--screen-height)', backgroundColor: '#F5F5F5', fontFamily: "'Poppins', 'Inter', sans-serif", color: '#111111' }}>
      <Navbar />

      {/* Header */}
      <section style={{ padding: '120px 24px 48px', backgroundColor: '#EEEEEE', borderBottom: '1px solid #E2E2E2' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: '#666666', marginBottom: '14px' }}>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/');
              }}
              style={{ color: '#666666', textDecoration: 'none' }}
            >
              Home
            </a>
            <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#111111', fontWeight: 500 }}>Privacy Policy</span>
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 600, margin: '0 0 12px', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            Privacy Policy
          </h1>
          <p style={{ fontSize: '14px', color: '#555555', margin: 0 }}>
            <strong>Last Updated:</strong> 30 November 2026
          </p>
        </div>
      </section>

      {/* Content */}
      <section style={{ padding: '48px 24px 80px' }}>
        <div
          style={{
            maxWidth: '900px',
            margin: '0 auto',
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            padding: 'clamp(24px, 4vw, 48px)',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04)',
            overflowWrap: 'anywhere',
            lineHeight: 1.75,
            fontSize: '15px',
            color: '#333333',
          }}
        >
          <Section title="1. Introduction">
            <p>
              Tarius Technology Pte. Ltd. respects your privacy and is committed to protecting your personal information in accordance with Singapore’s Personal Data Protection Act 2012 (PDPA).
            </p>
          </Section>

          <Section title="2. Information We Collect">
            <p>
              We may collect your name, email address, phone number, company details, enquiry information, subscription details, IP address, and browser information when you interact with our website.
            </p>
          </Section>

          <Section title="3. How We Use Your Information">
            <p>We use your information to:</p>
            <ul>
              <li>Respond to enquiries and provide customer support.</li>
              <li>Provide product and service information.</li>
              <li>Send company updates with your consent.</li>
              <li>Improve website functionality and security.</li>
              <li>Comply with applicable legal requirements.</li>
            </ul>
          </Section>

          <Section id="cookies" title="4. Cookies & reCAPTCHA">
            <p>
              Our website may use cookies and similar technologies to improve functionality and user experience. Google reCAPTCHA v3, when enabled, helps protect our website against spam and automated submissions.
            </p>
            <p>Google&apos;s Privacy Policy and Terms of Service apply to its processing of information.</p>
          </Section>

          <Section title="5. Data Sharing & Protection">
            <p>
              We do not sell your personal information. Information may be shared with authorised service providers, business partners, or legal authorities where necessary. We take reasonable measures to protect your data, including when it is transferred outside Singapore.
            </p>
          </Section>

          <Section title="6. Email Subscriptions">
            <p>
              Users who subscribe to our updates may receive company news, product announcements, and service information. You may unsubscribe at any time by contacting us or using the unsubscribe option where provided.
            </p>
          </Section>

          <Section title="7. Data Retention & Your Rights">
            <p>
              We retain personal information only for as long as necessary for business and legal purposes. Subject to applicable law, you may request access to or correction of your personal information, withdraw consent, or raise privacy-related concerns.
            </p>
          </Section>

          <Section title="8. Policy Updates">
            <p>
              We may update this Privacy Policy periodically to reflect changes in our business practices, website functionality, or legal requirements.
            </p>
          </Section>

          <Section title="9. Contact Us" isLast>
            <p>For privacy-related questions or requests, please contact our designated Data Protection Officer.</p>
            <p>
              <strong>Tarius Technology Pte. Ltd.</strong>
              <br />
              20 Sin Ming Lane, #07-54, Midview City, Singapore 573968.
              <br />
              <strong>Phone:</strong> +65 6694 3186
              <br />
              <strong>DPO Email:</strong> [Official DPO email address]
              <br />
              <strong>Website:</strong>{' '}
              <a href="https://tariustechnology.com/" target="_blank" rel="noreferrer" style={{ color: '#E10600' }}>
                https://tariustechnology.com/
              </a>
            </p>
          </Section>
        </div>
      </section>

      <Footer />
    </div>
  );
};

const Section: React.FC<{ id?: string; title: string; children: React.ReactNode; isLast?: boolean }> = ({ id, title, children, isLast }) => (
  <div id={id} style={{ marginBottom: isLast ? 0 : '32px', scrollMarginTop: '100px' }}>
    <h2 style={{ fontSize: '19px', fontWeight: 600, color: '#111111', margin: '0 0 12px' }}>{title}</h2>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{children}</div>
  </div>
);

export default PrivacyPolicyPage;
