import React, { useMemo, useState } from 'react';
import { useConfirmation } from './confirmation-modal';

export interface SubscriberRecord {
  id: number;
  email: string;
  status?: string;
  created_at: string;
}

interface SubscribeModuleProps {
  subscribers: SubscriberRecord[];
  onRefresh: () => void;
}

const PAGE_SIZE = 10;

export const SubscribeModule: React.FC<SubscribeModuleProps> = ({
  subscribers,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (sub) =>
        sub.email?.toLowerCase().includes(q) ||
        (sub.status || 'subscribed').toLowerCase().includes(q)
    );
  }, [subscribers, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const { confirm, confirmationModal } = useConfirmation();

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.resolve(onRefresh());
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  const handleDeleteSubscriber = async (id: number) => {
  const confirmed = await confirm({
    title: 'Remove Subscriber?',
    message:
      'Are you sure you want to remove this subscriber from the mailing list?',
    confirmText: 'Remove Subscriber',
  });

  if (!confirmed) return;

  await fetch(`/api/subscribers/${id}`, {
    method: 'DELETE',
  });

  onRefresh();
};

  return (
  <div style={{ width: '100%' }}>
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
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Subscribers</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search email or status"
              style={{
                width: 240,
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
            {filtered.length} {filtered.length === 1 ? 'Subscriber' : 'Subscribers'}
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
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb', color: '#4b5563', textAlign: 'left' }}>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Email</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Date &amp; Time</th>
                <th style={{ padding: '14px 16px', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '28px 16px', textAlign: 'center', color: '#6b7280' }}>
                    No subscribers found.
                  </td>
                </tr>
              ) : (
                paged.map((sub) => (
                  <tr key={sub.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#111827', wordBreak: 'break-word' }}>
                      {sub.email}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: 9999,
                          fontSize: 12,
                          fontWeight: 600,
                          background: sub.status === 'unsubscribed' ? '#fef2f2' : '#dcfce7',
                          color: sub.status === 'unsubscribed' ? '#ef0715' : '#166534',
                        }}
                      >
                        {sub.status === 'unsubscribed' ? 'Unsubscribed' : 'Subscribed'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#374151', whiteSpace: 'nowrap' }}>
                      {sub.created_at ? new Date(sub.created_at).toLocaleString() : '—'}
                    </td>
                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubscriber(sub.id)}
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
    </div>
  );
};

export default SubscribeModule;
