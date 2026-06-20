import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Common
import Layout from './components/common/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';

// Customer
import CustomerDashboard from './pages/customer/CustomerDashboard';
import ServicesPage from './pages/customer/ServicesPage';
import WorkerListPage from './pages/customer/WorkerListPage';
import BookingPage from './pages/customer/BookingPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import BookingDetailPage from './pages/customer/BookingDetailPage';

// Worker
import WorkerDashboard from './pages/worker/WorkerDashboard';
import AvailableJobsPage from './pages/worker/AvailableJobsPage';
import WorkerBookingsPage from './pages/worker/WorkerBookingsPage';
import WorkerProfilePage from './pages/worker/WorkerProfilePage';
import EarningsPage from './pages/worker/EarningsPage';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminWorkersPage from './pages/admin/AdminWorkersPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';

import './index.css';

const Private = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login"    element={user ? <Navigate to="/" /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage />} />
      <Route path="/" element={<Private><Layout /></Private>}>
        <Route index element={<HomePage />} />
        {/* Customer */}
        <Route path="dashboard"          element={<Private roles={['customer']}><CustomerDashboard /></Private>} />
        <Route path="services"           element={<Private roles={['customer']}><ServicesPage /></Private>} />
        <Route path="services/:id/workers" element={<Private roles={['customer']}><WorkerListPage /></Private>} />
        <Route path="book/:workerId/:serviceId" element={<Private roles={['customer']}><BookingPage /></Private>} />
        <Route path="my-bookings"        element={<Private roles={['customer']}><MyBookingsPage /></Private>} />
        <Route path="bookings/:id"       element={<Private roles={['customer','worker','admin']}><BookingDetailPage /></Private>} />
        {/* Worker */}
        <Route path="worker/dashboard"   element={<Private roles={['worker']}><WorkerDashboard /></Private>} />
        <Route path="worker/jobs"        element={<Private roles={['worker']}><AvailableJobsPage /></Private>} />
        <Route path="worker/bookings"    element={<Private roles={['worker']}><WorkerBookingsPage /></Private>} />
        <Route path="worker/profile"     element={<Private roles={['worker']}><WorkerProfilePage /></Private>} />
        <Route path="worker/earnings"    element={<Private roles={['worker']}><EarningsPage /></Private>} />
        {/* Admin */}
        <Route path="admin"              element={<Private roles={['admin']}><AdminDashboard /></Private>} />
        <Route path="admin/users"        element={<Private roles={['admin']}><AdminUsersPage /></Private>} />
        <Route path="admin/workers"      element={<Private roles={['admin']}><AdminWorkersPage /></Private>} />
        <Route path="admin/bookings"     element={<Private roles={['admin']}><AdminBookingsPage /></Private>} />
        <Route path="admin/services"     element={<Private roles={['admin']}><AdminServicesPage /></Private>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
