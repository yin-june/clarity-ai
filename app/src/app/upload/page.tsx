'use client';
import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { meetingsApi } from '@/lib/api';

const ACCEPTED = ['text/plain', 'application/pdf', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/webm'];
const LABELS: Record<string, string> = {
  'text/plain': 'TXT',
  'application/pdf': 'PDF',
  'audio/mpeg': 'MP3',
  'audio/wav': 'WAV',
  'audio/mp4': 'M4A',
  'audio/webm': 'WEBM',
};

export default function UploadPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (f: File) => {
    if (!ACCEPTED.includes(f.type)) {
      setError(`Unsupported file type. Accepted: ${Object.values(LABELS).join(', ')}`);
      return;
    }
    setError('');
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''));
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    setError('');
    try {
      const meeting = await meetingsApi.upload(title.trim(), file);
      router.push(`/meetings/${meeting.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploading(false);
    }
  };

  return (
    <>
      <div style={{ marginBottom: 40 }}>
        <p className="section-eyebrow" style={{ marginBottom: 6 }}>New meeting</p>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem' }}>Upload transcript</h2>
        <p className="text-muted text-sm" style={{ marginTop: 8 }}>
          We&apos;ll generate a summary, extract action items and decisions, and make it searchable.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Title */}
          <div>
            <label style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: 8 }}>
              Meeting title <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              className="input"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Sprint planning — Week 22"
              required
            />
          </div>

          {/* Drop zone */}
          <div>
            <label style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: 8 }}>
              File <span style={{ color: 'red' }}>*</span>
            </label>
            <div
              className={`upload-zone${dragOver ? ' drag-over' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileRef.current?.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept={ACCEPTED.join(',')}
                style={{ display: 'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
              />

              {file ? (
                <>
                  <div style={{
                    width: 60, height: 60, borderRadius: 'var(--radius-md)',
                    background: 'var(--gold-light)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.8rem', fontWeight: 700, color: 'var(--gold-dark)',
                  }}>
                    {LABELS[file.type] ?? 'FILE'}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{file.name}</p>
                    <p className="text-xs text-muted">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setFile(null); }}
                    className="btn btn-outline btn-sm"
                  >
                    Remove
                  </button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '2.5rem', color: 'var(--gold)' }}>⊕</div>
                  <div>
                    <p style={{ fontWeight: 600, color: 'var(--charcoal)', marginBottom: 4 }}>
                      Drop file here or click to browse
                    </p>
                    <p className="text-xs text-muted">TXT, PDF, MP3, WAV, M4A — max 25 MB</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {error && (
            <div style={{ background: '#FEECEC', color: '#C0392B', borderRadius: 'var(--radius-sm)', padding: '10px 16px', fontSize: '0.87rem' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!file || !title.trim() || uploading}
            style={{ alignSelf: 'flex-start', fontSize: '0.95rem', padding: '13px 32px' }}
          >
            {uploading ? 'Uploading…' : 'Upload & analyse →'}
          </button>
        </form>

        {/* Sidebar info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ background: 'var(--gold)', border: 'none' }}>
            <h4 style={{ fontFamily: 'var(--font-serif)', marginBottom: 12 }}>What happens next?</h4>
            {[
              'Your file is stored securely',
              'AI reads and understands the content',
              'Summary + action items extracted',
              'Embedding generated for search',
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start' }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: 'var(--charcoal)', color: 'var(--white)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 700, flexShrink: 0, marginTop: 2,
                }}>
                  {i + 1}
                </div>
                <p className="text-sm" style={{ color: 'var(--charcoal-2)', lineHeight: 1.55 }}>{step}</p>
              </div>
            ))}
          </div>

          <div className="card">
            <p className="text-xs" style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', marginBottom: 10 }}>
              Accepted formats
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {Object.values(LABELS).map(l => (
                <span key={l} className="badge badge-pending">{l}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
