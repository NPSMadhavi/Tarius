import React, { useState } from 'react';
import serviceDesignImg from '../assets/service-design.jpg';
import serviceManufactureImg from '../assets/service-manufacture.jpg';
import serviceFabricationImg from '../assets/service-fabrication.jpg';
import serviceSparePartsImg from '../assets/service-spare-parts.jpg';
import serviceInstallationImg from '../assets/service-installation.jpg';
import serviceConsultationImg from '../assets/service-consultation.jpg';
import serviceFieldImg from '../assets/service-field.jpg';
import serviceGasVacuumImg from '../assets/service-gas-vacuum.jpg';

const DEFAULT_SERVICE_IMAGES: Record<string, string> = {
  design: serviceDesignImg,
  manufacture: serviceManufactureImg,
  fabrication: serviceFabricationImg,
  'spare-parts': serviceSparePartsImg,
  installation: serviceInstallationImg,
  'process-consultation': serviceConsultationImg,
  'field-service': serviceFieldImg,
  'gas-vacuum': serviceGasVacuumImg,
};

export interface ServiceRecord {
  id: number;
  slug: string;
  title: string;
  description: string;
  image_url?: string | null;
  display_order: number;
}

interface ServicesModuleProps {
  services: ServiceRecord[];
  onRefresh: () => void;
}

