import React from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/footer';

const navigateTo = (path: string) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new Event('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const TermsAndConditionsPage: React.FC = () => {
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
            <span style={{ color: '#111111', fontWeight: 500 }}>Terms &amp; Conditions</span>
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 600, margin: '0 0 12px', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            Terms &amp; Conditions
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
              Welcome to Tarius Technology Pte. Ltd. By accessing and using our website, you agree to comply with these Terms &amp; Conditions.
            </p>
          </Section>

          <Section title="2. Website Usage">
            <p>
              Our website provides information about our semiconductor equipment, precision engineering solutions, products, and services. Users must use this website for lawful purposes and must not engage in activities that compromise its security or functionality.
            </p>
          </Section>

          <Section title="3. Products & Services">
            <p>
              Product descriptions, images, technical specifications, and availability are subject to change without prior notice. Customers are advised to confirm product specifications and requirements with our team before making purchasing decisions.
            </p>
          </Section>

          <Section title="4. Enquiries & Quotations">
            <p>
              Submitting an enquiry does not constitute a confirmed order or agreement. Pricing, delivery, warranty, and service conditions are subject to separately agreed commercial terms.
            </p>
          </Section>

          <Section title="5. Intellectual Property">
            <p>
              All website content, including text, images, logos, graphics, and designs, belongs to Tarius Technology or its respective owners. Unauthorised reproduction or distribution is prohibited, except as permitted by law.
            </p>
          </Section>

          <Section title="6. Limitation of Liability">
            <p>
              We strive to provide accurate and updated information. However, to the extent permitted by law, Tarius Technology is not responsible for losses resulting from reliance on website information, technical errors, or temporary website unavailability.
            </p>
          </Section>

          <Section title="7. Third-Party Links">
            <p>
              Our website may contain links to external websites. We are not responsible for their content, security, or privacy practices.
            </p>
          </Section>

          <Section title="8. Governing Law & Updates">
            <p>
              These terms are governed by the laws of Singapore. Tarius Technology reserves the right to update these terms when necessary.
            </p>
          </Section>

          <Section title="9. Contact Us" isLast>
            <p>For any questions regarding these terms, please contact:</p>
            <p>
              <strong>Tarius Technology Pte. Ltd.</strong>
              <br />
              20 Sin Ming Lane, #07-54, Midview City, Singapore 573968.
              <br />
              <strong>Phone:</strong> +65 6694 3186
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

const Section: React.FC<{ title: string; children: React.ReactNode; isLast?: boolean }> = ({ title, children, isLast }) => (
  <div style={{ marginBottom: isLast ? 0 : '32px' }}>
    <h2 style={{ fontSize: '19px', fontWeight: 600, color: '#111111', margin: '0 0 12px' }}>{title}</h2>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{children}</div>
  </div>
);

export default TermsAndConditionsPage;
