import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = () => {
    setLoading(true);
    adminAPI.getUsers({ role: 'customer', search: search || undefined })
      .then(r => setUsers(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { const t = setTimeout(fetchUsers, 300); return () => clearTimeout(t); }, [search]);

  const handleToggle = async (id) => {
    await adminAPI.toggleUser(id);
    fetchUsers();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Customers</h1>
        <p>Manage all registered customers on the platform</p>
      </div>

      <div className="search-bar" style={{ marginBottom: '1.5rem', maxWidth: 400 }}>
        <span className="search-icon">🔍</span>
        <input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : users.length === 0 ? (
        <div className="card"><div className="empty-state"><p>No customers found</p></div></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Address</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="avatar" style={{ width: 32, height: 32, fontSize: 13 }}>{u.name?.[0]}</div><span style={{ fontWeight: 600 }}>{u.name}</span></div></td>
                  <td style={{ fontSize: 13, color: 'var(--gray-600)' }}>{u.email}</td>
                  <td style={{ fontSize: 13 }}>{u.phone || '—'}</td>
                  <td style={{ fontSize: 13, color: 'var(--gray-500)', maxWidth: 180 }}>{u.address || '—'}</td>
                  <td style={{ fontSize: 13, color: 'var(--gray-400)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: u.isActive ? 'var(--success)' : 'var(--gray-400)' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: u.isActive ? 'var(--success)' : 'var(--gray-300)' }}></span>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggle(u._id)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
