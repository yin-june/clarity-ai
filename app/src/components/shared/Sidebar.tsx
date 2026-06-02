'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const links = [
  { href: '/meetings', label: 'Meetings', icon: '/image/meeting-gold.svg'  },
  { href: '/upload', label: 'Upload', icon: '/image/upload-gold.svg' },
  { href: '/search', label: 'Search', icon: '/image/search-gold.svg' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const syncSidebarWidth = (isCollapsed: boolean) => {
    document.documentElement.style.setProperty('--sidebar-width', isCollapsed ? '80px' : '250px');
  };

  useEffect(() => {
    const saved = localStorage.getItem('clarity_sidebar_collapsed');
    if (saved !== null) {
      const nextCollapsed = saved === 'true';
      setCollapsed(nextCollapsed);
      syncSidebarWidth(nextCollapsed);
      return;
    }
    syncSidebarWidth(false);
  }, []);

  const handleToggle = () => {
    setCollapsed(current => {
      const next = !current;
      localStorage.setItem('clarity_sidebar_collapsed', String(next));
      syncSidebarWidth(next);
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <button
        type="button"
        className="sidebar-toggle"
        onClick={handleToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        {collapsed ? '›' : '‹'}
      </button>

      <div className="sidebar-logo">
        <img src="/logo/gem-gold.svg" alt="ClarityAI" className="logo-image" />
        <span className="sidebar-logo-text">Clarity<span>AI</span></span>
      </div>

      <ul className="sidebar-nav">
        {links.map(({ href, label, icon }) => (
          <li key={href}>
            <Link href={href} className={pathname.startsWith(href) ? 'active' : ''}>
              <img
                src={icon}
                alt=""
                aria-hidden="true"
                width={20}
                height={20}
                style={{ flexShrink: 0, opacity: pathname.startsWith(href) ? 1 : 0.5 }}
              />
              <span className="sidebar-link-label">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user" style={{ marginBottom: 12 }}>
            <div className="sidebar-user-meta" style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.87rem', fontWeight: 500 }}>
              {user.name}
            </div>
            <div className="sidebar-user-meta" style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginTop: 2 }}>
              {user.email}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Sign out"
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
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <img
            src="/image/logout-gold.svg"
            alt=""
            aria-hidden="true"
            width={16}
            height={16}
            style={{ opacity: 0.55 }}
          />
          <span className="sidebar-signout-label">Sign out</span>
        </button>
      </div>
    </aside>
  );
}