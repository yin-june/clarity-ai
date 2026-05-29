'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { meetingsApi } from '@/lib/api';
import StatusBadge from '@/components/shared/StatusBadge';
import type { Meeting, ActionItem, ActionItemStatus } from '@/types';

function Tab({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 20px',
        borderBottom: active ? '2px solid var(--charcoal)' : '2px solid transparent',
        background: 'none',
        border: 'none',
        borderBottom: active ? '2px solid var(--charcoal)' : '2px solid transparent',
        fontWeight: active ? 600 : 400,
        color: active ? 'var(--charcoal)' : 'var(--muted)',
        cursor: 'pointer',
        fontSize: '0.9rem',
        transition: 'color 0.15s',
      }}
    >
      {label}
    </button>
  );
}

const STATUS_OPTIONS: ActionItemStatus[] = ['open', 'in_progress', 'done'];
const STATUS_LABEL: Record<ActionItemStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  done: 'Done',
};

export default function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'summary' | 'actions' | 'decisions'>('summary');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    meetingsApi.get(id)
      .then(setMeeting)
      .catch(() => router.push('/meetings'))
      .finally(() => setLoading(false));
  }, [id]);

  // Poll while processing
  useEffect(() => {
    if (!meeting || (meeting.status !== 'pending' && meeting.status !== 'processing')) return;
    const t = setTimeout(async () => {
      const updated = await meetingsApi.get(id!).catch(() => null);
      if (updated) setMeeting(updated);
    }, 4000);
    return () => clearTimeout(t);
  }, [meeting]);

  const updateStatus = async (item: ActionItem, status: ActionItemStatus) => {
    if (!meeting) return;
    setUpdating(item.id);
    try {
      await meetingsApi.updateActionItem(meeting.id, item.id, status);
      setMeeting(m => m ? {
        ...m,
        action_items: m.action_items?.map(a => a.id === item.id ? { ...a, status } : a),
      } : null);
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'var(--muted)' }}>
        Loading meeting…
      </div>
    );
  }

  if (!meeting) return null;

  const keyPoints: string[] = meeting.summary?.key_points ?? [];

  return (
    <>
      {/* ── Header ── */}
      <div style={{ marginBottom: 32 }}>
        <button
          onClick={() => router.push('/meetings')}
          style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.88rem', marginBottom: 16, padding: 0 }}
        >
          ← All meetings
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', marginBottom: 8 }}>{meeting.title}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <StatusBadge status={meeting.status} />
              <span className="text-xs text-muted">
                {new Date(meeting.created_at).toLocaleDateString('en-MY', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                })}
              </span>
            </div>
          </div>
          {meeting.uploaded_file_url && (
            <a href={meeting.uploaded_file_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              View file ↗
            </a>
          )}
        </div>
      </div>

      {/* ── Processing state ── */}
      {(meeting.status === 'pending' || meeting.status === 'processing') && (
        <div style={{
          background: 'var(--gold-light)', border: '1px solid var(--gold)',
          borderRadius: 'var(--radius-md)', padding: '20px 24px',
          display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32,
        }}>
          <div style={{ fontSize: '1.5rem' }}>⟳</div>
          <div>
            <p style={{ fontWeight: 600, marginBottom: 2 }}>AI is analysing your meeting…</p>
            <p className="text-sm text-muted">This usually takes 15–60 seconds. The page will update automatically.</p>
          </div>
        </div>
      )}

      {meeting.status === 'failed' && (
        <div style={{
          background: '#FEECEC', border: '1px solid #F5A8A8',
          borderRadius: 'var(--radius-md)', padding: '20px 24px', marginBottom: 32,
        }}>
          <p style={{ fontWeight: 600, color: '#C0392B' }}>Processing failed.</p>
          <p className="text-sm" style={{ color: '#C0392B', marginTop: 4, opacity: 0.8 }}>
            The AI could not process this meeting. Please check the file and try again.
          </p>
        </div>
      )}

      {/* ── Tabs ── */}
      {meeting.status === 'done' && (
        <>
          <div style={{ borderBottom: '1px solid var(--border)', marginBottom: 32, display: 'flex' }}>
            <Tab label="Summary" active={tab === 'summary'} onClick={() => setTab('summary')} />
            <Tab
              label={`Action items (${meeting.action_items?.length ?? 0})`}
              active={tab === 'actions'}
              onClick={() => setTab('actions')}
            />
            <Tab
              label={`Decisions (${meeting.decisions?.length ?? 0})`}
              active={tab === 'decisions'}
              onClick={() => setTab('decisions')}
            />
          </div>

          {/* Summary tab */}
          {tab === 'summary' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32 }}>
              <div>
                <div className="card" style={{ marginBottom: 24 }}>
                  <p className="section-eyebrow" style={{ marginBottom: 12 }}>AI Summary</p>
                  <p style={{ lineHeight: 1.8, color: 'var(--charcoal)' }}>
                    {meeting.summary?.summary_text ?? 'No summary available.'}
                  </p>
                </div>

                {keyPoints.length > 0 && (
                  <div className="card">
                    <p className="section-eyebrow" style={{ marginBottom: 16 }}>Key points</p>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {keyPoints.map((pt, i) => (
                        <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                          <span style={{ color: 'var(--gold-dark)', marginTop: 3, flexShrink: 0 }}>✦</span>
                          <span style={{ fontSize: '0.93rem', lineHeight: 1.6 }}>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Quick stats sidebar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Action items', value: meeting.action_items?.length ?? 0 },
                  { label: 'Decisions', value: meeting.decisions?.length ?? 0 },
                  { label: 'Key points', value: keyPoints.length },
                ].map(({ label, value }) => (
                  <div key={label} className="stat-card" style={{ padding: '1.2rem' }}>
                    <div className="stat-label">{label}</div>
                    <div className="stat-value" style={{ fontSize: '2rem' }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action items tab */}
          {tab === 'actions' && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {!meeting.action_items?.length ? (
                <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--muted)' }}>
                  No action items were extracted.
                </div>
              ) : (
                <table className="action-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Assignee</th>
                      <th>Deadline</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {meeting.action_items.map(item => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 500, maxWidth: 320 }}>{item.task}</td>
                        <td>
                          {item.assignee ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{
                                width: 28, height: 28, borderRadius: '50%',
                                background: 'var(--gold-light)', color: 'var(--gold-dark)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.7rem', fontWeight: 700,
                              }}>
                                {item.assignee.slice(0, 2).toUpperCase()}
                              </div>
                              <span>{item.assignee}</span>
                            </div>
                          ) : <span className="text-muted">—</span>}
                        </td>
                        <td className="text-muted text-sm">{item.deadline ?? '—'}</td>
                        <td>
                          <select
                            value={item.status}
                            disabled={updating === item.id}
                            onChange={e => updateStatus(item, e.target.value as ActionItemStatus)}
                            style={{
                              border: '1.5px solid var(--border)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '5px 10px',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              background: 'var(--white)',
                              cursor: 'pointer',
                              color: item.status === 'done' ? 'var(--green-dark)' : 'var(--charcoal)',
                            }}
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Decisions tab */}
          {tab === 'decisions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {!meeting.decisions?.length ? (
                <div className="card" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--muted)' }}>
                  No decisions were extracted.
                </div>
              ) : meeting.decisions.map((d, i) => (
                <div key={d.id} style={{
                  display: 'flex', gap: 16, alignItems: 'flex-start',
                  background: 'var(--white)', border: '1px solid var(--border)',
                  borderLeft: '4px solid var(--gold)',
                  borderRadius: 'var(--radius-md)', padding: '16px 20px',
                }}>
                  <div style={{
                    fontFamily: 'var(--font-serif)', fontSize: '1.2rem',
                    color: 'var(--gold-dark)', flexShrink: 0, marginTop: 2,
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <p style={{ lineHeight: 1.7 }}>{d.decision_text}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
