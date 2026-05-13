'use client';
import { useRouter } from 'next/navigation';
import { logout } from '@/lib/api';
import type { User } from '@/lib/types';

export default function Navbar({ user }: { user: User }) {
  const router = useRouter();

  const handleLogout = async () => {
    try { await logout(); } catch {}
    router.push('/login');
  };

  const roleName = { manager: 'Property Manager', staff: 'Maintenance Staff', resident: 'Resident' }[user.role];

  return (
    <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 1.5rem', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span style={{ fontSize: '1.5rem' }}>🔧</span>
        <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>Maintenance Dispatch</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user.first_name || user.username}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{roleName}</div>
        </div>
        <span className={`badge role-${user.role}`}>{user.role}</span>
        <button className="btn btn-ghost" style={{ padding: '0.375rem 0.875rem', fontSize: '0.8125rem' }} onClick={handleLogout}>
          Sign Out
        </button>
      </div>
    </nav>
  );
}
