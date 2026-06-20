import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = {
  customer: [
    { path: '/dashboard',   icon: '⬡', label: 'Dashboard' },
    { path: '/services',    icon: '◎', label: 'Book a Service' },
    { path: '/my-bookings', icon: '📋', label: 'My Bookings' },
  ],
  worker: [
    { path: '/worker/dashboard', icon: '⬡', label: 'Dashboard' },
    { path: '/worker/jobs',      icon: '🔍', label: 'Available Jobs' },
    { path: '/worker/bookings',  icon: '📋', label: 'My Jobs' },
    { path: '/worker/earnings',  icon: '💰', label: 'Earnings' },
    { path: '/worker/profile',   icon: '👤', label: 'My Profile' },
  ],
  admin: [
    { path: '/admin',           icon: '⬡', label: 'Dashboard' },
    { path: '/admin/workers',   icon: '🔧', label: 'Workers' },
    { path: '/admin/users',     icon: '👥', label: 'Customers' },
    { path: '/admin/bookings',  icon: '📋', label: 'Bookings' },
    { path: '/admin/services',  icon: '◎', label: 'Services' },
  ],
};

const ROLE_COLOR = { customer: '#7C3AED', worker: '#059669', admin: '#DC2626' };
const ROLE_LABEL = { customer: 'Customer', worker: 'Worker', admin: 'Admin' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = NAV[user?.role] || [];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        {/* Brand */}
        <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid var(--gray-100)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: 'var(--primary)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 18 }}>Q</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--gray-900)', letterSpacing: '-0.5px' }}>Quick</div>
              <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>Book. Done.</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0.75rem 0.75rem', overflowY: 'auto' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--gray-400)', letterSpacing: '1px', textTransform: 'uppercase', padding: '4px 8px', marginBottom: '4px' }}>
            {ROLE_LABEL[user?.role]}
          </div>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--gray-100)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '8px', background: 'var(--gray-50)', borderRadius: 10 }}>
            <div className="avatar" style={{ background: ROLE_COLOR[user?.role] + '20', color: ROLE_COLOR[user?.role] }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--gray-500)', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }} className="btn btn-ghost btn-icon" style={{ fontSize: 16, color: 'var(--gray-400)' }} title="Logout">⇥</button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
