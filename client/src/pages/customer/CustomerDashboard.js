import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI, servicesAPI, getError } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const STATUS_ORDER = ['pending','accepted','on_the_way','in_progress','completed','cancelled'];

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status.replace('_',' ')}</span>;
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      bookingsAPI.getMy(),
      servicesAPI.getAll(),
    ]).then(([bRes, sRes]) => {
      setBookings(bRes.data);
      setServices(sRes.data);
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  const active = bookings.filter(b => !['completed','cancelled'].includes(b.status));
  const recent = bookings.filter(b => ['completed','cancelled'].includes(b.status)).slice(0, 5);
  const popularServices = services.slice(0, 8);

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  return (
    <div>
      {/* Welcome banner */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #4F46E5 100%)', borderRadius: 16, padding: '1.75rem 2rem', color: 'white', marginBottom: '1.75rem' }}>
        <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 4 }}>Good day 👋</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>Hi, {user.name.split(' ')[0]}!</h1>
        <p style={{ opacity: 0.85, marginBottom: '1.25rem' }}>What do you need help with today?</p>
        <Link to="/services" className="btn" style={{ background: 'white', color: 'var(--primary)', fontWeight: 700 }}>Book a Service →</Link>
      </div>

      {/* Active bookings */}
      {active.length > 0 && (
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Active Bookings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {active.map(b => (
              <Link key={b._id} to={`/bookings/${b._id}`} style={{ textDecoration: 'none' }}>
                <div className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ fontSize: '2rem' }}>{b.service?.icon || '🔧'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{b.service?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{b.address}</div>
                    {b.worker && <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>Worker: {b.worker.name}</div>}
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick book popular services */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Popular Services</h3>
          <Link to="/services" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>See all →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem' }}>
          {popularServices.map(s => (
            <Link key={s._id} to={`/services/${s._id}/workers`} style={{ textDecoration: 'none' }}>
              <div className="service-card">
                <div className="icon">{s.icon}</div>
                <div className="name">{s.name}</div>
                <div className="price">from ₹{s.basePrice}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent history */}
      {recent.length > 0 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Recent Bookings</h3>
            <Link to="/my-bookings" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>View all →</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Service</th><th>Worker</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {recent.map(b => (
                  <tr key={b._id} style={{ cursor: 'pointer' }} onClick={() => window.location.href = `/bookings/${b._id}`}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span>{b.service?.icon}</span><span style={{ fontWeight: 500 }}>{b.service?.name}</span></div></td>
                    <td>{b.worker?.name || '—'}</td>
                    <td style={{ fontSize: 13, color: 'var(--gray-500)' }}>{new Date(b.createdAt).toLocaleDateString()}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {bookings.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No bookings yet</h3>
            <p>Book your first service and get things done!</p>
            <Link to="/services" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Services</Link>
          </div>
        </div>
      )}
    </div>
  );
}
