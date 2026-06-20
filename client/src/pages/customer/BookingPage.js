import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { workersAPI, servicesAPI, bookingsAPI, getError } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function BookingPage() {
  const { workerId, serviceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [worker, setWorker] = useState(null);
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    address: user?.address || '',
    notes: '',
    scheduleType: 'asap', // 'asap' | 'later'
    scheduledAt: '',
    paymentMethod: 'cash',
  });

  useEffect(() => {
    Promise.all([
      workersAPI.getProfile(workerId),
      servicesAPI.getOne(serviceId),
    ]).then(([wRes, sRes]) => { setWorker(wRes.data); setService(sRes.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [workerId, serviceId]);

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      const res = await bookingsAPI.create({
        serviceId,
        workerId,
        address: form.address,
        notes: form.notes,
        scheduledAt: form.scheduleType === 'later' && form.scheduledAt ? form.scheduledAt : null,
      });
      navigate(`/bookings/${res.data._id}`);
    } catch (err) { setError(getError(err)); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!worker || !service) return <div className="alert alert-error">Worker or service not found</div>;

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <Link to={`/services/${serviceId}/workers`} style={{ color: 'var(--gray-500)', fontSize: 13, display: 'inline-block', marginBottom: '1rem' }}>← Back to workers</Link>

      <div className="page-header">
        <h1>Confirm Your Booking</h1>
        <p>Review details and confirm to book {worker.user?.name}</p>
      </div>

      {/* Summary card */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ fontSize: '2.5rem' }}>{service.icon}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{service.name}</div>
          <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>with {worker.user?.name} · ⭐ {worker.rating?.toFixed(1)} ({worker.totalReviews} reviews)</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--primary)' }}>₹{service.basePrice}</div>
          <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>estimated, {service.priceUnit.replace('_',' ')}</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label className="form-label">Service Address *</label>
          <textarea className="form-textarea" rows={2} placeholder="Full address with landmark" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} required style={{ resize: 'vertical' }} />
        </div>

        <div className="form-group">
          <label className="form-label">When do you need this?</label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className={`btn ${form.scheduleType === 'asap' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setForm(p => ({ ...p, scheduleType: 'asap' }))} style={{ flex: 1 }}>⚡ ASAP</button>
            <button type="button" className={`btn ${form.scheduleType === 'later' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setForm(p => ({ ...p, scheduleType: 'later' }))} style={{ flex: 1 }}>📅 Schedule</button>
          </div>
        </div>

        {form.scheduleType === 'later' && (
          <div className="form-group">
            <label className="form-label">Date & Time</label>
            <input className="form-input" type="datetime-local" value={form.scheduledAt} onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))} min={new Date().toISOString().slice(0,16)} required />
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Notes for the worker (optional)</label>
          <textarea className="form-textarea" rows={2} placeholder="Any special instructions…" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} style={{ resize: 'vertical' }} />
        </div>

        <div className="form-group">
          <label className="form-label">Payment Method</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[{ k: 'cash', l: '💵 Cash' }, { k: 'upi', l: '📱 UPI' }, { k: 'card', l: '💳 Card' }].map(p => (
              <button key={p.k} type="button" className={`btn btn-sm ${form.paymentMethod === p.k ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setForm(prev => ({ ...prev, paymentMethod: p.k }))}>{p.l}</button>
            ))}
          </div>
          <div className="form-hint">Pay after the job is completed</div>
        </div>

        <div className="divider" />

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting || !form.address}>
          {submitting ? <><span className="spinner spinner-sm"></span> Booking…</> : `Confirm Booking — ₹${service.basePrice}`}
        </button>
      </form>
    </div>
  );
}
