import React, { useEffect, useRef, useState } from 'react';
import {
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode,
} from 'libphonenumber-js';
import contactEngineeringImg from '../assets/contact-engineering.jpg';
import { executeRecaptcha } from '../utils/recaptcha';

const COUNTRY_CODES: { code: string; name: string }[] = [
  { code: '+65 SG', name: 'Singapore' },
  { code: '+93 AF', name: 'Afghanistan' },
  { code: '+355 AL', name: 'Albania' },
  { code: '+213 DZ', name: 'Algeria' },
  { code: '+376 AD', name: 'Andorra' },
  { code: '+244 AO', name: 'Angola' },
  { code: '+54 AR', name: 'Argentina' },
  { code: '+374 AM', name: 'Armenia' },
  { code: '+61 AU', name: 'Australia' },
  { code: '+43 AT', name: 'Austria' },
  { code: '+994 AZ', name: 'Azerbaijan' },
  { code: '+973 BH', name: 'Bahrain' },
  { code: '+880 BD', name: 'Bangladesh' },
  { code: '+375 BY', name: 'Belarus' },
  { code: '+32 BE', name: 'Belgium' },
  { code: '+501 BZ', name: 'Belize' },
  { code: '+229 BJ', name: 'Benin' },
  { code: '+975 BT', name: 'Bhutan' },
  { code: '+591 BO', name: 'Bolivia' },
  { code: '+387 BA', name: 'Bosnia and Herzegovina' },
  { code: '+267 BW', name: 'Botswana' },
  { code: '+55 BR', name: 'Brazil' },
  { code: '+673 BN', name: 'Brunei' },
  { code: '+359 BG', name: 'Bulgaria' },
  { code: '+855 KH', name: 'Cambodia' },
  { code: '+237 CM', name: 'Cameroon' },
  { code: '+1 CA', name: 'Canada' },
  { code: '+56 CL', name: 'Chile' },
  { code: '+86 CN', name: 'China' },
  { code: '+57 CO', name: 'Colombia' },
  { code: '+506 CR', name: 'Costa Rica' },
  { code: '+385 HR', name: 'Croatia' },
  { code: '+53 CU', name: 'Cuba' },
  { code: '+357 CY', name: 'Cyprus' },
  { code: '+420 CZ', name: 'Czech Republic' },
  { code: '+45 DK', name: 'Denmark' },
  { code: '+593 EC', name: 'Ecuador' },
  { code: '+20 EG', name: 'Egypt' },
  { code: '+503 SV', name: 'El Salvador' },
  { code: '+372 EE', name: 'Estonia' },
  { code: '+251 ET', name: 'Ethiopia' },
  { code: '+679 FJ', name: 'Fiji' },
  { code: '+358 FI', name: 'Finland' },
  { code: '+33 FR', name: 'France' },
  { code: '+995 GE', name: 'Georgia' },
  { code: '+49 DE', name: 'Germany' },
  { code: '+233 GH', name: 'Ghana' },
  { code: '+30 GR', name: 'Greece' },
  { code: '+502 GT', name: 'Guatemala' },
  { code: '+504 HN', name: 'Honduras' },
  { code: '+852 HK', name: 'Hong Kong' },
  { code: '+36 HU', name: 'Hungary' },
  { code: '+354 IS', name: 'Iceland' },
  { code: '+91 IN', name: 'India' },
  { code: '+62 ID', name: 'Indonesia' },
  { code: '+98 IR', name: 'Iran' },
  { code: '+964 IQ', name: 'Iraq' },
  { code: '+353 IE', name: 'Ireland' },
  { code: '+972 IL', name: 'Israel' },
  { code: '+39 IT', name: 'Italy' },
  { code: '+81 JP', name: 'Japan' },
  { code: '+962 JO', name: 'Jordan' },
  { code: '+7 KZ', name: 'Kazakhstan' },
  { code: '+254 KE', name: 'Kenya' },
  { code: '+965 KW', name: 'Kuwait' },
  { code: '+996 KG', name: 'Kyrgyzstan' },
  { code: '+856 LA', name: 'Laos' },
  { code: '+371 LV', name: 'Latvia' },
  { code: '+961 LB', name: 'Lebanon' },
  { code: '+218 LY', name: 'Libya' },
  { code: '+423 LI', name: 'Liechtenstein' },
  { code: '+370 LT', name: 'Lithuania' },
  { code: '+352 LU', name: 'Luxembourg' },
  { code: '+853 MO', name: 'Macau' },
  { code: '+60 MY', name: 'Malaysia' },
  { code: '+960 MV', name: 'Maldives' },
  { code: '+356 MT', name: 'Malta' },
  { code: '+52 MX', name: 'Mexico' },
  { code: '+373 MD', name: 'Moldova' },
  { code: '+377 MC', name: 'Monaco' },
  { code: '+976 MN', name: 'Mongolia' },
  { code: '+382 ME', name: 'Montenegro' },
  { code: '+212 MA', name: 'Morocco' },
  { code: '+95 MM', name: 'Myanmar' },
  { code: '+264 NA', name: 'Namibia' },
  { code: '+977 NP', name: 'Nepal' },
  { code: '+31 NL', name: 'Netherlands' },
  { code: '+64 NZ', name: 'New Zealand' },
  { code: '+505 NI', name: 'Nicaragua' },
  { code: '+234 NG', name: 'Nigeria' },
  { code: '+47 NO', name: 'Norway' },
  { code: '+968 OM', name: 'Oman' },
  { code: '+92 PK', name: 'Pakistan' },
  { code: '+507 PA', name: 'Panama' },
  { code: '+675 PG', name: 'Papua New Guinea' },
  { code: '+595 PY', name: 'Paraguay' },
  { code: '+51 PE', name: 'Peru' },
  { code: '+63 PH', name: 'Philippines' },
  { code: '+48 PL', name: 'Poland' },
  { code: '+351 PT', name: 'Portugal' },
  { code: '+974 QA', name: 'Qatar' },
  { code: '+40 RO', name: 'Romania' },
  { code: '+7 RU', name: 'Russia' },
  { code: '+250 RW', name: 'Rwanda' },
  { code: '+966 SA', name: 'Saudi Arabia' },
  { code: '+221 SN', name: 'Senegal' },
  { code: '+381 RS', name: 'Serbia' },
  { code: '+421 SK', name: 'Slovakia' },
  { code: '+386 SI', name: 'Slovenia' },
  { code: '+27 ZA', name: 'South Africa' },
  { code: '+82 KR', name: 'South Korea' },
  { code: '+34 ES', name: 'Spain' },
  { code: '+94 LK', name: 'Sri Lanka' },
  { code: '+46 SE', name: 'Sweden' },
  { code: '+41 CH', name: 'Switzerland' },
  { code: '+886 TW', name: 'Taiwan' },
  { code: '+255 TZ', name: 'Tanzania' },
  { code: '+66 TH', name: 'Thailand' },
  { code: '+216 TN', name: 'Tunisia' },
  { code: '+90 TR', name: 'Turkey' },
  { code: '+256 UG', name: 'Uganda' },
  { code: '+380 UA', name: 'Ukraine' },
  { code: '+971 AE', name: 'United Arab Emirates' },
  { code: '+44 GB', name: 'United Kingdom' },
  { code: '+1 US', name: 'United States' },
  { code: '+598 UY', name: 'Uruguay' },
  { code: '+998 UZ', name: 'Uzbekistan' },
  { code: '+58 VE', name: 'Venezuela' },
  { code: '+84 VN', name: 'Vietnam' },
  { code: '+967 YE', name: 'Yemen' },
  { code: '+260 ZM', name: 'Zambia' },
  { code: '+263 ZW', name: 'Zimbabwe' },
];

