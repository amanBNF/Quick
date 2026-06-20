import React, { useState, useEffect } from 'react';
import { workersAPI, servicesAPI, getError } from '../../utils/api';

export default function WorkerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({ bio: '', skills: [], services: [], experience: '', hourlyRate: 0, availability: {} });

  useEffect(() => {
    Promise.all([workersAPI.getMyProfile(), servicesAPI.getAll()])
      .then(([pRes, sRes]) => {
        setProfile(pRes.data);
        setServices(sRes.data);
        setForm({
          bio: pRes.data.bio || '',
          skills: pRes.data.skills || [],
          services: pRes.data.services?.map(s => s._id) || [],
          experience: pRes.data.experience || '',
          hourlyRate: pRes.data.hourlyRate || 0,
          availability: pRes.data.availability || {},
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleService = (s) => {
    setForm(p => {
      const has = p.services.includes(s._id);
      return {
        ...p,
        services: has ? p.services.filter(id => id !== s._id) : [...p.services, s._id],
        skills: has ? p.skills.filter(name => name !== s.name) : [...new Set([...p.skills, s.name])],
      };
    });
  };

  const toggleDay = (day) => {
    setForm(p => ({ ...p, availability: { ...p.availability, [day]: !p.availability[day] } }));
  };

  const handleSave = async () => {
    setError(''); setSuccess(''); setSaving(true);
    try {
      const res = await workersAPI.updateProfile(form);
      setProfile(res.data);
      setSuccess('Profile updated successfully!');
    } catch (e) { setError(getError(e)); }
    finally { setSaving(false); }
  };

  const grouped = services.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  const DAYS = [['mon','Mon'],['tue','Tue'],['wed','Wed'],['thu','Thu'],['fri','Fri'],['sat','Sat'],['sun','Sun']];

  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your services, skills, and availability</p>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!profile.isApproved && (
        <div className="alert alert-warning">Your account is pending admin approval. You can still set up your profile in the meantime.</div>
      )}

      {/* Stats overview */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card"><div className="stat-label">Rating</div><div className="stat-value">⭐ {profile.rating?.toFixed(1) || '—'}</div></div>
        <div className="stat-card"><div className="stat-label">Jobs Done</div><div className="stat-value">{profile.completedJobs}</div></div>
        <div className="stat-card"><div className="stat-label">Status</div><div className="stat-value" style={{ fontSize: '1.1rem' }}>
          <span className={`badge ${profile.isApproved ? 'badge-approved' : 'badge-pending-approval'}`}>{profile.isApproved ? 'Approved' : 'Pending'}</span>
        </div></div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>About You</h3>
        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea className="form-textarea" rows={3} placeholder="Tell customers about your experience and expertise..." value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} style={{ resize: 'vertical' }} />
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Experience</label>
            <input className="form-input" placeholder="e.g. 3-5 years" value={form.experience} onChange={e => setForm(p => ({ ...p, experience: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Hourly Rate (₹)</label>
            <input className="form-input" type="number" value={form.hourlyRate} onChange={e => setForm(p => ({ ...p, hourlyRate: parseFloat(e.target.value) || 0 }))} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.5rem' }}>Services You Offer</h3>
        <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: '1rem' }}>Select the services you're skilled in</p>
        {Object.entries(grouped).map(([cat, catServices]) => (
          <div key={cat} style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', marginBottom: 8 }}>{cat}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {catServices.map(s => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => toggleService(s)}
                  className={`btn btn-sm ${form.services.includes(s._id) ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {s.icon} {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Weekly Availability</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {DAYS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleDay(key)}
              className={`btn btn-sm ${form.availability[key] ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minWidth: 56 }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="spinner spinner-sm"></span> Saving…</> : 'Save Profile'}
      </button>
    </div>
  );
}