export const ServicesModule: React.FC<ServicesModuleProps> = ({
  services,
  onRefresh,
}) => {
  const [svcTitle, setSvcTitle] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcImageUrl, setSvcImageUrl] = useState('');
  const [svcUploading, setSvcUploading] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [serviceSaving, setServiceSaving] = useState(false);
  const [serviceError, setServiceError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<ServiceRecord | null>(null);

  const handleServiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSvcUploading(true);
    setServiceError('');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, dataUrl: reader.result }),
        });
        const data = await res.json();
        if (!res.ok || !data.success || !data.url) {
          setServiceError(data.message || 'Failed to upload service image.');
          return;
        }
        setSvcImageUrl(data.url);
      } catch {
        setServiceError('Unable to upload service image.');
      } finally {
        setSvcUploading(false);
      }
    };
    reader.onerror = () => {
      setSvcUploading(false);
      setServiceError('Unable to read the selected image.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveService = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!svcTitle.trim() || !svcDesc.trim()) {
      setServiceError('Service title and description are required.');
      return;
    }
    if (!svcImageUrl) {
      setServiceError('Service image is required.');
      return;
    }
    setServiceSaving(true);
    setServiceError('');

    try {
      const isEditing = editingServiceId !== null;
      const slug = svcTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const res = await fetch(
        isEditing ? `/api/services/${editingServiceId}` : '/api/services',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...(isEditing ? {} : { slug, display_order: services.length + 1 }),
            title: svcTitle.trim(),
            description: svcDesc.trim(),
            image_url: svcImageUrl || undefined,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        setServiceError(data.message || 'Failed to save service.');
        return;
      }

      setSvcTitle('');
      setSvcDesc('');
      setSvcImageUrl('');
      setEditingServiceId(null);
      setIsAddModalOpen(false);
      onRefresh();
    } catch {
      setServiceError('Unable to reach the server.');
    } finally {
      setServiceSaving(false);
    }
  };

  const handleOpenAddModal = () => {
    setSvcTitle('');
    setSvcDesc('');
    setSvcImageUrl('');
    setServiceError('');
    setEditingServiceId(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    if (serviceSaving || svcUploading) return;
    setIsAddModalOpen(false);
    setSvcTitle('');
    setSvcDesc('');
    setSvcImageUrl('');
    setServiceError('');
  };

  const handleEditService = (service: ServiceRecord) => {
    setEditingServiceId(service.id);
    setSvcTitle(service.title);
    setSvcDesc(service.description);
    setSvcImageUrl(service.image_url || '');
    setServiceError('');
  };

  const handleCancelEdit = () => {
    setEditingServiceId(null);
    setSvcTitle('');
    setSvcDesc('');
    setSvcImageUrl('');
    setServiceError('');
  };

  const handleConfirmDeleteService = async () => {
    if (!deleteTarget) return;
    await fetch(`/api/services/${deleteTarget.id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    onRefresh();
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Services</h1>
        <button
          type="button"
          onClick={handleOpenAddModal}
          style={{
            padding: '10px 16px',
            border: 'none',
            borderRadius: 8,
            background: '#ef0715',
            color: '#ffffff',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          + Add Service
        </button>
      </div>

      {isAddModalOpen && (
        <div
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseAddModal();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2100,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-service-title"
            onSubmit={handleSaveService}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 560,
              maxHeight: 'calc(var(--screen-height) - 40px)',
              overflowY: 'auto',
              boxSizing: 'border-box',
              padding: 24,
              borderRadius: 16,
              background: '#ffffff',
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            <button
              type="button"
              onClick={handleCloseAddModal}
              disabled={serviceSaving || svcUploading}
              aria-label="Close add service dialog"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 30,
                height: 30,
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                background: '#ffffff',
                color: '#374151',
                fontSize: 18,
                cursor: 'pointer',
              }}
            >
              ×
            </button>
            <h2 id="add-service-title" style={{ margin: '0 38px 18px 0', fontSize: 19, fontWeight: 600 }}>
              Add Service
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label htmlFor="admin-service-add-title" style={{ display: 'block', marginBottom: 6, color: '#374151', fontSize: 12.5, fontWeight: 500 }}>
                  Service Title *
                </label>
                <input
                  id="admin-service-add-title"
                  type="text"
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  placeholder="Service title"
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                  }}
                />
              </div>
              <div>
                <label htmlFor="admin-service-add-description" style={{ display: 'block', marginBottom: 6, color: '#374151', fontSize: 12.5, fontWeight: 500 }}>
                  Description *
                </label>
                <textarea
                  id="admin-service-add-description"
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  placeholder="Describe this service"
                  rows={4}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    boxSizing: 'border-box',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <div style={{ marginBottom: 6, color: '#374151', fontSize: 12.5, fontWeight: 500 }}>
                  Service Image *
                </div>
                {svcImageUrl ? (
                  <img
                    src={svcImageUrl}
                    alt={svcTitle.trim() || 'Service preview'}
                    style={{
                      display: 'block',
                      width: '100%',
                      maxHeight: 220,
                      marginBottom: 10,
                      borderRadius: 10,
                      objectFit: 'cover',
                      background: '#f3f4f6',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 110,
                      marginBottom: 10,
                      border: '1px dashed #d1d5db',
                      borderRadius: 10,
                      background: '#f9fafb',
                      color: '#6b7280',
                      fontSize: 12.5,
                    }}
                  >
                    Image preview will appear here
                  </div>
                )}
                <label
                  htmlFor="admin-service-add-image"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: 8,
                    background: '#ffffff',
                    color: '#374151',
                    fontSize: 12.5,
                    fontWeight: 500,
                    cursor: svcUploading ? 'wait' : 'pointer',
                  }}
                >
                  {svcUploading ? 'Uploading...' : svcImageUrl ? 'Change Image' : 'Upload Image'}
                </label>
                <input
                  id="admin-service-add-image"
                  type="file"
                  accept="image/*"
                  onChange={handleServiceImageUpload}
                  disabled={svcUploading || serviceSaving}
                  style={{ display: 'none' }}
                />
              </div>
            </div>
            {serviceError && (
              <div role="alert" style={{ marginTop: 14, color: '#dc2626', fontSize: 12.5 }}>
                {serviceError}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
              <button
                type="button"
                onClick={handleCloseAddModal}
                disabled={serviceSaving || svcUploading}
                style={{
                  padding: '9px 15px',
                  border: '1px solid #d1d5db',
                  borderRadius: 8,
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: 13,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={serviceSaving || svcUploading}
                style={{
                  padding: '9px 16px',
                  border: 'none',
                  borderRadius: 8,
                  background: '#ef0715',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: serviceSaving || svcUploading ? 'wait' : 'pointer',
                }}
              >
                {serviceSaving ? 'Saving...' : 'Add Service'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {services.map((s) => {
          const thumbSrc =
            s.image_url || DEFAULT_SERVICE_IMAGES[s.slug] || serviceDesignImg;
          return (
            <div
              key={s.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
                padding: '14px 18px',
                background: '#ffffff',
                borderRadius: 12,
                border: '1px solid #e5e7eb',
                fontSize: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 320px', minWidth: 0 }}>
                <img
                  src={thumbSrc}
                  alt={s.title}
                  style={{
                    width: 72,
                    height: 48,
                    borderRadius: 8,
                    objectFit: 'cover',
                    flexShrink: 0,
                    backgroundColor: '#f3f4f6',
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: '#6b7280' }}>
                    {s.description}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setViewTarget(s)}
                  title="View"
                  aria-label="View"
                  style={{
                    background: '#eff6ff',
                    border: 'none',
                    color: '#1d4ed8',
                    padding: '7px 11px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEditService(s)}
                  title="Edit"
                  aria-label="Edit"
                  style={{
                    background: '#f3f4f6',
                    border: 'none',
                    color: '#374151',
                    padding: '7px 11px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  title="Delete"
                  aria-label="Delete"
                  style={{
                    background: '#fef2f2',
                    border: 'none',
                    color: '#ef0715',
                    padding: '7px 11px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editingServiceId !== null && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2100,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={handleCancelEdit}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 540,
              maxHeight: 'calc(var(--screen-height) - 40px)',
              overflowY: 'auto',
              boxSizing: 'border-box',
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
            }}
          >
            <button
              type="button"
              onClick={handleCancelEdit}
              aria-label="Close"
              title="Close"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 30,
                height: 30,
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
            <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>Edit Service</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 4, color: '#374151' }}>
                  Service Title
                </label>
                <input
                  type="text"
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  placeholder="Service title"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 4, color: '#374151' }}>
                  Description
                </label>
                <textarea
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  placeholder="Description"
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, marginBottom: 6, color: '#374151' }}>
                  Service Image
                </label>
                {(() => {
                  const editingService = services.find((s) => s.id === editingServiceId);
                  const previewImage = svcImageUrl || (editingService ? DEFAULT_SERVICE_IMAGES[editingService.slug] : '') || '';
                  return previewImage ? (
                    <img
                      src={previewImage}
                      alt={svcTitle || 'Service'}
                      style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 10, marginBottom: 8 }}
                    />
                  ) : null;
                })()}
                <input
                  id="admin-service-edit-img"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setSvcImageUrl(String(reader.result || ''));
                    reader.readAsDataURL(file);
                  }}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('admin-service-edit-img')?.click()}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 8,
                    border: '1px solid #d1d5db',
                    background: '#f9fafb',
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {svcImageUrl ? 'Change Image' : 'Upload Image'}
                </button>
              </div>
            </div>
            {serviceError && (
              <div role="alert" style={{ marginTop: 12, color: '#dc2626', fontSize: 12.5 }}>
                {serviceError}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                onClick={handleCancelEdit}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveService}
                disabled={serviceSaving}
                style={{
                  padding: '8px 18px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#ef0715',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: serviceSaving ? 'wait' : 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {serviceSaving ? 'Saving...' : 'Update Service'}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2100,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              maxWidth: 520,
              maxHeight: 'calc(var(--screen-height) - 40px)',
              overflowY: 'auto',
              boxSizing: 'border-box',
              width: '100%',
              border: '1px solid #e5e7eb',
            }}
          >
            <img
              src={
                viewTarget.image_url ||
                DEFAULT_SERVICE_IMAGES[viewTarget.slug] ||
                serviceDesignImg
              }
              alt={viewTarget.title}
              style={{
                width: '100%',
                height: 260,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: 16,
                backgroundColor: '#f3f4f6',
              }}
            />
            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 600 }}>
              {viewTarget.title}
            </h3>
            <p
              style={{
                margin: '0 0 20px',
                fontSize: 14,
                lineHeight: 1.6,
                color: '#4b5563',
              }}
            >
              {viewTarget.description}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                style={{
                  background: '#ef0715',
                  border: 'none',
                  color: '#ffffff',
                  padding: '8px 18px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2100,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: '24px 28px',
              maxWidth: 400,
              maxHeight: 'calc(var(--screen-height) - 40px)',
              overflowY: 'auto',
              boxSizing: 'border-box',
              width: '100%',
              border: '1px solid #e5e7eb',
            }}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600 }}>
              Delete Service?
            </h3>
            <p style={{ margin: '0 0 20px', fontSize: 14, color: '#6b7280' }}>
              Are you sure you want to delete{' '}
              <strong>{deleteTarget.title}</strong>? This action cannot be
              undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{
                  background: '#f3f4f6',
                  border: 'none',
                  color: '#374151',
                  padding: '8px 16px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontFamily: 'inherit',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteService}
                style={{
                  background: '#ef0715',
                  border: 'none',
                  color: '#ffffff',
                  padding: '8px 16px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesModule;
