'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getMe, getRequests, getStaffList, fetchCsrfToken } from '@/lib/api';
import type { User, MaintenanceRequest, StaffUser } from '@/lib/types';
import Navbar from '@/components/Navbar';
import RequestCard from '@/components/RequestCard';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const loadData = useCallback(async (currentUser: User) => {
    try {
      const reqs = await getRequests();
      setRequests(reqs);
      if (currentUser.role === 'manager') {
        const staff = await getStaffList();
        setStaffList(staff);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        await fetchCsrfToken();
        const me = await getMe();
        setUser(me);
        await loadData(me);
      } catch {
        router.replace('/login');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router, loadData]);

  const filtered = requests.filter(r => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (filterPriority !== 'all' && r.priority !== filterPriority) return false;
    return true;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    in_progress: requests.filter(r => r.status === 'in_progress').length,
    completed: requests.filter(r => r.status === 'completed').length,
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ color: 'var(--text-muted)' }}>Loading...</div>
    </div>
  );

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar user={user} />

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>
              {user.role === 'manager' && 'All Maintenance Requests'}
              {user.role === 'staff' && 'My Assigned Tasks'}
              {user.role === 'resident' && 'My Requests'}
            </h1>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {user.role === 'manager' && 'Manage and assign all maintenance requests'}
              {user.role === 'staff' && 'View and update your assigned maintenance tasks'}
              {user.role === 'resident' && 'Track the status of your submitted requests'}
            </p>
          </div>
          {user.role === 'resident' && (
            <button className="btn btn-primary" onClick={() => router.push('/requests/new')}>
              + New Request
            </button>
          )}
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'Total', value: stats.total, color: 'var(--accent)' },
            { label: 'Pending', value: stats.pending, color: '#f59e0b' },
            { label: 'In Progress', value: stats.in_progress, color: '#60a5fa' },
            { label: 'Completed', value: stats.completed, color: 'var(--success)' },
          ].map(stat => (
            <div key={stat.label} className="card" style={{ textAlign: 'center', padding: '1.25rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <select className="input" style={{ width: 'auto', minWidth: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select className="input" style={{ width: 'auto', minWidth: 140 }} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', alignSelf: 'center' }}>
            {filtered.length} request{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Request list */}
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
            <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No requests found</div>
            {user.role === 'resident' && (
              <div style={{ fontSize: '0.875rem' }}>
                <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => router.push('/requests/new')}>
                  Submit your first request
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filtered.map(req => (
              <RequestCard
                key={req.id}
                req={req}
                currentUser={user}
                staffList={staffList}
                onRefresh={() => loadData(user)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
