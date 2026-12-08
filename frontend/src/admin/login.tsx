import React, { useState } from 'react';
import tariusLogo from '../assets/tarius-logo.png';
import { executeRecaptcha } from '../utils/recaptcha';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBack?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onLoginSuccess,
  onBack,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const recaptchaToken = await executeRecaptcha('admin_login');
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, recaptchaToken }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        try {
          sessionStorage.removeItem('tarius_admin_active_module');
        } catch {
          // ignore
        }
        onLoginSuccess();
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch {
      setError('Unable to reach backend server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'var(--screen-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EEEEEE',
        padding: '24px',
        fontFamily: "'Poppins', 'Inter', sans-serif",
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: '36px 32px',
          border: '1px solid #e5e7eb',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '28px',
          }}
        >
          <img
            src={tariusLogo}
            alt="Tarius Technology"
            style={{ height: '28px', marginBottom: '16px' }}
          />
          <h1
            style={{
              margin: 0,
              fontSize: '22px',
              fontWeight: 600,
              color: '#1a1a1a',
            }}
          >
            Admin Login
          </h1>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: '13px',
              color: '#6b7280',
              textAlign: 'center',
            }}
          >
            Sign in to manage Tarius Technology content
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <div>
            <label
              htmlFor="admin-email"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: '#374151',
                marginBottom: '6px',
              }}
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid #d1d5db',
                fontSize: '14px',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: '#374151',
                marginBottom: '6px',
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative', width: '100%' }}>
  <input
    id="admin-password"
    type={showPassword ? 'text' : 'password'}
    required
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="Enter password"
    autoComplete="current-password"
    style={{
      width: '100%',
      padding: '11px 44px 11px 14px',
      borderRadius: '10px',
      border: '1px solid #d1d5db',
      fontSize: '14px',
      fontFamily: 'inherit',
      boxSizing: 'border-box',
    }}
  />

  <button
    type="button"
    onClick={() => setShowPassword((prev) => !prev)}
    aria-label={showPassword ? 'Hide password' : 'Show password'}
    title={showPassword ? 'Hide password' : 'Show password'}
    style={{
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'transparent',
      border: 'none',
      padding: '4px',
      cursor: 'pointer',
      color: '#6b7280',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {showPassword ? (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 3 18 18" />
        <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
        <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
        <path d="M6.61 6.61C3.62 8.62 2 12 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      </svg>
    ) : (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )}
  </button>
</div>
          </div>

          {error && (
            <div
              style={{
                fontSize: '13px',
                color: '#ef0715',
                backgroundColor: '#fef2f2',
                padding: '8px 12px',
                borderRadius: '8px',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '4px',
              width: '100%',
              padding: '12px',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: '#ef0715',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'none',
                border: 'none',
                color: '#6b7280',
                fontSize: '13px',
                cursor: 'pointer',
                marginTop: '4px',
                fontFamily: 'inherit',
              }}
            >
              Back to Website
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
