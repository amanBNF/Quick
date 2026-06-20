import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'customer') return <Navigate to="/dashboard" />;
  if (user.role === 'worker')   return <Navigate to="/worker/dashboard" />;
  if (user.role === 'admin')    return <Navigate to="/admin" />;
  return <Navigate to="/login" />;
}
