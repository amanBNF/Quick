import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { workersAPI, servicesAPI, reviewsAPI } from '../../utils/api';

function Stars({ rating }) {
  return (
    <span className="rating-display">
      <span className="star-icon">⭐</span>
      {rating?.toFixed(1) || '—'}
    </span>
  );
}

export default function WorkerListPage() {
  const { id: serviceId } = useParams();
  const [service, setService] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [workerReviews, setWorkerReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      servicesAPI.getOne(serviceId),
      workersAPI.getNearby({ serviceId }),
    ]).then(([sRes, wRes]) => {
      setService(sRes.data);
      setWorkers(wRes.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [serviceId]);

  const openWorker = async (worker) => {
    setSelected(worker);
    setReviewsLoading(true);
    try {
      const r = await reviewsAPI.getForWorker(worker.user._id);
      setWorkerReviews(r.data);
    } catch (e) { console.error(e); }
    finally { setReviewsLoading(false); }
  };

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <Link to="/services" style={{ color: 'var(--gray-500)', fontSize: 13 }}>← Services</Link>
        </div>
        <div style={{ display: 'flex', align: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '2rem' }}>{service?.icon}</span>
          <div>
            <h1>{service?.name}</h1>
            <p>{service?.description}</p>
          </div>
        </div>
        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '1rem', fontSize: 14 }}>
          <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 12px', borderRadius: 99, fontWeight: 600 }}>
            ₹{service?.basePrice} {service?.priceUnit === 'per_hour' ? '/ hour' : service?.priceUnit === 'per_day' ? '/ day' : ''}
          </span>
          <span style={{ color: 'var(--gray-500)' }}>{workers.length} workers available</span>
        </div>
      </div>

      {workers.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">😔</div>
            <h3>No workers available right now</h3>
            <p>Try again later or choose a different service</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '1rem' }}>
          {workers.map(w => (
            <div key={w._id} className="worker-card" onClick={() => openWorker(w)}>
              <div className="wc-top">
                <div style={{ position: 'relative' }}>
                  <div className="avatar" style={{ width: 52, height: 52, fontSize: 20 }}>
                    {w.user?.name?.[0]}
                  </div>
                  <span style={{ position: 'absolute', bottom: 0, right: 0 }} className={w.isOnline ? 'online-dot' : 'offline-dot'}></span>
                </div>
                <div style={{ flex: 1 }}>
                  <div className="wc-name">{w.user?.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                    <Stars rating={w.rating} />
                    <span className="rating-count">({w.totalReviews} reviews)</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 3 }}>
                    {w.completedJobs} jobs · {w.experience || 'Experienced'}
                  </div>
                </div>
              </div>
              {w.bio && <div style={{ fontSize: 13, color: 'var(--gray-600)', marginBottom: '0.75rem', lineHeight: 1.5 }}>{w.bio}</div>}
              <div className="wc-skills">
                {w.skills?.slice(0, 3).map(s => <span key={s} className="skill-tag">{s}</span>)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{w.hourlyRate || service?.basePrice}/job</span>
                <Link
                  to={`/book/${w._id}/${serviceId}`}
                  className="btn btn-primary btn-sm"
                  onClick={e => e.stopPropagation()}
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Worker detail modal */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <div className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>
                    {selected.user?.name?.[0]}
                  </div>
                  <span style={{ position: 'absolute', bottom: 0, right: 0 }} className={selected.isOnline ? 'online-dot' : 'offline-dot'}></span>
                </div>
                <div>
                  <h3>{selected.user?.name}</h3>
                  <div style={{ display: 'flex', align: 'center', gap: 8, marginTop: 2 }}>
                    <Stars rating={selected.rating} />
                    <span className="rating-count">({selected.totalReviews} reviews)</span>
                  </div>
                </div>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="grid-3" style={{ marginBottom: '1rem' }}>
                <div style={{ textAlign: 'center', background: 'var(--gray-50)', padding: '0.75rem', borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--primary)' }}>{selected.completedJobs}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>Jobs Done</div>
                </div>
                <div style={{ textAlign: 'center', background: 'var(--gray-50)', padding: '0.75rem', borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--secondary)' }}>{selected.rating?.toFixed(1)}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>Rating</div>
                </div>
                <div style={{ textAlign: 'center', background: 'var(--gray-50)', padding: '0.75rem', borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--success)' }}>{selected.experience || '—'}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>Experience</div>
                </div>
              </div>
              {selected.bio && <p style={{ fontSize: 14, color: 'var(--gray-600)', lineHeight: 1.6, marginBottom: '1rem' }}>{selected.bio}</p>}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selected.skills?.map(s => <span key={s} className="skill-tag">{s}</span>)}
                </div>
              </div>
              {/* Reviews */}
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Recent Reviews</div>
              {reviewsLoading ? <div className="loading-center" style={{ padding: '1rem' }}><div className="spinner spinner-sm"></div></div>
                : workerReviews.length === 0
                  ? <div style={{ fontSize: 13, color: 'var(--gray-400)' }}>No reviews yet</div>
                  : workerReviews.slice(0, 3).map(r => (
                    <div key={r._id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--gray-100)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{r.customer?.name}</span>
                        <Stars rating={r.rating} />
                      </div>
                      {r.comment && <p style={{ fontSize: 13, color: 'var(--gray-600)' }}>{r.comment}</p>}
                    </div>
                  ))
              }
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Close</button>
              <Link to={`/book/${selected._id}/${serviceId}`} className="btn btn-primary">Book {selected.user?.name?.split(' ')[0]}</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
