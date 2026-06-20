import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingsAPI, reviewsAPI, getError } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const STEPS = [
  { key: 'pending', label: 'Requested', icon: '📝' },
  { key: 'accepted', label: 'Accepted', icon: '✓' },
  { key: 'on_the_way', label: 'On the way', icon: '🚗' },
  { key: 'in_progress', label: 'In Progress', icon: '🔧' },
  { key: 'completed', label: 'Completed', icon: '🎉' },
];

function StatusTimeline({ status }) {
  if (status === 'cancelled') {
    return <div className="alert alert-error" style={{ margin: '1.5rem 0' }}>This booking was cancelled</div>;
  }
  const currentIdx = STEPS.findIndex(s => s.key === status);
  return (
    <div className="status-steps">
      {STEPS.map((s, i) => (
        <React.Fragment key={s.key}>
          <div className="status-step">
            <div className={`status-dot ${i < currentIdx ? 'done' : i === currentIdx ? 'active' : ''}`}>
              {i <= currentIdx ? s.icon : i + 1}
            </div>
            <div className="status-label">{s.label}</div>
          </div>
          {i < STEPS.length - 1 && <div className={`status-line ${i < currentIdx ? 'done' : ''}`}></div>}
        </React.Fragment>
      ))}
    </div>
  );
}

function Stars({ value, onChange, readOnly }) {
  return (
    <div className="stars" style={{ fontSize: 24 }}>
      {[1,2,3,4,5].map(n => (
        <span
          key={n}
          className={`star ${n <= value ? 'filled' : 'empty'}`}
          style={{ cursor: readOnly ? 'default' : 'pointer' }}
          onClick={() => !readOnly && onChange?.(n)}
        >★</span>
      ))}
    </div>
  );
}

