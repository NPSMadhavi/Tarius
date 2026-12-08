import React, { useMemo, useState } from 'react';
import { useConfirmation } from './confirmation-modal';

export interface InquiryRecord {
  id: number;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  message: string;
  status: string;
  created_at: string;
  attachment_name?: string | null;
  attachment_url?: string | null;
  attachment_mime_type?: string | null;
  attachment_size?: number | string | null;
}

interface EnquiryModuleProps {
  inquiries: InquiryRecord[];
  onRefresh: () => void;
}

const PAGE_SIZE = 10;

function getLegacyAttachmentName(message: string): string | null {
  return message.match(/\[Attached file:\s*([^\]]+)\]\s*$/i)?.[1]?.trim() || null;
}

function getInquiryMessage(message: string): string {
  return message.replace(/\s*\[Attached file:\s*[^\]]+\]\s*$/i, '').trimEnd();
}

export const EnquiryModule: React.FC<EnquiryModuleProps> = ({
  inquiries,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewTarget, setViewTarget] = useState<InquiryRecord | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.resolve(onRefresh());
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (inq) =>
        inq.name?.toLowerCase().includes(q) ||
        inq.email?.toLowerCase().includes(q) ||
        inq.company?.toLowerCase().includes(q) ||
        inq.message?.toLowerCase().includes(q)
    );
  }, [inquiries, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const { confirm, confirmationModal } = useConfirmation();

  const handleUpdateInquiryStatus = async (id: number, status: string) => {
    await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    onRefresh();
  };

  const handleDeleteInquiry = async (id: number) => {
  const confirmed = await confirm({
    title: 'Delete Enquiry?',
    message:
      'Are you sure you want to delete this enquiry? This action cannot be undone.',
    confirmText: 'Delete Enquiry',
  });

  if (!confirmed) return;

  await fetch(`/api/inquiries/${id}`, {
    method: 'DELETE',
  });

  if (viewTarget?.id === id) {
    setViewTarget(null);
  }

  onRefresh();
};

  return (
  <div
    className="tarius-enquiry-module"
    style={{ width: '100%', minWidth: 0 }}
  >
    {confirmationModal}
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Enquiries</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name, email, company or message"
              style={{
                width: 260,
                padding: '9px 14px 9px 34px',
                borderRadius: 9999,
                border: '1px solid #e5e7eb',
                background: '#ffffff',
                fontSize: 13,
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9ca3af',
                fontSize: 13,
                pointerEvents: 'none',
              }}
            >
              🔍
            </span>
          </div>

          <span
            style={{
              padding: '8px 14px',
              borderRadius: 9999,
              background: '#111827',
              color: '#ffffff',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {filtered.length} {filtered.length === 1 ? 'Enquiry' : 'Enquiries'}
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              padding: '8px 14px',
              borderRadius: 9999,
              border: '1px solid #dbeafe',
              background: '#eff6ff',
              color: '#1d4ed8',
              fontSize: 12.5,
              fontWeight: 600,
              cursor: refreshing ? 'wait' : 'pointer',
              opacity: refreshing ? 0.7 : 1,
              fontFamily: 'inherit',
            }}
          >
            {refreshing ? '↻ Refreshing...' : '↻ Refresh'}
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: 16,
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
        }}
      >
        <div
  className="tarius-enq-table-scroll"
  style={{ overflowX: 'auto' }}
