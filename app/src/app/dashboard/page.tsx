'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { meetingsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import StatusBadge from '@/components/shared/StatusBadge';
import type { Meeting } from '@/types';

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="stat-card" style={{ borderTop: accent ? '3px solid var(--gold)' : undefined }}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    meetingsApi.list()
      .then(setMeetings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const done = meetings.filter(m => m.status === 'done').length;
  const processing = meetings.filter(m => m.status === 'processing' || m.status === 'pending').length;
  const recent = meetings.slice(0, 5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      {/* ── Header ── */}
      <div style={{ marginBottom: 40 }}>
        <p className="text-sm text-muted" style={{ marginBottom: 4 }}>{greeting}</p>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem' }}>
          {user?.name ?? 'Welcome back'} <em style={{ color: 'var(--gold-dark)' }}>✦</em>
        </h2>
      </div>

      {/* ── Stats ── */}
      <div className="grid-4" style={{ marginBottom: 40 }}>
        <StatCard label="Total meetings" value={String(meetings.length)} accent />
        <StatCard label="Processed" value={String(done)} sub="with AI summary" />
        <StatCard label="In progress" value={String(processing)} sub="being analysed" />
        <StatCard label="Open tasks"  value="—" sub="across all meetings" />
      </div>

      {/* ── Body grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>

        {/* Recent meetings */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem' }}>Recent meetings</h4>
            <Link href="/meetings" className="btn btn-outline btn-sm">View all</Link>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading…</div>
          ) : meetings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
              <p style={{ fontSize: '2rem', marginBottom: 16 }}>◈</p>
              <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: 8 }}>No meetings yet</h4>
              <p className="text-sm text-muted" style={{ marginBottom: 24 }}>
                Upload your first transcript to get started.
              </p>
              <Link href="/upload" className="btn btn-primary btn-sm">Upload meeting</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recent.map(m => (
                <Link key={m.id} href={`/meetings/${m.id}`} className="meeting-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.title}
                    </div>
                    <div className="text-xs text-muted">
                      {new Date(m.created_at).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <StatusBadge status={m.status} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Quick upload card */}
        <section>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: 20 }}>Quick upload</h4>
          <div className="card" style={{ background: 'var(--charcoal)', border: 'none', padding: '2rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: 16, color: 'var(--gold)' }}>⊕</div>
            <h4 style={{ fontFamily: 'var(--font-serif)', color: 'var(--white)', marginBottom: 10 }}>
              New meeting
            </h4>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 24, lineHeight: 1.65 }}>
              Drop in a transcript, PDF, or audio. AI does the rest.
            </p>
            <Link href="/upload" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
              Upload transcript
            </Link>
          </div>

          {/* Mini legend */}
          <div className="card" style={{ marginTop: 16, padding: '1.25rem' }}>
            <div className="text-xs" style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: 12 }}>
              Status guide
            </div>
            {(['pending', 'processing', 'done', 'failed'] as const).map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <StatusBadge status={s} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
