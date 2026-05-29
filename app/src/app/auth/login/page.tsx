'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--cream)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: '0 0 45%',
        background: 'var(--gold)',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '48px',
      }}>
        <div>
          <Link href="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--charcoal)' }}>
            <img src="/logo/gem-charcoal.svg" alt="ClarityAI" className="logo-image"/>
            <span style={{ marginLeft: 6 }}>ClarityAI</span>
          </Link>
        </div>
        <div>
          <h2 style={{ marginBottom: 16, lineHeight: 1.1 }}>
            Every meeting,<br /><em>remembered.</em>
          </h2>
          <p style={{ color: 'var(--charcoal-2)', maxWidth: 320, lineHeight: 1.7 }}>
            AI-powered summaries and action items — so your team can focus on doing, not documenting.
          </p>
        </div>
        <div style={{ color: 'var(--charcoal-2)', fontSize: '0.85rem' }}>
          Where meetings meet <em>clarity</em>
        </div>
      </div>

      {/* Right panel */}
      <div style={{
        flex: 1, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '48px',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <p className="section-eyebrow" style={{ marginBottom: 12 }}>Welcome back</p>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 40 }}>
            Sign in to your account
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--charcoal)' }}>
                Email address
              </label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 6, color: 'var(--charcoal)' }}>
                Password
              </label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div style={{
                background: '#FEECEC', color: '#C0392B',
                borderRadius: 'var(--radius-sm)', padding: '10px 14px',
                fontSize: '0.87rem',
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: '0.95rem', padding: '14px' }}
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 28, fontSize: '0.88rem', color: 'var(--muted)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" style={{ color: 'var(--charcoal)', fontWeight: 600 }}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
