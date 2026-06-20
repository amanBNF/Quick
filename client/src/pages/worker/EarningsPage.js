import React, { useState, useEffect } from 'react';
import { workersAPI } from '../../utils/api';

export default function EarningsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workersAPI.getEarnings().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!data) return <div className="alert alert-error">Failed to load earnings</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Earnings</h1>
        <p>Track your income and completed jobs</p>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card"><div className="stat-label">Total Earnings</div><div className="stat-value" style={{ color: 'var(--success)' }}>₹{data.totalEarnings}</div></div>
        <div className="stat-card"><div className="stat-label">This Month</div><div className="stat-value" style={{ color: 'var(--primary)' }}>₹{data.thisMonthEarnings}</div><div className="stat-sub">{data.thisMonthJobs} jobs</div></div>
        <div className="stat-card"><div className="stat-label">Total Jobs</div><div className="stat-value">{data.completedJobs}</div></div>
        <div className="stat-card"><div className="stat-label">Rating</div><div className="stat-value">⭐ {data.rating?.toFixed(1) || '—'}</div><div className="stat-sub">{data.totalReviews} reviews</div></div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Recent Completed Jobs</h3>
      {data.recentBookings.length === 0 ? (
        <div className="card"><div className="empty-state"><p>No completed jobs yet</p></div></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Service</th><th>Date</th><th>Amount</th></tr></thead>
            <tbody>
              {data.recentBookings.map(b => (
                <tr key={b._id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span>{b.service?.icon}</span><span style={{ fontWeight: 500 }}>{b.service?.name}</span></div></td>
                  <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{new Date(b.completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td style={{ fontWeight: 700, color: 'var(--success)' }}>₹{b.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