export const Contact: React.FC<{ hideHeader?: boolean }> = ({ hideHeader = false }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [eyebrowVisible, setEyebrowVisible] = useState(false);
  const [activeCardTab, setActiveCardTab] = useState<'address' | 'contact'>('address');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [countryCode, setCountryCode] = useState('+65 SG');
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const countryDropdownRef = useRef<HTMLDivElement | null>(null);

  const filteredCountries = COUNTRY_CODES.filter((c) => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(e.target as Node)
      ) {
        setCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const [phone, setPhone] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);

  const getIsoCountry = (codeStr: string): CountryCode => {
    const parts = codeStr.trim().split(/\s+/);
    return (parts[1] || 'SG') as CountryCode;
  };

  const getPhoneValidationError = (digits: string, codeStr: string): string | null => {
    if (!digits) return 'Phone number is required.';
    const iso = getIsoCountry(codeStr);
    const lenCheck = validatePhoneNumberLength(digits, iso);
    if (lenCheck === 'TOO_SHORT') {
      return `Phone number is too short for ${iso}.`;
    }
    if (lenCheck === 'TOO_LONG') {
      return `Phone number is too long for ${iso}.`;
    }
    const parsed = parsePhoneNumberFromString(digits, iso);
    if (!parsed || !parsed.isValid()) {
      return `Please enter a valid phone number for ${iso}.`;
    }
    return null;
  };

  const handlePhoneChange = (raw: string, codeStr: string = countryCode) => {
    let digits = raw.replace(/\D/g, '');
    const iso = getIsoCountry(codeStr);
    while (digits.length > 0 && validatePhoneNumberLength(digits, iso) === 'TOO_LONG') {
      digits = digits.slice(0, -1);
    }
    setPhone(digits);
    setPhoneTouched(true);
  };

  const phoneError = phoneTouched ? getPhoneValidationError(phone, countryCode) : null;
  const [email, setEmail] = useState('');
  const [fileName, setFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const formColRef = useRef<HTMLFormElement | null>(null);
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    email: string;
    company?: string;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      setEyebrowVisible(rect.top < window.innerHeight * 0.88);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      const allowedExtensions = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
      if (!allowedExtensions.includes(extension)) {
        setSelectedFile(null);
        setFileName('');
        setStatusMsg({ type: 'error', text: 'Please upload a PDF, DOC, DOCX, JPG, or PNG file.' });
        return;
      }
      if (file.size === 0 || file.size > 10 * 1024 * 1024) {
        setSelectedFile(null);
        setFileName('');
        setStatusMsg({ type: 'error', text: 'The uploaded file must be larger than 0 bytes and 10 MB or smaller.' });
        return;
      }
      setSelectedFile(file);
      setFileName(file.name);
      setStatusMsg(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatusMsg({
        type: 'error',
        text: 'Please fill in all required fields.',
      });
      return;
    }

    setPhoneTouched(true);
    const pErr = getPhoneValidationError(phone, countryCode);
    if (pErr) {
      setStatusMsg({
        type: 'error',
        text: pErr,
      });
      return;
    }

    if (!accepted) {
      setStatusMsg({
        type: 'error',
        text: 'Please accept the privacy policy to continue.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const recaptchaToken = await executeRecaptcha('contact_enquiry');
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('company', company.trim());
      formData.append('phone', phone.trim() ? `${countryCode} ${phone.trim()}` : '');
      formData.append('email', email.trim());
      formData.append('message', message.trim());
      if (recaptchaToken) {
        formData.append('recaptchaToken', recaptchaToken);
      }
      if (selectedFile) {
        formData.append('attachment', selectedFile, selectedFile.name);
      }

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (formColRef.current) {
          setLockedHeight(formColRef.current.offsetHeight);
        }
        setSubmittedInfo({
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
        });
        setStatusMsg({
          type: 'success',
          text: 'Thank you! Your enquiry has been sent.',
        });
        setName('');
        setCompany('');
        setPhone('');
        setEmail('');
        setFileName('');
        setSelectedFile(null);
        setMessage('');
        setAccepted(false);
      } else {
        setStatusMsg({
          type: 'error',
          text: data.message || 'Failed to send enquiry.',
        });
      }
    } catch {
      setStatusMsg({
        type: 'error',
        text: 'Unable to reach server. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        .tarius-contact-section {
          width: 100%;
          min-height: auto;
          background-color: transparent;
          padding: 100px clamp(16px, 2.6vw, 40px) 80px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-sizing: border-box;
          font-family: 'Poppins', 'Inter', sans-serif;
        }

        .tarius-contact-container {
          width: 100%;
          max-width: 1440px;
          display: grid;
          grid-template-columns: 1fr 1.08fr;
          gap: 56px;
          align-items: stretch;
        }

        /* LEFT CARD */
        .tarius-contact-card {
          border-radius: 20px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          background-color: #ffffff;
          border: 1px solid #e5e7eb;
          min-height: 780px;
          opacity: 0;
          transform: translateX(-60px);
          transition: opacity 1800ms cubic-bezier(0.16, 1, 0.3, 1), transform 1800ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-contact-card.visible {
          opacity: 1;
          transform: translateX(0);
        }

        .tarius-contact-media {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px;
          background-color: #1f2937;
          overflow: hidden;
        }

        .tarius-contact-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: brightness(0.65);
        }

        .tarius-contact-float-box {
          position: relative;
          z-index: 2;
          background: #ffffff;
          border-radius: 18px;
          padding: 28px 34px;
          text-align: center;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.22);
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 290px;
          width: 100%;
        }

        .tarius-contact-phone-badge {
          position: relative;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background-color: #ef0715;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .tarius-contact-phone-badge::before,
        .tarius-contact-phone-badge::after {
          content: '';
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px solid rgba(239, 7, 21, 0.45);
          animation: tariusPhonePulse 2s cubic-bezier(0.24, 0, 0.38, 1) infinite;
          pointer-events: none;
        }

        .tarius-contact-phone-badge::after {
          animation-delay: 1s;
        }

        .tarius-contact-phone-badge svg {
          animation: tariusPhoneRing 2s ease-in-out infinite;
          transform-origin: center;
        }

        @keyframes tariusPhonePulse {
          0% {
            transform: scale(0.85);
            opacity: 0.9;
          }
          100% {
            transform: scale(1.65);
            opacity: 0;
          }
        }

        @keyframes tariusPhoneRing {
          0%, 55%, 100% {
            transform: rotate(0deg);
          }
          10%, 30% {
            transform: rotate(-14deg);
          }
          20%, 40% {
            transform: rotate(14deg);
          }
          50% {
            transform: rotate(-8deg);
          }
        }

        .tarius-contact-float-label {
          font-size: 14px;
          color: #6b7280;
          margin: 0 0 6px 0;
        }

        .tarius-contact-float-number {
          font-size: 26px;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
          letter-spacing: -0.01em;
        }

        .tarius-contact-call-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: #1a1a1a;
          color: #ffffff;
          padding: 9px 20px;
          border-radius: 9999px;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          transition: background-color 180ms ease;
        }

        .tarius-contact-call-btn:hover {
          background-color: #000000;
        }

        .tarius-contact-bottom-bar {
          display: grid;
          grid-template-columns: 1.35fr 1fr;
        }

        .tarius-contact-address-box {
          position: relative;
          background-color: #ffffff;
          padding: 26px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .tarius-contact-address-box::before {
          content: '';
          position: absolute;
          top: 0;
          left: 16px;
          right: 16px;
          height: 3px;
          background-color: #ef0715;
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.28s ease;
        }

        .tarius-contact-address-box:hover::before {
          transform: scaleX(1);
        }

        .tarius-contact-pin-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background-color: #1a1a1a;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .tarius-contact-info-label {
          font-size: 13px;
          color: #6b7280;
          margin-bottom: 2px;
        }

        .tarius-contact-address-text {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          line-height: 1.35;
        }

        .tarius-contact-red-box {
          position: relative;
          background-color: #ef0715;
          padding: 26px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #ffffff;
        }

        .tarius-contact-white-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background-color: #ffffff;
          color: #ef0715;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .tarius-contact-red-label {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.85);
          margin-bottom: 2px;
        }

        .tarius-contact-red-number {
          font-size: 15px;
          font-weight: 600;
          color: #ffffff;
        }

        /* RIGHT FORM */
        .tarius-contact-form-col {
          display: flex;
          flex-direction: column;
          justify-content: center;
          text-align: left;
          opacity: 0;
          transform: translateY(60px);
          transition: opacity 1800ms cubic-bezier(0.16, 1, 0.3, 1) 150ms, transform 1800ms cubic-bezier(0.16, 1, 0.3, 1) 150ms;
        }

        .tarius-contact-form-col.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-contact-form > * {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), transform 700ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tarius-contact-form-col.visible .tarius-contact-form > * {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-contact-form-col.visible .tarius-contact-form > *:nth-child(1) { transition-delay: 120ms; }
        .tarius-contact-form-col.visible .tarius-contact-form > *:nth-child(2) { transition-delay: 240ms; }
        .tarius-contact-form-col.visible .tarius-contact-form > *:nth-child(3) { transition-delay: 360ms; }
        .tarius-contact-form-col.visible .tarius-contact-form > *:nth-child(4) { transition-delay: 480ms; }
        .tarius-contact-form-col.visible .tarius-contact-form > *:nth-child(5) { transition-delay: 600ms; }
        .tarius-contact-form-col.visible .tarius-contact-form > *:nth-child(6) { transition-delay: 720ms; }

        .tarius-contact-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 36px;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 500ms ease-out, transform 500ms ease-out;
        }

        .tarius-contact-eyebrow.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .tarius-contact-eyebrow-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #ef0715;
          display: inline-block;
        }

        .tarius-contact-eyebrow-text {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 100%;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #4b5563;
        }

        .tarius-contact-heading {
          font-family: 'Poppins', 'Inter', sans-serif;
          font-size: 48px;
          font-weight: 500;
          line-height: 114%;
          color: #1a1a1a;
          margin: 0 0 14px 0;
          letter-spacing: 0px;
        }

        .tarius-contact-subtext {
          font-size: 22px;
          font-weight: 400;
          line-height: 1.5;
          color: #4b5563;
          margin: 0 0 24px 0;
        }

        @keyframes tariusSuccessCardIn {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes tariusSuccessPop {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          70% {
            transform: scale(1.08);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .tarius-contact-success-card {
          min-height: 580px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          border-radius: 24px;
          background: linear-gradient(180deg, #fff5f5 0%, #ffffff 45%);
          padding: 48px 32px;
          text-align: center;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.06);
          border: 1px solid rgba(239, 7, 21, 0.08);
          animation: tariusSuccessCardIn 750ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .tarius-contact-success-icon-ring {
          width: 72px;
          height: 72px;
          margin: 0 auto 24px;
          border-radius: 50%;
          border: 2px solid #ef0715;
          padding: 5px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: tariusSuccessPop 550ms cubic-bezier(0.16, 1, 0.3, 1) 120ms both;
        }

        .tarius-contact-success-icon-inner {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: #ef0715;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tarius-contact-form {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .tarius-contact-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .tarius-contact-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .tarius-contact-label {
          font-size: 15px;
          font-weight: 500;
          color: #1a1a1a;
        }

        .tarius-contact-req {
          color: #ef0715;
        }

        .tarius-contact-input {
          width: 100%;
          padding: 14px 14px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background-color: #ffffff;
          font-family: inherit;
          font-size: 15px;
          color: #1a1a1a;
          box-sizing: border-box;
          outline: none;
        }

        .tarius-contact-input:focus {
          border-color: #ef0715;
        }

        .tarius-contact-phone-wrap {
          display: flex;
          gap: 8px;
        }

        .tarius-contact-select {
          padding: 14px 8px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background-color: #ffffff;
          font-family: inherit;
          font-size: 15px;
          color: #1a1a1a;
          outline: none;
        }

        .tarius-contact-dropzone {
          border: 1.5px dashed #d1d5db;
          border-radius: 10px;
          background-color: #ffffff;
          padding: 32px 16px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }

        .tarius-contact-upload-icon {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background-color: #fef2f2;
          color: #ef0715;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tarius-contact-drop-text {
          font-size: 14px;
          color: #374151;
        }

        .tarius-contact-browse {
          color: #ef0715;
          font-weight: 600;
        }

        .tarius-contact-drop-hint {
          font-size: 13px;
          color: #9ca3af;
        }

        .tarius-contact-textarea {
          width: 100%;
          min-height: 180px;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background-color: #ffffff;
          font-family: inherit;
          font-size: 15px;
          color: #1a1a1a;
          box-sizing: border-box;
          resize: vertical;
          outline: none;
        }

        .tarius-contact-textarea:focus {
          border-color: #ef0715;
        }

        .tarius-contact-checkbox-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #4b5563;
          cursor: pointer;
        }

        .tarius-contact-submit {
          width: 100%;
          height: 56px;
          border-radius: 999px;
          border: none;
          background-color: #ef0715;
          color: #ffffff;
          font-family: inherit;
          font-size: 17px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: background-color 180ms ease;
        }

        .tarius-contact-submit:hover {
          background-color: #c90010;
        }

        .tarius-contact-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        @media (max-width: 960px) {
          .tarius-contact-container {
            grid-template-columns: 1fr;
          }
          .tarius-contact-card {
            min-height: 460px;
          }
        }

        @media (max-width: 600px) {
          .tarius-contact-row,
          .tarius-contact-bottom-bar {
            grid-template-columns: 1fr;
          }
          .tarius-contact-heading {
            font-size: 26px;
          }
        }
      `}</style>

      <section ref={sectionRef} className="tarius-contact-section" id="contact">
        <div className="tarius-contact-container">
          {/* LEFT CONTACT CARD */}
          <div className={`tarius-contact-card ${eyebrowVisible ? 'visible' : ''}`}>
            {activeCardTab === 'address' ? (
              <div
                className="tarius-contact-media"
                style={{
                  backgroundColor: '#eef2ea',
                  padding: 0,
                  display: 'block',
                  position: 'relative',
                }}
              >
                <iframe
                  title="Tarius Technology Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.69753030774!2d103.83097827581643!3d1.3581050615474657!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31da190ec6d00001%3A0x177800346faf7460!2sTarius%20Technology!5e0!3m2!1sen!2sin!4v1796095478949!5m2!1sen!2sin"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    border: 0,
                    display: 'block',
                  }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />

                {/* Top Info Card */}
                <a
                  href="https://www.google.com/maps/place/Tarius+Technology/@1.3580997,103.8335532,17z/data=!4m6!3m5!1s0x31da190ec6d00001:0x177800346faf7460!8m2!3d1.3580997!4d103.8335532!16s%2Fg%2F11c5_x_0_0"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Tarius Technology in Google Maps"
                  style={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    right: 16,
                    zIndex: 2,
                    background: '#ffffff',
                    borderRadius: 12,
                    padding: '14px 16px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                    textAlign: 'left',
                    textDecoration: 'none',
                    display: 'block',
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 2 }}>
                    Tarius Technology
                  </div>
                  <div style={{ fontSize: 11.5, color: '#6b7280', marginBottom: 6 }}>
                    #07-54, Midview City, 20 Sin Ming Lane, Singapore 573968
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#ef0715' }}>
                    Open in Google Maps ↗
                  </div>
                </a>
              </div>
            ) : (
              <div className="tarius-contact-media">
                <img
                  src={contactEngineeringImg}
                  alt="Tarius Technology Engineering Team"
                  className="tarius-contact-bg-img"
                />
                <div className="tarius-contact-float-box">
                  <div className="tarius-contact-phone-badge" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <p className="tarius-contact-float-label">
                    Speak to our engineering team
                  </p>
                  <p className="tarius-contact-float-number">+65 6694 3186</p>
                </div>
              </div>
            )}

            <div className="tarius-contact-bottom-bar">
              <button
                type="button"
                onClick={() => setActiveCardTab('address')}
                className={
                  activeCardTab === 'address'
                    ? 'tarius-contact-red-box'
                    : 'tarius-contact-address-box'
                }
                style={{ border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
              >
                <div
                  className={
                    activeCardTab === 'address'
                      ? 'tarius-contact-white-circle'
                      : 'tarius-contact-pin-circle'
                  }
                  aria-hidden="true"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <div
                    className={
                      activeCardTab === 'address'
                        ? 'tarius-contact-red-label'
                        : 'tarius-contact-info-label'
                    }
                  >
                    Address
                  </div>
                  <div
                    className={
                      activeCardTab === 'address'
                        ? 'tarius-contact-red-number'
                        : 'tarius-contact-address-text'
                    }
                  >
                    20, Sin Ming Lane, #07-54, Midview City, Singapore 573968
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveCardTab('contact')}
                className={
                  activeCardTab === 'contact'
                    ? 'tarius-contact-red-box'
                    : 'tarius-contact-address-box'
                }
                style={{ border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
              >
                <div
                  className={
                    activeCardTab === 'contact'
                      ? 'tarius-contact-white-circle'
                      : 'tarius-contact-pin-circle'
                  }
                  aria-hidden="true"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <div>
                  <div
                    className={
                      activeCardTab === 'contact'
                        ? 'tarius-contact-red-label'
                        : 'tarius-contact-info-label'
                    }
                  >
                    Contact
                  </div>
                  <div
                    className={
                      activeCardTab === 'contact'
                        ? 'tarius-contact-red-number'
                        : 'tarius-contact-address-text'
                    }
                  >
                    +65 6694 3186
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* RIGHT ENQUIRY FORM */}
          <div className={`tarius-contact-form-col ${eyebrowVisible ? 'visible' : ''}`}>
            {!hideHeader && (
              <>
                <div
                  className={`tarius-contact-eyebrow ${
                    eyebrowVisible ? 'visible' : ''
                  }`}
                  style={{ justifyContent: 'flex-start', marginBottom: 12 }}
                >
                  <span className="tarius-contact-eyebrow-dot" aria-hidden="true" />
                  <span className="tarius-contact-eyebrow-text">CONTACT US</span>
                </div>

                <h2 className="tarius-contact-heading">
                  Have a project in mind or need a reliable engineering solution?
                </h2>

                <p className="tarius-contact-subtext">
                  Connect with our team to discuss your requirements. We&apos;re
                  here to help you find the right products and technical support for
                  your needs.
                </p>
              </>
            )}

            {submittedInfo ? (
              <div
                className="tarius-contact-success-card"
                style={lockedHeight ? { minHeight: `${lockedHeight}px` } : undefined}
              >
                <div className="tarius-contact-success-icon-ring">
                  <div className="tarius-contact-success-icon-inner">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                </div>
                <h3 style={{ margin: '0 0 12px', fontSize: 28, fontWeight: 600, color: '#111827' }}>
                  Enquiry sent
                </h3>
                <p style={{ margin: '0 auto 22px', maxWidth: 400, fontSize: 15, lineHeight: 1.6, color: '#4b5563' }}>
                  Thank you, {submittedInfo.name}. Your enquiry is with the Tarius team and an engineer will reply to{' '}
                  <strong style={{ color: '#111827', fontWeight: 600 }}>{submittedInfo.email}</strong>.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginBottom: 28 }}>
                  {submittedInfo.company && (
                    <span style={{ background: '#f3f4f6', color: '#374151', fontSize: 13, fontWeight: 500, padding: '6px 14px', borderRadius: 9999 }}>
                      {submittedInfo.company}
                    </span>
                  )}
                  <span style={{ background: '#fef2f2', color: '#ef0715', fontSize: 13, fontWeight: 500, padding: '6px 14px', borderRadius: 9999 }}>
                    Need it sooner? Call +65 6694 3186
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedInfo(null);
                      setStatusMsg(null);
                    }}
                    style={{
                      padding: '11px 22px',
                      borderRadius: 9999,
                      border: '1px solid #d1d5db',
                      background: '#ffffff',
                      color: '#111827',
                      fontSize: 14,
                      fontWeight: 500,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    Send another enquiry
                  </button>
                  <a
                    href="/products"
                    style={{
                      padding: '11px 24px',
                      borderRadius: 9999,
                      background: '#ef0715',
                      color: '#ffffff',
                      fontSize: 14,
                      fontWeight: 600,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    Explore products
                  </a>
                </div>
              </div>
            ) : (
            <form ref={formColRef} className="tarius-contact-form" onSubmit={handleSubmit} encType="multipart/form-data">
              <div
                className="tarius-contact-row"
                style={{ position: 'relative', zIndex: countryOpen ? 40 : 'auto' }}
              >
                <div className="tarius-contact-field">
                  <label className="tarius-contact-label">
                    Name <span className="tarius-contact-req">*</span>
                  </label>
                  <input
                    className="tarius-contact-input"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="tarius-contact-field">
                  <label className="tarius-contact-label">
                    Company name <span className="tarius-contact-req">*</span>
                  </label>
                  <input
                    className="tarius-contact-input"
                    placeholder="Your company name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div
                className="tarius-contact-row"
                style={{ position: 'relative', zIndex: countryOpen ? 40 : 'auto' }}
              >
                <div className="tarius-contact-field">
                  <label className="tarius-contact-label">
                    Phone <span className="tarius-contact-req">*</span>
                  </label>
                  <div className="tarius-contact-phone-wrap">
                    <div
                      ref={countryDropdownRef}
                      style={{ position: 'relative', flexShrink: 0 }}
                    >
                      <button
                        type="button"
                        className="tarius-contact-select"
                        onClick={() => {
                          setCountryOpen((prev) => !prev);
                          setCountrySearch('');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{countryCode}</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>

                      {countryOpen && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 'calc(100% + 4px)',
                            left: 0,
                            width: '240px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #d1d5db',
                            borderRadius: '10px',
                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.12)',
                            zIndex: 100,
                            overflow: 'hidden',
                          }}
                        >
                          <div style={{ padding: '8px', borderBottom: '1px solid #e5e7eb' }}>
                            <input
                              type="text"
                              autoFocus
                              placeholder="Search country..."
                              value={countrySearch}
                              onChange={(e) => setCountrySearch(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '6px 10px',
                                fontSize: '12.5px',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                outline: 'none',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                          <div style={{ maxHeight: '210px', overflowY: 'auto' }}>
                            {filteredCountries.length === 0 ? (
                              <div style={{ padding: '10px 12px', fontSize: '12.5px', color: '#6b7280' }}>
                                No country found
                              </div>
                            ) : (
                              filteredCountries.map((c) => (
                                <button
                                  key={c.code}
                                  type="button"
                                  onClick={() => {
                                    setCountryCode(c.code);
                                    setCountryOpen(false);
                                    setCountrySearch('');
                                    if (phone) {
                                      handlePhoneChange(phone, c.code);
                                    }
                                  }}
                                  style={{
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '8px 12px',
                                    fontSize: '12.5px',
                                    border: 'none',
                                    backgroundColor:
                                      c.code === countryCode ? '#fef2f2' : '#ffffff',
                                    color: c.code === countryCode ? '#ef0715' : '#1a1a1a',
                                    fontWeight: c.code === countryCode ? 600 : 400,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                  }}
                                >
                                  <span>{c.name}</span>
                                  <span style={{ color: '#6b7280', fontSize: '12px' }}>{c.code}</span>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <input
                      className="tarius-contact-input"
                      type="tel"
                      inputMode="numeric"
                      placeholder="6694 3186"
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      onBlur={() => setPhoneTouched(true)}
                      style={phoneError ? { borderColor: '#ef0715' } : undefined}
                      required
                    />
                  </div>
                  {phoneError && (
                    <span style={{ fontSize: '11.5px', color: '#ef0715', marginTop: '2px' }}>
                      {phoneError}
                    </span>
                  )}
                </div>
                <div className="tarius-contact-field">
                  <label className="tarius-contact-label">
                    Email <span className="tarius-contact-req">*</span>
                  </label>
                  <input
                    type="email"
                    className="tarius-contact-input"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="tarius-contact-field">
                <label className="tarius-contact-label">Upload File</label>
                <label className="tarius-contact-dropzone">
                  <span className="tarius-contact-upload-icon" aria-hidden="true">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </span>
                  <span className="tarius-contact-drop-text">
                    {fileName ? (
                      <strong>{fileName}</strong>
                    ) : (
                      <>
                        Drag &amp; drop files here or{' '}
                        <span className="tarius-contact-browse">
                          click to browse
                        </span>
                      </>
                    )}
                  </span>
                  <span className="tarius-contact-drop-hint">
                    Supported formats: PDF, DOC, JPG, PNG (Max 10MB)
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div className="tarius-contact-field">
                <label className="tarius-contact-label">
                  Message/ Enquiry <span className="tarius-contact-req">*</span>
                </label>
                <textarea
                  className="tarius-contact-textarea"
                  placeholder="Tell us about your requirements (up to 600 words)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <label className="tarius-contact-checkbox-row">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                />
                <span>By continuing, you accept the privacy policy</span>
              </label>

              {statusMsg && (
                <div
                  style={{
                    fontSize: 13,
                    padding: '10px 14px',
                    borderRadius: 8,
                    backgroundColor:
                      statusMsg.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    color:
                      statusMsg.type === 'success' ? '#15803d' : '#ef0715',
                  }}
                >
                  {statusMsg.text}
                </div>
              )}

              <button
                type="submit"
                className="tarius-contact-submit"
                disabled={submitting}
              >
                <span>{submitting ? 'Sending...' : 'Send enquiry'}</span>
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
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
