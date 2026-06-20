import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workersAPI, bookingsAPI, getError } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [activeJobs, setActiveJobs] = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = () => {
    Promise.all([
      workersAPI.getMyProfile(),
      bookingsAPI.getMy(),
      bookingsAPI.getAvailable(),
    ]).then(([pRes, bRes, aRes]) => {
      setProfile(pRes.data);
      setActiveJobs(bRes.data.filter(b => !['completed','cancelled'].includes(b.status)));
      setAvailableJobs(aRes.data);
    }).catch(console.error)
    .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const toggleOnline = async () => {
    setToggling(true); setError('');
    try {
      navigator.geolocation?.getCurrentPosition(
        async (pos) => {
          await workersAPI.setStatus({ isOnline: !profile.isOnline, lat: pos.coords.latitude, lng: pos.coords.longitude });
          fetchAll();
          setToggling(false);
        },
        async () => {
          await workersAPI.setStatus({ isOnline: !profile.isOnline });
          fetchAll();
          setToggling(false);
        }
      );
    } catch (e) { setError(getError(e)); setToggling(false); }
  };

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  if (!profile.isApproved) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
        <h2 style={{ marginBottom: '0.5rem' }}>Approval Pending</h2>
        <p style={{ color: 'var(--gray-500)' }}>Your worker account is awaiting admin approval. You'll be able to accept jobs once approved.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Online toggle banner */}
      <div className="card" style={{
        marginBottom: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: profile.isOnline ? 'linear-gradient(135deg, #059669 0%, #10B981 100%)' : 'var(--gray-100)',
        color: profile.isOnline ? 'white' : 'var(--gray-700)', flexWrap: 'wrap', gap: '1rem',
      }}>
        <div>
          <div style={{ fontSize: 13, opacity: profile.isOnline ? 0.9 : 0.7, marginBottom: 4 }}>Hi, {user.name.split(' ')[0]}</div>
          <div style={{ fontWeight: 800, fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={profile.isOnline ? 'online-dot' : 'offline-dot'}></span>
            {profile.isOnline ? "You're Online" : "You're Offline"}
          </div>
        </div>
        <button onClick={toggleOnline} disabled={toggling} className="btn btn-lg" style={{ background: profile.isOnline ? 'white' : 'var(--primary)', color: profile.isOnline ? 'var(--success)' : 'white', fontWeight: 700 }}>
          {toggling ? <span className="spinner spinner-sm"></span> : profile.isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card"><div className="stat-label">Rating</div><div className="stat-value" style={{ color: 'var(--secondary)' }}>⭐ {profile.rating?.toFixed(1) || '—'}</div><div className="stat-sub">{profile.totalReviews} reviews</div></div>
        <div className="stat-card"><div className="stat-label">Completed Jobs</div><div className="stat-value">{profile.completedJobs}</div></div>
        <div className="stat-card"><div className="stat-label">Total Earnings</div><div className="stat-value" style={{ color: 'var(--success)' }}>₹{profile.totalEarnings}</div></div>
        <div className="stat-card"><div className="stat-label">Active Jobs</div><div className="stat-value" style={{ color: 'var(--primary)' }}>{activeJobs.length}</div></div>
      </div>

      {/* Active jobs */}
      {activeJobs.length > 0 && (
        <div style={{ marginBottom: '1.75rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Your Active Jobs</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {activeJobs.map(b => (
              <Link key={b._id} to={`/bookings/${b._id}`} style={{ textDecoration: 'none' }}>
                <div className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ fontSize: '2rem' }}>{b.service?.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{b.service?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{b.customer?.name} · {b.address}</div>
                  </div>
                  <span className={`badge badge-${b.status}`}>{b.status.replace('_',' ')}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Available jobs preview */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>New Job Requests</h3>
          <Link to="/worker/jobs" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>See all →</Link>
        </div>
        {!profile.isOnline ? (
          <div className="alert alert-warning">Go online to start receiving job requests</div>
        ) : availableJobs.length === 0 ? (
          <div className="card"><div className="empty-state" style={{ padding: '2rem' }}><p>No new requests right now. We'll notify you!</p></div></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {availableJobs.slice(0, 3).map(b => (
              <div key={b._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ fontSize: '2rem' }}>{b.service?.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{b.service?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{b.address}</div>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{b.service?.basePrice}</span>
                <Link to="/worker/jobs" className="btn btn-primary btn-sm">View</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