export default function BookingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSaving, setReviewSaving] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');

  const fetchBooking = () => {
    bookingsAPI.getOne(id).then(r => setBooking(r.data)).catch(e => setError(getError(e))).finally(() => setLoading(false));
  };

  useEffect(() => { fetchBooking(); }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this booking?')) return;
    setActionLoading(true);
    try { await bookingsAPI.cancel(id, { reason: 'Customer cancelled' }); fetchBooking(); }
    catch (e) { setError(getError(e)); }
    finally { setActionLoading(false); }
  };

  const handleWorkerStatusUpdate = async (status) => {
    setActionLoading(true);
    try {
      if (status === 'completed') { setShowCompleteModal(true); setActionLoading(false); return; }
      await bookingsAPI.updateStatus(id, { status });
      fetchBooking();
    } catch (e) { setError(getError(e)); }
    finally { setActionLoading(false); }
  };

  const confirmComplete = async () => {
    setActionLoading(true);
    try {
      await bookingsAPI.updateStatus(id, { status: 'completed', price: parseFloat(finalPrice) || booking.service.basePrice });
      setShowCompleteModal(false);
      fetchBooking();
    } catch (e) { setError(getError(e)); }
    finally { setActionLoading(false); }
  };

  const handleReviewSubmit = async () => {
    setReviewSaving(true);
    try {
      await reviewsAPI.submit({ bookingId: id, rating: reviewForm.rating, comment: reviewForm.comment });
      setShowReview(false);
      fetchBooking();
    } catch (e) { setError(getError(e)); }
    finally { setReviewSaving(false); }
  };

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!booking) return <div className="alert alert-error">{error || 'Booking not found'}</div>;

  const isCustomer = user.role === 'customer';
  const isWorker = user.role === 'worker';
  const isAdmin = user.role === 'admin';

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <Link to={isWorker ? '/worker/bookings' : isAdmin ? '/admin/bookings' : '/my-bookings'} style={{ color: 'var(--gray-500)', fontSize: 13, display: 'inline-block', marginBottom: '1rem' }}>← Back</Link>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Header card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ fontSize: '2.5rem' }}>{booking.service?.icon}</div>
            <div>
              <h2 style={{ fontSize: '1.4rem' }}>{booking.service?.name}</h2>
              <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>Booking ID: {booking._id.slice(-8).toUpperCase()}</div>
            </div>
          </div>
          <span className={`badge badge-${booking.status}`} style={{ fontSize: 13, padding: '6px 14px' }}>{booking.status.replace('_',' ')}</span>
        </div>

        <StatusTimeline status={booking.status} />

        <div className="divider" />

        <div className="grid-2">
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', marginBottom: 4 }}>Address</div>
            <div style={{ fontSize: 14 }}>{booking.address}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', marginBottom: 4 }}>Scheduled</div>
            <div style={{ fontSize: 14 }}>{booking.scheduledAt ? new Date(booking.scheduledAt).toLocaleString() : 'ASAP'}</div>
          </div>
        </div>

        {booking.notes && (
          <>
            <div className="divider" />
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', marginBottom: 4 }}>Notes</div>
            <div style={{ fontSize: 14, color: 'var(--gray-700)' }}>{booking.notes}</div>
          </>
        )}

        <div className="divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>{booking.price > 0 ? 'Final Price' : 'Estimated Price'}</span>
          <span style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--primary)' }}>₹{booking.price || booking.service?.basePrice}</span>
        </div>
      </div>

      {/* Customer info (visible to worker/admin) */}
      {(isWorker || isAdmin) && booking.customer && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.75rem' }}>Customer</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="avatar">{booking.customer.name?.[0]}</div>
            <div>
              <div style={{ fontWeight: 600 }}>{booking.customer.name}</div>
              <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>{booking.customer.phone}</div>
            </div>
            {booking.customer.phone && (
              <a href={`tel:${booking.customer.phone}`} className="btn btn-success btn-sm" style={{ marginLeft: 'auto' }}>📞 Call</a>
            )}
          </div>
        </div>
      )}

      {/* Worker info (visible to customer/admin) */}
      {(isCustomer || isAdmin) && booking.worker && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.75rem' }}>Assigned Worker</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="avatar">{booking.worker.name?.[0]}</div>
            <div>
              <div style={{ fontWeight: 600 }}>{booking.worker.name}</div>
              <div style={{ fontSize: 13, color: 'var(--gray-500)' }}>{booking.worker.phone}</div>
            </div>
            {booking.worker.phone && (
              <a href={`tel:${booking.worker.phone}`} className="btn btn-success btn-sm" style={{ marginLeft: 'auto' }}>📞 Call</a>
            )}
          </div>
        </div>
      )}

      {!booking.worker && booking.status === 'pending' && isCustomer && (
        <div className="alert alert-info">Looking for a nearby worker… you'll be notified once someone accepts.</div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {/* Customer actions */}
        {isCustomer && !['completed','cancelled'].includes(booking.status) && (
          <button className="btn btn-danger" onClick={handleCancel} disabled={actionLoading}>Cancel Booking</button>
        )}
        {isCustomer && booking.status === 'completed' && !booking.isReviewed && (
          <button className="btn btn-primary" onClick={() => setShowReview(true)}>⭐ Rate this Service</button>
        )}
        {isCustomer && booking.isReviewed && (
          <div className="alert alert-success" style={{ width: '100%' }}>✓ Thanks for your review!</div>
        )}

        {/* Worker actions */}
        {isWorker && booking.status === 'accepted' && (
          <button className="btn btn-primary" onClick={() => handleWorkerStatusUpdate('on_the_way')} disabled={actionLoading}>🚗 Mark On the Way</button>
        )}
        {isWorker && booking.status === 'on_the_way' && (
          <button className="btn btn-primary" onClick={() => handleWorkerStatusUpdate('in_progress')} disabled={actionLoading}>🔧 Start Job</button>
        )}
        {isWorker && booking.status === 'in_progress' && (
          <button className="btn btn-success" onClick={() => handleWorkerStatusUpdate('completed')} disabled={actionLoading}>✓ Mark Completed</button>
        )}
      </div>

      {/* Complete job modal (worker sets final price) */}
      {showCompleteModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowCompleteModal(false)}>
          <div className="modal">
            <div className="modal-header"><h3>Complete Job</h3><button className="btn btn-ghost btn-icon" onClick={() => setShowCompleteModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Final Price (₹)</label>
                <input className="form-input" type="number" placeholder={booking.service.basePrice} value={finalPrice} onChange={e => setFinalPrice(e.target.value)} />
                <div className="form-hint">Estimated: ₹{booking.service.basePrice}</div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCompleteModal(false)}>Cancel</button>
              <button className="btn btn-success" onClick={confirmComplete} disabled={actionLoading}>
                {actionLoading ? <span className="spinner spinner-sm"></span> : '✓ Confirm Completion'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review modal */}
      {showReview && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowReview(false)}>
          <div className="modal">
            <div className="modal-header"><h3>Rate Your Experience</h3><button className="btn btn-ghost btn-icon" onClick={() => setShowReview(false)}>✕</button></div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <Stars value={reviewForm.rating} onChange={n => setReviewForm(p => ({ ...p, rating: n }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Comment (optional)</label>
                <textarea className="form-textarea" rows={3} placeholder="How was your experience?" value={reviewForm.comment} onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowReview(false)}>Skip</button>
              <button className="btn btn-primary" onClick={handleReviewSubmit} disabled={reviewSaving}>
                {reviewSaving ? <span className="spinner spinner-sm"></span> : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
