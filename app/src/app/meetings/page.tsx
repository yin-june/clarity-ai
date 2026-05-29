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

  useEffect(() => {
    meetingsApi.list()
      .then(setMeetings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const visible = filter === 'all' ? meetings : meetings.filter(m => m.status === filter);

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
          <p style={{ fontSize: '2.5rem', marginBottom: 16 }}>◈</p>
          <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: 8 }}>No meetings found</h4>
          <p className="text-sm text-muted" style={{ marginBottom: 24 }}>
            {filter === 'all' ? 'Upload your first meeting to get started.' : `No ${filter} meetings yet.`}
          </p>
          {filter === 'all' && <Link href="/upload" className="btn btn-primary btn-sm">Upload meeting</Link>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map(m => (
            <Link key={m.id} href={`/meetings/${m.id}`} className="meeting-row">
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
          ))}
        </div>
      )}
    </>
  );
}
