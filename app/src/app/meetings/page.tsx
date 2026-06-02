'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { meetingsApi } from '@/lib/api';
import StatusBadge from '@/components/shared/StatusBadge';
import type { Meeting, MeetingStatus } from '@/types';

const FILTERS: { label: string; value: MeetingStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Done', value: 'done' },
  { label: 'Processing', value: 'processing' },
  { label: 'Pending', value: 'pending' },
  { label: 'Failed', value: 'failed' },
];

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [filter, setFilter] = useState<MeetingStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    meetingsApi.list()
      .then(setMeetings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const visible = filter === 'all' ? meetings : meetings.filter(m => m.status === filter);

  const handleDelete = async (id: string, title: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = async (id: string) => {
    try {
      setDeleting(id);
      await meetingsApi.delete(id);
      setMeetings(meetings.filter(m => m.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete meeting:', error);
      alert('Failed to delete meeting');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <p className="section-eyebrow" style={{ marginBottom: 6 }}>Your library</p>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem' }}>All meetings</h2>
        </div>
        <Link href="/upload" className="btn btn-primary">
          + Upload meeting
        </Link>
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            style={{
              padding: '6px 18px',
              borderRadius: 100,
              border: '1.5px solid',
              borderColor: filter === f.value ? 'var(--charcoal)' : 'var(--border)',
              background: filter === f.value ? 'var(--charcoal)' : 'transparent',
              color: filter === f.value ? 'var(--white)' : 'var(--muted)',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--muted)' }}>
          Loading meetings…
        </div>
      ) : visible.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <img src="/image/meeting-charcoal.svg" alt="" width={60} height={60} aria-hidden="true" style={{padding: 10}}/>
          <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: 8 }}>No meetings found</h4>
          <p className="text-sm text-muted" style={{ marginBottom: 24 }}>
            {filter === 'all' ? 'Upload your first meeting to get started.' : `No ${filter} meetings yet.`}
          </p>
          {filter === 'all' && <Link href="/upload" className="btn btn-primary btn-sm">Upload meeting</Link>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map(m => (
            <div key={m.id} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderRadius: 'var(--radius)',
              border: '1px solid var(--border)',
              padding: 16,
              background: 'var(--white)',
              transition: 'all 0.15s',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--charcoal)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <Link href={`/meetings/${m.id}`} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
                {/* Icon */}
                <div style={{
                  width: 44, height: 44, borderRadius: 'var(--radius-sm)',
                  background: 'var(--gold-light)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.1rem', flexShrink: 0,
                }}>
                  ◈
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.title}
                  </div>
                  <div className="text-xs text-muted" style={{ marginTop: 2 }}>
                    {new Date(m.created_at).toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>

                <StatusBadge status={m.status} />

                <span style={{ color: 'var(--muted)', fontSize: '1.2rem', flexShrink: 0 }}>›</span>
              </Link>

              {/* Delete button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete(m.id, m.title);
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--muted)',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fee';
                  e.currentTarget.style.borderColor = '#f77';
                  e.currentTarget.style.color = '#d33';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.color = 'var(--muted)';
                }}
              >
                {deleting === m.id ? '…' : '✕'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={() => setDeleteConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--white)',
              borderRadius: 'var(--radius)',
              padding: 32,
              maxWidth: 400,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            }}
          >
            <h3 style={{ fontFamily: 'var(--font-serif)', marginBottom: 12 }}>Delete meeting?</h3>
            <p className="text-sm text-muted" style={{ marginBottom: 24 }}>
              This will permanently delete the meeting and all associated data. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setDeleteConfirm(null)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => confirmDelete(deleteConfirm)}
                disabled={deleting === deleteConfirm}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  background: '#d33',
                  color: 'white',
                  cursor: deleting === deleteConfirm ? 'not-allowed' : 'pointer',
                  fontWeight: 500,
                  opacity: deleting === deleteConfirm ? 0.7 : 1,
                }}
              >
                {deleting === deleteConfirm ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
