import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';

export default function AdminWorkersPage() {
  const [tab, setTab] = useState('pending');
  const [pending, setPending] = useState([]);
  const [allWorkers, setAllWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([adminAPI.getPendingWorkers(), adminAPI.getWorkers()])
      .then(([pRes, aRes]) => { setPending(pRes.data); setAllWorkers(aRes.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const handleApprove = async (id, approved) => {
    setActing(id);
    try { await adminAPI.approveWorker(id, approved); fetchAll(); }
    finally { setActing(null); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Workers</h1>
        <p>Approve new workers and manage existing ones</p>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>
          ⏳ Pending Approval {pending.length > 0 && <span style={{ background: 'var(--danger)', color: 'white', borderRadius: 99, fontSize: 10, padding: '1px 6px', marginLeft: 4 }}>{pending.length}</span>}
        </button>
        <button className={`tab-btn ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>👥 All Workers</button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : tab === 'pending' ? (
        pending.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="empty-icon">✓</div><p>No pending approvals</p></div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pending.map(w => (
              <div key={w._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="avatar" style={{ width: 48, height: 48, fontSize: 18 }}>{w.user?.name?.[0]}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{w.user?.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>{w.user?.email} · {w.user?.phone}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>Applied {new Date(w.user?.createdAt).toLocaleDateString()}</div>
                      {w.bio && <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 8 }}>{w.bio}</p>}
                      {w.services?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                          {w.services.map(s => <span key={s._id} className="skill-tag">{s.icon} {s.name}</span>)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-success btn-sm" onClick={() => handleApprove(w._id, true)} disabled={acting === w._id}>✓ Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleApprove(w._id, false)} disabled={acting === w._id}>✕ Reject</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Worker</th><th>Contact</th><th>Services</th><th>Rating</th><th>Jobs</th><th>Earnings</th><th>Online</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {allWorkers.map(w => (
                <tr key={w._id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="avatar" style={{ width: 32, height: 32, fontSize: 13 }}>{w.user?.name?.[0]}</div><span style={{ fontWeight: 600 }}>{w.user?.name}</span></div></td>
                  <td style={{ fontSize: 13, color: 'var(--gray-600)' }}>{w.user?.phone}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 160 }}>
                      {w.services?.slice(0,2).map(s => <span key={s._id} className="skill-tag">{s.name}</span>)}
                      {w.services?.length > 2 && <span className="skill-tag">+{w.services.length - 2}</span>}
                    </div>
                  </td>
                  <td>⭐ {w.rating?.toFixed(1) || '—'}</td>
                  <td>{w.completedJobs}</td>
                  <td style={{ fontWeight: 600, color: 'var(--success)' }}>₹{w.totalEarnings}</td>
                  <td><span className={w.isOnline ? 'online-dot' : 'offline-dot'}></span></td>
                  <td><span className={`badge ${w.isApproved ? 'badge-approved' : 'badge-pending-approval'}`}>{w.isApproved ? 'Approved' : 'Pending'}</span></td>
                  <td>
                    <button className={`btn btn-sm ${w.isApproved ? 'btn-danger' : 'btn-success'}`} onClick={() => handleApprove(w._id, !w.isApproved)}>
                      {w.isApproved ? 'Suspend' : 'Approve'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
