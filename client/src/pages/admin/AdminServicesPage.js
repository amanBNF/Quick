import React, { useState, useEffect } from 'react';
import { servicesAPI, getError } from '../../utils/api';

const EMPTY = { name: '', category: '', description: '', icon: '🔧', basePrice: 0, priceUnit: 'per_job', tags: '' };
const ICON_OPTIONS = ['🧹','🫧','👕','🍳','🛒','💊','📦','🧾','🔧','⚡','🎨','🪚','💅','💈','💆','🚗','🏍️','🌿','❄️','📺'];

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetch = () => {
    setLoading(true);
    servicesAPI.getAll().then(r => setServices(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setShowForm(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({ name: s.name, category: s.category, description: s.description || '', icon: s.icon, basePrice: s.basePrice, priceUnit: s.priceUnit, tags: (s.tags || []).join(', ') });
    setError('');
    setShowForm(true);
  };

  const handleSave = async () => {
    setError(''); setSaving(true);
    try {
      const payload = { ...form, basePrice: parseFloat(form.basePrice) || 0, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (editing) await servicesAPI.update(editing._id, payload);
      else await servicesAPI.create(payload);
      setShowForm(false);
      fetch();
    } catch (e) { setError(getError(e)); }
    finally { setSaving(false); }
  };

  const handleToggleActive = async (s) => {
    try { await servicesAPI.update(s._id, { isActive: !s.isActive }); fetch(); }
    catch (e) { alert(getError(e)); }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete "${s.name}"? This cannot be undone.`)) return;
    try { await servicesAPI.delete(s._id); fetch(); }
    catch (e) { alert(getError(e)); }
  };

  const filtered = services.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filtered.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>Service Catalog</h1>
            <p>Manage the services customers can book</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>+ Add Service</button>
        </div>
      </div>

      <input className="form-input" placeholder="Search services…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320, marginBottom: '1.5rem' }} />

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : filtered.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">◎</div><p>No services found</p></div></div>
      ) : (
        Object.entries(grouped).map(([cat, items]) => (
          <div key={cat} style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', color: 'var(--gray-700)' }}>{cat}</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Service</th><th>Price</th><th>Tags</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {items.map(s => (
                    <tr key={s._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: 22 }}>{s.icon}</span>
                          <div>
                            <div style={{ fontWeight: 600 }}>{s.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--gray-500)', maxWidth: 280 }}>{s.description}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>₹{s.basePrice} <span style={{ fontWeight: 400, fontSize: 11, color: 'var(--gray-500)' }}>{s.priceUnit === 'per_hour' ? '/hr' : s.priceUnit === 'per_day' ? '/day' : '/job'}</span></td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 180 }}>
                          {(s.tags || []).map(t => <span key={t} className="skill-tag">{t}</span>)}
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleActive(s)}
                          className={`badge badge-${s.isActive ? 'approved' : 'cancelled'}`}
                          style={{ border: 'none', cursor: 'pointer' }}
                        >
                          {s.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editing ? 'Edit Service' : 'New Service'}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label className="form-label">Icon</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {ICON_OPTIONS.map(ic => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, icon: ic }))}
                      style={{
                        width: 38, height: 38, fontSize: 18, borderRadius: 8, cursor: 'pointer',
                        border: form.icon === ic ? '2px solid var(--primary)' : '1.5px solid var(--gray-200)',
                        background: form.icon === ic ? 'var(--primary-light)' : 'white',
                      }}
                    >{ic}</button>
                  ))}
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Service Name *</label>
                  <input className="form-input" placeholder="House Cleaning" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <input className="form-input" placeholder="Home" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" rows={2} placeholder="Brief description shown to customers…" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Base Price (₹) *</label>
                  <input className="form-input" type="number" min={0} value={form.basePrice} onChange={e => setForm(p => ({ ...p, basePrice: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price Unit</label>
                  <select className="form-select" value={form.priceUnit} onChange={e => setForm(p => ({ ...p, priceUnit: e.target.value }))}>
                    <option value="per_job">Per Job</option>
                    <option value="per_hour">Per Hour</option>
                    <option value="per_day">Per Day</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-input" placeholder="cleaning, home, deep clean" value={form.tags} onChange={e => setForm(p => ({ ...p, tags: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.name || !form.category}>
                {saving ? <><span className="spinner spinner-sm"></span></> : (editing ? 'Update Service' : 'Create Service')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
