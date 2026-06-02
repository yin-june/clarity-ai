'use client';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>

      {/* ── Nav ── */}
      <nav className="nav">
        <div className="nav-logo">
          <img src="/logo/gem-gold.svg" alt="ClarityAI" className="logo-image"/>
          <span style={{ marginLeft: 2 }}>ClarityAI</span>
        </div>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#how">How it works</a></li>
        </ul>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link href="/login" className="btn btn-outline btn-sm">Sign in</Link>
          <Link href="/register" className="btn btn-primary btn-sm">Get started</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{
        background: 'var(--gold)',
        padding: '80px 8% 72px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 48,
        overflow: 'hidden',
      }}>
        <div style={{ maxWidth: 560 }}>
          <p className="section-eyebrow" style={{ color: 'var(--charcoal-2)' }}>
            AI Meeting Intelligence
          </p>
          <h1 style={{ marginBottom: 20, lineHeight: 1.05 }}>
            Where notes meet<br />
            <em>clarity.</em>
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--charcoal-2)', marginBottom: 36, maxWidth: 440, lineHeight: 1.7 }}>
            Upload your meeting transcript and instantly get AI-generated summaries,
            action items, decisions — and semantic search across your entire meeting history.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link href="/register" className="btn btn-outline" style={{ fontWeight: 700, borderColor: 'var(--charcoal)', borderWidth: 2 }}>
              Get started!
            </Link>
            <Link href="/login" className="btn" style={{ background: 'var(--charcoal)', color: 'var(--white)' }}>
              Sign in →
            </Link>
          </div>
        </div>

        {/* Decorative */}
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <img src="/image/notes-notepad-svgrepo-com.svg" alt="Meeting Notes" className="hero-image" />
        </div>
      </section>

      {/* ── Feature strip ── */}
      <section id="features" style={{ padding: '80px 8%' }}>
        <p className="section-eyebrow" style={{ textAlign: 'center' }}>What you get</p>
        <h2 style={{ textAlign: 'center', marginBottom: 56 }}>
          Human insight. <em>AI precision.</em>
        </h2>

        <div className="grid-3">
          {[
            { icon: '/image/gear-charcoal.svg', title: 'Auto Summaries', desc: 'Every meeting distilled into a crisp, readable paragraph — in seconds.' },
            { icon: '/image/action-item-charcoal.svg', title: 'Action Items', desc: 'Assignee, task, and deadline extracted automatically so nothing slips.' },
            { icon: '/image/search-charcoal.svg', title: 'Semantic Search', desc: 'Ask "who owns the API design?" — get the exact meeting, semantically.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="card" style={{ padding: '2rem' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: 'var(--gold)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '1.5rem', marginBottom: 20,
                color: 'var(--charcoal)',
              }}>
                <img src={icon} alt="" aria-hidden="true" width={28} height={28} />
              </div>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', marginBottom: 8 }}>{title}</h4>
              <p className="text-sm text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Gold band – how it works ── */}
      <section id="how" className="band-gold" style={{ padding: '72px 8%' }}>
        <p className="section-eyebrow" style={{ textAlign: 'center', color: 'var(--charcoal-2)' }}>3 simple steps</p>
        <h2 style={{ textAlign: 'center', marginBottom: 56 }}>How it works</h2>

        <div style={{ display: 'flex', gap: 0, alignItems: 'flex-start', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { n: '01', title: 'Upload', desc: 'Drop in a transcript, PDF, or audio recording.' },
            { n: '02', title: 'AI processes', desc: 'Gemini summarises, extracts tasks and decisions, embeds for search.' },
            { n: '03', title: 'Act on it', desc: 'Review your meetings, tick off tasks, search past meetings instantly.' },
          ].map(({ n, title, desc }, i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
              <div style={{ textAlign: 'center', padding: '0 36px', maxWidth: 220 }}>
                <div style={{
                  fontFamily: 'var(--font-serif)', fontSize: '3rem',
                  color: 'rgba(28,28,26,0.2)', lineHeight: 1, marginBottom: 12,
                }}>{n}</div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: 8 }}>{title}</h4>
                <p className="text-sm" style={{ color: 'var(--charcoal-2)' }}>{desc}</p>
              </div>
              {i < 2 && (
                <div style={{ paddingTop: 24, color: 'rgba(28,28,26,0.3)', fontSize: '1.5rem' }}>→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '80px 8%', textAlign: 'center' }}>
        <h2 style={{ marginBottom: 16 }}>
          Ready to reclaim your time?
        </h2>
        <p style={{ color: 'var(--muted)', marginBottom: 36, maxWidth: 400, margin: '0 auto 36px' }}>
          No credit card required. Start turning messy meetings into clear action.
        </p>
        <Link href="/register" className="btn btn-primary" style={{ fontSize: '1rem', padding: '14px 40px' }}>
          Get started now!
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        background: 'var(--charcoal)', color: 'rgba(255,255,255,0.5)',
        padding: '32px 8%', display: 'flex',
        justifyContent: 'space-between', alignItems: 'center',
        fontSize: '0.85rem',
      }}>
        <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--white)', fontSize: '1.1rem' }}>
          <img src="/logo/gem-white.svg" alt="ClarityAI" className="logo-footer"/>
          <span style={{ marginLeft: 8 }}>ClarityAI</span>
        </span>
        <span>Where talent meets <em style={{ color: 'rgba(255,255,255,0.75)' }}>clarity</em></span>
      </footer>
    </div>
  );
}
