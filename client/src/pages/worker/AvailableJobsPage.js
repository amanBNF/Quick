import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingsAPI, workersAPI, getError } from '../../utils/api';

export default function AvailableJobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accepting, setAccepting] = useState(null);
  const [isOnline, setIsOnline] = useState(true);

  const fetchJobs = () => {
    setLoading(true);
    Promise.all([bookingsAPI.getAvailable(), workersAPI.getMyProfile()])
      .then(([jRes, pRes]) => { setJobs(jRes.data); setIsOnline(pRes.data.isOnline); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleAccept = async (id) => {
    setAccepting(id); setError('');
    try {
      const res = await bookingsAPI.accept(id);
      navigate(`/bookings/${res.data._id}`);
    } catch (e) { setError(getError(e)); fetchJobs(); }
    finally { setAccepting(null); }
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>Available Jobs</h1>
            <p>Accept jobs near you — first come, first served</p>
          </div>
          <button className="btn btn-secondary" onClick={fetchJobs}>🔄 Refresh</button>
        </div>
      </div>

      {!isOnline && (
        <div className="alert alert-warning">You're currently offline. Go online from your dashboard to receive new requests.</div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : jobs.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No jobs available right now</h3>
            <p>New requests will appear here automatically</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: '1rem' }}>
          {jobs.map(job => (
            <div key={job._id} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ fontSize: '2rem' }}>{job.service?.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{job.service?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{job.service?.category}</div>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>₹{job.service?.basePrice}</span>
              </div>

              <div style={{ fontSize: 13, color: 'var(--gray-600)', marginBottom: '0.5rem', display: 'flex', gap: 6 }}>
                <span>📍</span><span>{job.address}</span>
              </div>

              {job.scheduledAt ? (
                <div style={{ fontSize: 13, color: 'var(--gray-600)', marginBottom: '0.5rem', display: 'flex', gap: 6 }}>
                  <span>📅</span><span>{new Date(job.scheduledAt).toLocaleString()}</span>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--success)', marginBottom: '0.5rem', display: 'flex', gap: 6, fontWeight: 600 }}>
                  <span>⚡</span><span>ASAP</span>
                </div>
              )}

              {job.notes && (
                <div style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: '0.75rem', fontStyle: 'italic' }}>"{job.notes}"</div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div className="avatar" style={{ width: 28, height: 28, fontSize: 12 }}>{job.customer?.name?.[0]}</div>
                <span style={{ fontSize: 13, color: 'var(--gray-600)' }}>{job.customer?.name}</span>
              </div>

              <button className="btn btn-success btn-block" onClick={() => handleAccept(job._id)} disabled={accepting === job._id}>
                {accepting === job._id ? <><span className="spinner spinner-sm"></span> Accepting…</> : '✓ Accept Job'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
