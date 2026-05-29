'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await register(name, email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--cream)' }}>
      {/* Left panel */}
      <div style={{
        flex: '0 0 45%', background: 'var(--charcoal)',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', padding: '48px',
      }}>
        <Link href="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--white)' }}>
          <img src="/logo/gem-gold.svg" alt="ClarityAI" className="logo-image"/>
          <span style={{ marginLeft: 6 }}>ClarityAI</span>
        </Link>
        <div>
          <h2 style={{ color: 'var(--white)', marginBottom: 16, lineHeight: 1.1 }}>
            Join teams that<br /><em style={{ color: 'var(--gold)' }}>move faster.</em>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', maxWidth: 320, lineHeight: 1.7 }}>
            Turn every meeting into structured knowledge. Free up hours every week.
          </p>

          <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {['AI summaries in seconds', 'Automatic action item extraction', 'Semantic search across all meetings'].map(feat => (
              <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: 'var(--green)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', color: 'var(--white)', flexShrink: 0,
                }}>✓</div>
                <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem' }}>{feat}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.82rem' }}>
          Where meetings meet <em style={{ color: 'rgba(255,255,255,0.55)' }}>clarity</em>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <p className="section-eyebrow" style={{ marginBottom: 12 }}>Get started</p>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 40 }}>
            Create your account
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Full name', type: 'text', val: name, set: setName, ph: 'Jordan Lee' },
              { label: 'Email address', type: 'email', val: email, set: setEmail, ph: 'you@example.com' },
              { label: 'Password', type: 'password', val: password, set: setPassword, ph: '8+ characters' },
            ].map(({ label, type, val, set, ph }) => (
              <div key={label}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 6 }}>{label}</label>
                <input
                  className="input"
                  type={type}
                  value={val}
                  onChange={e => set(e.target.value)}
                  placeholder={ph}
                  required
                />
              </div>
            ))}

            {error && (
              <div style={{ background: '#FEECEC', color: '#C0392B', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '0.87rem' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: '0.95rem', padding: '14px' }}
              disabled={loading}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 28, fontSize: '0.88rem', color: 'var(--muted)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--charcoal)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
