import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { servicesAPI } from '../../utils/api';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([servicesAPI.getAll(), servicesAPI.getCategories()])
      .then(([sRes, cRes]) => { setServices(sRes.data); setCategories(cRes.data); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = services.filter(s => {
    const matchCat = !activeCategory || s.category === activeCategory;
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const grouped = filtered.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div>
      <div className="page-header">
        <h1>Book a Service</h1>
        <p>Choose from 20+ services — workers near you will be assigned</p>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: '1.25rem', maxWidth: 480 }}>
        <span className="search-icon">🔍</span>
        <input placeholder="Search services…" value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setSearch('')}>✕</button>}
      </div>

      {/* Category pills */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
        <button className={`cat-pill ${!activeCategory ? 'active' : ''}`} onClick={() => setActiveCategory('')}>All</button>
        {categories.map(c => (
          <button key={c} className={`cat-pill ${activeCategory === c ? 'active' : ''}`} onClick={() => setActiveCategory(c)}>{c}</button>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔍</div><p>No services found</p></div>
      ) : (
        Object.entries(grouped).map(([cat, catServices]) => (
          <div key={cat} style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', color: 'var(--gray-700)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 3, height: 18, background: 'var(--primary)', borderRadius: 2, display: 'inline-block' }}></span>
              {cat}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
              {catServices.map(s => (
                <Link key={s._id} to={`/services/${s._id}/workers`} style={{ textDecoration: 'none' }}>
                  <div className="service-card">
                    <div className="icon">{s.icon}</div>
                    <div className="name">{s.name}</div>
                    <div className="price">₹{s.basePrice} {s.priceUnit === 'per_hour' ? '/hr' : s.priceUnit === 'per_day' ? '/day' : ''}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
