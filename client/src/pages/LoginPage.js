import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getError } from '../utils/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const DEMOS = [
    { label: '👤 Customer', email: 'customer@quick.com' },
    { label: '🔧 Worker', email: 'worker@quick.com' },
    { label: '🛡 Admin', email: 'admin@quick.com' },
  ];

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'customer') navigate('/dashboard');
      else if (user.role === 'worker') navigate('/worker/dashboard');
      else navigate('/admin');
    } catch (err) { setError(getError(err)); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>
          <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.2)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: 32, fontWeight: 800, backdropFilter: 'blur(10px)' }}>Q</div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: 6 }}>Quick</h1>
          <p style={{ opacity: 0.85 }}>Book anyone, anytime, near you</p>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.3rem' }}>Sign in</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? <><span className="spinner spinner-sm"></span> Signing in…</> : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-600)', marginBottom: 8 }}>Try demo accounts (password: quick1234)</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {DEMOS.map(d => (
                <button key={d.email} className="btn btn-secondary btn-sm" onClick={() => setForm({ email: d.email, password: 'quick1234' })}>{d.label}</button>
              ))}
            </div>
          </div>
        </div>
        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>
          No account? <Link to="/register" style={{ color: 'white', fontWeight: 600 }}>Register →</Link>
        </p>
      </div>
    </div>
  );
}
