'use client';
import { useState, useRef } from 'react';
import Link from 'next/link';
import { searchApi } from '@/lib/api';
import StatusBadge from '@/components/shared/StatusBadge';
import type { SearchResult } from '@/types';

const SUGGESTIONS = [
  'Who was assigned the API integration task?',
  'What decisions were made about the release date?',
  'Find meetings about frontend deployment',
  'Sprint planning discussions',
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const doSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await searchApi.query(q.trim(), 8);
      setResults(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(query);
  };

  return (
    <>
      {/* ── Header ── */}
      <div style={{ marginBottom: 40 }}>
        <p className="section-eyebrow" style={{ marginBottom: 6 }}>Semantic search</p>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 8 }}>
          Search your meetings
        </h2>
        <p className="text-muted text-sm">Ask anything in plain English — AI finds the most relevant meetings.</p>
      </div>

      {/* ── Search bar ── */}
      <form onSubmit={handleSubmit}>
        <div style={{
          display: 'flex', gap: 12,
          background: 'var(--white)',
          border: '2px solid var(--border)',
          borderRadius: 100,
          padding: '6px 8px 6px 20px',
          transition: 'border-color 0.18s',
          boxShadow: '0 2px 20px rgba(28,28,26,0.06)',
        }}
          onFocus={() => {}} // styling hook
        >
          <span style={{ fontSize: '1.1rem', color: 'var(--muted)', lineHeight: '44px' }}>◎</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Find meetings discussing payment APIs…"
            style={{
              flex: 1, border: 'none', outline: 'none',
              fontSize: '0.97rem', background: 'transparent',
              color: 'var(--charcoal)', fontFamily: 'var(--font-sans)',
            }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ borderRadius: 100, padding: '10px 24px', fontSize: '0.88rem' }}
            disabled={loading || !query.trim()}
          >
            {loading ? '…' : 'Search'}
          </button>
        </div>
      </form>

      {/* ── Suggestions ── */}
      {!searched && (
        <div style={{ marginTop: 28 }}>
          <p className="text-xs" style={{ color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
            Try searching for
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => { setQuery(s); doSearch(s); }}
                style={{
                  background: 'var(--white)',
                  border: '1px solid var(--border)',
                  borderRadius: 100,
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  color: 'var(--charcoal-2)',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s, background 0.15s',
                }}
                onMouseOver={e => (e.currentTarget.style.borderColor = 'var(--gold)')}
                onMouseOut={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Error ── */}
      {error && (
        <div style={{ background: '#FEECEC', color: '#C0392B', borderRadius: 'var(--radius-md)', padding: '14px 20px', marginTop: 24, fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      {/* ── Results ── */}
      {searched && !loading && (
        <div style={{ marginTop: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
              {results.length > 0 ? `${results.length} result${results.length !== 1 ? 's' : ''}` : 'No results'}
              {query && <em style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 400 }}> for &ldquo;{query}&rdquo;</em>}
            </h4>
          </div>

          {results.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
              <p style={{ fontSize: '2.5rem', marginBottom: 16 }}>◎</p>
              <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: 8 }}>No matches found</h4>
              <p className="text-sm text-muted">
                Try rephrasing, or make sure your meetings have been fully processed.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {results.map(({ meeting, score }) => (
                <Link key={meeting.id} href={`/meetings/${meeting.id}`} className="search-result">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 3 }}>{meeting.title}</div>
                    <div className="text-xs text-muted">
                      {new Date(meeting.created_at).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <StatusBadge status={meeting.status} />
                    <div style={{ textAlign: 'right' }}>
                      <div className="text-xs text-muted" style={{ marginBottom: 4 }}>
                        {Math.round(score * 100)}% match
                      </div>
                      <div className="score-bar">
                        <div className="score-fill" style={{ width: `${Math.round(score * 100)}%` }} />
                      </div>
                    </div>
                  </div>

                  <span style={{ color: 'var(--muted)', fontSize: '1.2rem' }}>›</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
