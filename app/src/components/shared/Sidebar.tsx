'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: '⬡' },
  { href: '/meetings', label: 'Meetings', icon: '◈' },
  { href: '/upload', label: 'Upload', icon: '⊕' },
  { href: '/search', label: 'Search', icon: '◎' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span>✦</span> Clarity<span>AI</span>
      </div>

      <ul className="sidebar-nav">
        {links.map(({ href, label, icon }) => (
          <li key={href}>
            <Link href={href} className={pathname.startsWith(href) ? 'active' : ''}>
              <span style={{ fontSize: '1.1rem', width: 20, textAlign: 'center' }}>{icon}</span>
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="sidebar-footer">
        {user && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.87rem', fontWeight: 500 }}>
              {user.name}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: 2 }}>
              {user.email}
            </div>
          </div>
        )}
        <button
          onClick={logout}
          style={{
            background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: 'rgba(255,255,255,0.55)',
            borderRadius: 8,
            padding: '8px 16px',
            fontSize: '0.82rem',
            cursor: 'pointer',
            width: '100%',
            transition: 'background 0.15s',
          }}
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}