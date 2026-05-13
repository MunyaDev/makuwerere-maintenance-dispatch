'use client';
import { useState } from 'react';
import type { MaintenanceRequest, StaffUser, User } from '@/lib/types';
import { assignRequest, updateRequest } from '@/lib/api';

const categoryIcons: Record<string, string> = {
  plumbing: '🚿', electrical: '⚡', hvac: '❄️', structural: '🏗️', appliance: '🔌', other: '🔧'
};

interface Props {
  req: MaintenanceRequest;
  currentUser: User;
  staffList?: StaffUser[];
  onRefresh: () => void;
}

export default function RequestCard({ req, currentUser, staffList = [], onRefresh }: Props) {
  const [assigning, setAssigning] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const handleAssign = async () => {
    if (!selectedStaff) return;
    setLoading(true);
    try {
      await assignRequest(req.id, parseInt(selectedStaff));
      setAssigning(false);
      setSelectedStaff('');
      onRefresh();
    } catch (err) {
      alert('Assignment failed: ' + JSON.stringify(err));
    } finally { setLoading(false); }
  };

  const handleStatusChange = async (newStatus: string) => {
    setStatusLoading(true);
    try {
      await updateRequest(req.id, { status: newStatus });
      onRefresh();
    } catch (err) {
      alert('Status update failed: ' + JSON.stringify(err));
    } finally { setStatusLoading(false); }
  };

  return (
    <div className="card" style={{ transition: 'border-color 0.2s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.875rem', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1 }}>
          <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{categoryIcons[req.category] || '🔧'}</span>
          <div>
            <h3 style={{ margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text)' }}>{req.title}</h3>
            {req.unit_number && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unit {req.unit_number}</span>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className={`badge priority-${req.priority}`}>{req.priority}</span>
          <span className={`badge status-${req.status}`}>{req.status.replace('_', ' ')}</span>
        </div>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 1rem', lineHeight: 1.5 }}>{req.description}</p>

      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.875rem', flexWrap: 'wrap' }}>
        {currentUser.role !== 'resident' && (
          <span>👤 {req.created_by_detail?.first_name || req.created_by_detail?.username}</span>
        )}
        {req.assigned_to_detail && (
          <span>🛠️ {req.assigned_to_detail.full_name || req.assigned_to_detail.username}</span>
        )}
        <span>🏷️ {req.category}</span>
        <span>📅 {new Date(req.created_at).toLocaleDateString()}</span>
      </div>

      {/* Manager: assign pending requests */}
      {currentUser.role === 'manager' && req.status === 'pending' && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.875rem' }}>
          {!assigning ? (
            <button className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem' }} onClick={() => setAssigning(true)}>
              Assign to Staff
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <select className="input" style={{ flex: 1, minWidth: 160 }} value={selectedStaff} onChange={e => setSelectedStaff(e.target.value)}>
                <option value="">Select staff member...</option>
                {staffList.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
              </select>
              <button className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem' }} onClick={handleAssign} disabled={loading || !selectedStaff}>
                {loading ? 'Assigning...' : 'Confirm'}
              </button>
              <button className="btn btn-ghost" style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem' }} onClick={() => setAssigning(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Staff: update status */}
      {currentUser.role === 'staff' && req.status !== 'completed' && req.status !== 'cancelled' && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.875rem', display: 'flex', gap: '0.5rem' }}>
          {req.status !== 'in_progress' && (
            <button className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem' }} onClick={() => handleStatusChange('in_progress')} disabled={statusLoading}>
              Mark In Progress
            </button>
          )}
          <button className="btn" style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem', background: 'var(--success)', color: 'white' }} onClick={() => handleStatusChange('completed')} disabled={statusLoading}>
            {statusLoading ? '...' : 'Mark Completed'}
          </button>
        </div>
      )}
    </div>
  );
}