>
          <table className="tarius-enq-table" style={{ width: '100%', minWidth: 920, borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', color: '#4b5563', textAlign: 'left', whiteSpace: 'nowrap' }}>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Company Name</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Contact</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Date &amp; Time</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Message / Enquiry</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Uploaded Files</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '28px 16px', textAlign: 'center', color: '#6b7280' }}>
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                paged.map((inq) => (
                  <tr key={inq.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827' }}>
                      {inq.name}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151' }}>
                      {inq.company || '—'}
                    </td>
                    <td
  className="tarius-enq-contact"
  style={{ padding: '14px 16px', color: '#374151' }}
>
  <div className="tarius-enq-email">
    {inq.email}
  </div>

  {inq.phone && (
    <div
      className="tarius-enq-phone"
      style={{
        fontSize: 12.5,
        color: '#6b7280',
        marginTop: 2,
      }}
    >
      {inq.phone}
    </div>
  )}
</td>
                    <td style={{ padding: '14px 16px', color: '#374151', whiteSpace: 'nowrap' }}>
                      {inq.created_at ? new Date(inq.created_at).toLocaleString() : '—'}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151', maxWidth: 220 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {getInquiryMessage(inq.message)}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#6b7280' }}>
                      {inq.attachment_url ? (
                        <div
                          style={{
                            width: 220,
                            maxWidth: '100%',
                            padding: '10px 12px',
                            border: '1px solid #dfe5eb',
                            borderRadius: 12,
                            background: '#f8fafc',
                            boxSizing: 'border-box',
                          }}
                        >
                          <span
                            title={inq.attachment_name || 'Uploaded file'}
                            style={{
                              display: 'block',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              color: '#263445',
                              fontSize: 12.5,
                              fontWeight: 500,
                            }}
                          >
                            {inq.attachment_name || 'Uploaded file'}
                          </span>
                          <div style={{ display: 'flex', gap: 8, marginTop: 9 }}>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewAttachment({
                                  url: `${inq.attachment_url}?disposition=inline`,
                                  name: inq.attachment_name || 'Attachment',
                                })
                              }
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 5,
                                padding: '5px 10px',
                                border: '1px solid #d1d5db',
                                borderRadius: 7,
                                background: '#ffffff',
                                color: '#1d4ed8',
                                fontSize: 11.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                              <span>View</span>
                            </button>
                            <a
                              href={inq.attachment_url}
                              download={inq.attachment_name || true}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 5,
                                padding: '5px 10px',
                                border: '1px solid #d1d5db',
                                borderRadius: 7,
                                background: '#ffffff',
                                color: '#1d4ed8',
                                fontSize: 11.5,
                                fontWeight: 600,
                                textDecoration: 'none',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                              <span>Download</span>
                            </a>
                          </div>
                        </div>
                      ) : getLegacyAttachmentName(inq.message) ? (
                        <div
                          style={{
                            width: 220,
                            maxWidth: '100%',
                            padding: '10px 12px',
                            border: '1px solid #e5e7eb',
                            borderRadius: 12,
                            background: '#f9fafb',
                            boxSizing: 'border-box',
                          }}
                        >
                          <div
                            title={getLegacyAttachmentName(inq.message) || ''}
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              color: '#4b5563',
                              fontSize: 12.5,
                              fontWeight: 500,
                            }}
                          >
                            {getLegacyAttachmentName(inq.message)}
                          </div>
                          <small style={{ display: 'block', marginTop: 7, color: '#9ca3af' }}>File not stored</small>
                        </div>
                      ) : (
                        'No uploaded file'
                      )}
                    </td>
                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => setViewTarget(inq)}
                          title="View"
                          aria-label="View"
                          style={{
                            padding: '7px 11px',
                            borderRadius: 8,
                            border: '1px solid #e5e7eb',
                            background: '#ffffff',
                            color: '#1d4ed8',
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
                          onClick={() => handleDeleteInquiry(inq.id)}
                          title="Delete"
                          aria-label="Delete"
                          style={{
                            padding: '7px 11px',
                            borderRadius: 8,
                            border: 'none',
                            background: '#fef2f2',
                            color: '#ef0715',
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
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderTop: '1px solid #e5e7eb',
            fontSize: 12.5,
            color: '#6b7280',
          }}
        >
          <span>
            {filtered.length} {filtered.length === 1 ? 'result' : 'results'} · Page {safePage} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                background: '#ffffff',
                cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                opacity: safePage <= 1 ? 0.5 : 1,
              }}
            >
              ‹
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                background: '#ffffff',
                cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                opacity: safePage >= totalPages ? 0.5 : 1,
              }}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setViewTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 560,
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
              onClick={() => setViewTarget(null)}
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
            <h2 style={{ margin: '0 0 14px', fontSize: 18, fontWeight: 600 }}>Enquiry Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 12, marginBottom: 14, fontSize: 13.5 }}>
              <div>
                <div style={{ fontSize: 11.5, color: '#6b7280' }}>Name</div>
                <div style={{ fontWeight: 600 }}>{viewTarget.name}</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: '#6b7280' }}>Company Name</div>
                <div>{viewTarget.company || '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: '#6b7280' }}>Email</div>
                <div style={{ wordBreak: 'break-word' }}>{viewTarget.email}</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: '#6b7280' }}>Phone</div>
                <div>{viewTarget.phone || '—'}</div>
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, color: '#6b7280', marginBottom: 4 }}>Message / Enquiry</div>
              <div style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-line', background: '#f9fafb', padding: 12, borderRadius: 10 }}>
                {getInquiryMessage(viewTarget.message)}
              </div>
            </div>
            {(viewTarget.attachment_url || getLegacyAttachmentName(viewTarget.message)) && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11.5, color: '#6b7280', marginBottom: 5 }}>Uploaded File</div>
                {viewTarget.attachment_url ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13.5, color: '#374151' }}>
                      {viewTarget.attachment_name || 'Uploaded file'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewAttachment({
                          url: `${viewTarget.attachment_url}?disposition=inline`,
                          name: viewTarget.attachment_name || 'Attachment',
                        })
                      }
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#2563eb',
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      View
                    </button>
                    <a
                      href={viewTarget.attachment_url}
                      download={viewTarget.attachment_name || true}
                      style={{ color: '#2563eb', fontSize: 13, textDecoration: 'none', fontWeight: 500 }}
                    >
                      Download
                    </a>
                  </div>
                ) : (
                  <div style={{ color: '#6b7280', fontSize: 13 }}>
                    {getLegacyAttachmentName(viewTarget.message)} · File not stored with this enquiry
                  </div>
                )}
              </div>
            )}
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 16 }}>
              Status: <strong>{viewTarget.status}</strong> · Submitted:{' '}
              {viewTarget.created_at ? new Date(viewTarget.created_at).toLocaleString() : '—'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              {viewTarget.status === 'new' && (
                <button
                  type="button"
                  onClick={async () => {
                    await handleUpdateInquiryStatus(viewTarget.id, 'reviewed');
                    setViewTarget({ ...viewTarget, status: 'reviewed' });
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#ef0715',
                    color: '#ffffff',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  Mark Reviewed
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {previewAttachment && (
        <div
          onClick={() => setPreviewAttachment(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 820,
              maxHeight: '88vh',
              backgroundColor: '#ffffff',
              borderRadius: 14,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <strong style={{ fontSize: 15, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {previewAttachment.name}
              </strong>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                style={{
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  borderRadius: 8,
                  padding: '4px 10px',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Close
              </button>
            </div>
            {/\.(png|jpe?g|gif|webp)$/i.test(previewAttachment.name) ? (
              <img
                src={previewAttachment.url}
                alt={previewAttachment.name}
                style={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 8 }}
              />
            ) : /\.docx?$/i.test(previewAttachment.name) ? (
              <iframe
                src={previewAttachment.url.replace('disposition=inline', 'preview=html')}
                title={previewAttachment.name}
                style={{ width: '100%', height: '72vh', border: '1px solid #e5e7eb', borderRadius: 8, background: '#ffffff' }}
              />
            ) : (
              <iframe
                src={previewAttachment.url}
                title={previewAttachment.name}
                style={{ width: '100%', height: '72vh', border: '1px solid #e5e7eb', borderRadius: 8, background: '#ffffff' }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EnquiryModule;
