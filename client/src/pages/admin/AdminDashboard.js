import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [pendingWorkers, setPendingWorkers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getStats(),
      adminAPI.getRevenue(),
      adminAPI.getPendingWorkers(),
    ]).then(([sRes, rRes, pRes]) => {
      setStats(sRes.data);
      setRevenue(rRes.data.map(d => ({ name: `${MONTHS[d._id.month - 1]} ${d._id.year}`, revenue: d.total, jobs: d.count })));
      setPendingWorkers(pRes.data);
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Platform overview and key metrics</p>
      </div>

      {pendingWorkers.length > 0 && (
        <div className="alert alert-warning" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>⏳ {pendingWorkers.length} worker(s) awaiting approval</span>
          <Link to="/admin/workers" className="btn btn-secondary btn-sm">Review →</Link>
        </div>
      )}

      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card"><div className="stat-label">Total Customers</div><div className="stat-value">{stats.totalUsers}</div></div>
        <div className="stat-card"><div className="stat-label">Total Workers</div><div className="stat-value">{stats.totalWorkers}</div><div className="stat-sub">{stats.pendingWorkers} pending</div></div>
        <div className="stat-card"><div className="stat-label">Total Bookings</div><div className="stat-value">{stats.totalBookings}</div><div className="stat-sub">{stats.activeBookings} active</div></div>
        <div className="stat-card"><div className="stat-label">Total Revenue</div><div className="stat-value" style={{ color: 'var(--success)' }}>₹{stats.revenue}</div></div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card"><div className="stat-label">Services Listed</div><div className="stat-value">{stats.totalServices}</div></div>
        <div className="stat-card"><div className="stat-label">Total Reviews</div><div className="stat-value">{stats.totalReviews}</div></div>
      </div>

      {revenue.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem' }}>Revenue by Month</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenue} margin={{ top: 4, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--gray-500)' }} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--gray-500)' }} />
              <Tooltip formatter={v => `₹${v}`} contentStyle={{ borderRadius: 8, border: '1px solid var(--gray-200)', fontSize: 13 }} />
              <Bar dataKey="revenue" fill="#7C3AED" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
