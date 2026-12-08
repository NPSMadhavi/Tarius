import React, { useState } from 'react';
import { useConfirmation } from './confirmation-modal';

export interface BannerRecord {
  id: number;
  image_url: string;
  width?: number | null;
  height?: number | null;
  is_shown: boolean;
  created_at?: string;
}

interface BannerModuleProps {
  banners: BannerRecord[];
  onRefresh: () => void;
}

export const BannerModule: React.FC<BannerModuleProps> = ({
  banners,
  onRefresh,
}) => {
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [selectedSize, setSelectedSize] = useState<{ width: number; height: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { confirm, confirmationModal } = useConfirmation();

  const readImageWithSize = (file: File, onLoaded: (url: string, width: number, height: number) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => onLoaded(dataUrl, img.naturalWidth, img.naturalHeight);
      img.onerror = () => onLoaded(dataUrl, 0, 0);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleAddBanner = async () => {
    if (!selectedImageUrl) return;
    setSaving(true);
    try {
      await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: selectedImageUrl,
          width: selectedSize?.width || null,
          height: selectedSize?.height || null,
        }),
      });
      setSelectedFileName('');
      setSelectedImageUrl('');
      setSelectedSize(null);
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleShow = async (banner: BannerRecord) => {
    await fetch(`/api/banners/${banner.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_shown: !banner.is_shown }),
    });
    onRefresh();
  };

  const handleEditBanner = (banner: BannerRecord) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      readImageWithSize(file, async (url, width, height) => {
        await fetch(`/api/banners/${banner.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image_url: url, width, height }),
        });
        onRefresh();
      });
    };
    input.click();
  };

  const handleDeleteBanner = async (id: number) => {
  const confirmed = await confirm({
    title: 'Delete Banner?',
    message:
      'Are you sure you want to delete this banner? This action cannot be undone.',
    confirmText: 'Delete Banner',
  });

  if (!confirmed) return;

  await fetch(`/api/banners/${id}`, {
    method: 'DELETE',
  });

  onRefresh();
};

  return (
  <div style={{ width: '100%' }}>
    {confirmationModal}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'var(--banner-columns, minmax(280px, 340px) minmax(0, 1fr))',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Left: Add Banner Card */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 16,
            border: '1px solid #e5e7eb',
            padding: 20,
          }}
        >
          <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600, color: '#111827' }}>
            Add Banner
          </h2>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#111827' }}>
            Image <span style={{ color: '#ef0715' }}>*</span>
          </label>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1px solid #d1d5db',
              background: '#ffffff',
              marginBottom: 8,
            }}
          >
            <input
              id="admin-banner-file-input"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                setSelectedFileName(file.name);
                readImageWithSize(file, (url, width, height) => {
                  setSelectedImageUrl(url);
                  setSelectedSize({ width, height });
                });
              }}
            />
            <button
              type="button"
              onClick={() => document.getElementById('admin-banner-file-input')?.click()}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #d1d5db',
                background: '#f3f4f6',
                color: '#111827',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
                flexShrink: 0,
              }}
            >
              Choose File
            </button>
            <span
              style={{
                fontSize: 12.5,
                color: '#6b7280',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {selectedFileName || 'No file chosen'}
            </span>
          </div>

          <p style={{ margin: '0 0 14px', fontSize: 11.5, color: '#6b7280' }}>
            Select a banner image to upload and preview before adding.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              disabled={!selectedImageUrl}
              onClick={() => selectedImageUrl && setPreviewUrl(selectedImageUrl)}
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#111827',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: selectedImageUrl ? 'pointer' : 'not-allowed',
                opacity: selectedImageUrl ? 1 : 0.5,
                fontFamily: 'inherit',
              }}
            >
              Preview
            </button>
            <button
              type="button"
              disabled={!selectedImageUrl || saving}
              onClick={handleAddBanner}
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                border: 'none',
                background: '#ef0715',
                color: '#ffffff',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: selectedImageUrl && !saving ? 'pointer' : 'not-allowed',
                opacity: selectedImageUrl && !saving ? 1 : 0.6,
                fontFamily: 'inherit',
              }}
            >
              {saving ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>

        {/* Right: Manage Banners */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#111827' }}>
              Manage Banners
            </h2>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 9999,
                background: '#111827',
                color: '#ffffff',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              {banners.length} {banners.length === 1 ? 'Banner' : 'Banners'}
            </span>
          </div>

          {banners.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: 16,
                border: '1px solid #e5e7eb',
                padding: 28,
                textAlign: 'center',
                color: '#6b7280',
                fontSize: 14,
              }}
            >
              No banners uploaded yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {banners.map((b) => (
                <div
                  key={b.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1px solid #e5e7eb',
                    padding: 16,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 12,
                    }}
                  >
                    <span style={{ fontSize: 12.5, color: '#6b7280' }}>
                      {b.width && b.height ? `Size: ${b.width}px × ${b.height}px` : 'Size: Auto'}
                    </span>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 9999,
                        background: b.is_shown ? '#dcfce7' : '#e5e7eb',
                        color: b.is_shown ? '#166534' : '#374151',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {b.is_shown ? 'Shown' : 'Not shown'}
                    </span>
                  </div>

                  <div
                    style={{
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid #f3f4f6',
                      marginBottom: 14,
                      background: '#f9fafb',
                    }}
                  >
                    <img
                      src={b.image_url}
                      alt={`Banner ${b.id}`}
                      style={{ width: '100%', maxHeight: 260, objectFit: 'cover', display: 'block' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 100px), 1fr))', gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => setPreviewUrl(b.image_url)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: '1px solid #e5e7eb',
                        background: '#ffffff',
                        color: '#1d4ed8',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleShow(b)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: 'none',
                        background: b.is_shown ? '#374151' : '#ef0715',
                        color: '#ffffff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      {b.is_shown ? (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      )}
                      <span>{b.is_shown ? 'Hide' : 'Show'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditBanner(b)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: '1px solid #e5e7eb',
                        background: '#ffffff',
                        color: '#111827',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBanner(b.id)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: 'none',
                        background: '#fef2f2',
                        color: '#ef0715',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PREVIEW MODAL */}
      {previewUrl && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
          onClick={() => setPreviewUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 960,
              background: '#ffffff',
              borderRadius: 16,
              padding: 20,
              boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
            }}
          >
            <button
              type="button"
              onClick={() => setPreviewUrl(null)}
              aria-label="Close"
              title="Close"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 32,
                height: 32,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                background: '#ffffff',
                color: '#374151',
                fontSize: 18,
                lineHeight: 1,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ×
            </button>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>Banner Preview</h3>
            <img
              src={previewUrl}
              alt="Banner Preview"
              style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 10 }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BannerModule;
