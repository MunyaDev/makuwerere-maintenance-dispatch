'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getMe, createRequest } from '@/lib/api';
import type { User } from '@/lib/types';
import Navbar from '@/components/Navbar';

export default function NewRequestPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', category: 'other',
    priority: 'medium', unit_number: ''
  });

  useEffect(() => {
    getMe().then(me => {
      if (me.role !== 'resident') router.replace('/dashboard');
      else setUser(me);
    }).catch(() => router.replace('/login'));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await createRequest(form);
      router.push('/dashboard');
    } catch (err: unknown) {
      const e = err as Record<string, string>;
      setError(e?.error || JSON.stringify(err));
    } finally { setLoading(false); }
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar user={user} />
      <main style={{ maxWidth: 600, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <button className="btn btn-ghost" style={{ padding: '0.375rem 0.75rem', fontSize: '0.875rem' }} onClick={() => router.back()}>
            ← Back
          </button>
          <h1 style={{ margin: 0, fontSize: '1.375rem', fontWeight: 700 }}>New Maintenance Request</h1>
        </div>

        <div className="card">
          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '1rem', color: '#ef4444', fontSize: '0.875rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.375rem' }}>Title *</label>
              <input className="input" type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Brief description of the issue" required />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.375rem' }}>Description *</label>
              <textarea className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Provide more details..." required rows={4} style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.375rem' }}>Category</label>
                <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option value="plumbing">🚿 Plumbing</option>
                  <option value="electrical">⚡ Electrical</option>
                  <option value="hvac">❄️ HVAC</option>
                  <option value="structural">🏗️ Structural</option>
                  <option value="appliance">🔌 Appliance</option>
                  <option value="other">🔧 Other</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.375rem' }}>Priority</label>
                <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.375rem' }}>Unit Number</label>
              <input className="input" type="text" value={form.unit_number} onChange={e => setForm({ ...form, unit_number: e.target.value })} placeholder="e.g. 101, 3B" />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1, justifyContent: 'center', padding: '0.75rem' }}>
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => router.back()}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
