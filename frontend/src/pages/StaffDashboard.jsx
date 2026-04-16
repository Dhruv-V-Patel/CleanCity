import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../utils/auth.js';
import '../styles/AdminPanel.css';

const StaffDashboard = () => {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const user = getStoredUser();

    if (!user) {
      navigate('/Login', { state: { from: '/MunicipalStaff' }, replace: true });
      return;
    }

    if (user.role !== 'STAFF') {
      alert('Access denied. Staff privileges required.');
      navigate('/', { replace: true });
      return;
    }

    const controller = new AbortController();

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/api/staff/stats?userId=${user.id}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Failed to fetch statistics');
        }

        setStats(data.stats);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching stats:', err);
          setError('Unable to connect to server. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    return () => controller.abort();
  }, [navigate, API_URL]);

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1><i className="fas fa-tachometer-alt"></i> Municipal Dashboard</h1>

        <div className="admin-nav">
          <button className="btn-nav" onClick={() => navigate('/ManageComplaints')}>
            <i className="fas fa-clipboard-list"></i> Manage Complaints
          </button>
          <button className="btn-nav" onClick={() => navigate('/Staff/Users')}>
            <i className="fas fa-users"></i> User Records
          </button>
          <button className="btn-nav" onClick={() => navigate('/')}>
            <i className="fas fa-home"></i> Home
          </button>
        </div>
      </div>

      {error ? (
        <div className="error-container">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
          <button className="btn-retry" onClick={() => window.location.reload()}>
            <i className="fas fa-rotate-right"></i> Retry
          </button>
        </div>
      ) : (
        <div className="dashboard-stats">
          <div className="stat-card stat-primary">
            <div className="stat-icon">
              <i className="fas fa-clipboard-list"></i>
            </div>
            <div className="stat-content">
              <h3>Total Complaints</h3>
              <p className="stat-value">{stats?.total_complaints || 0}</p>
            </div>
          </div>

          <div className="stat-card stat-warning">
            <div className="stat-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-content">
              <h3>Pending</h3>
              <p className="stat-value">{stats?.pending_complaints || 0}</p>
            </div>
          </div>

          <div className="stat-card stat-info">
            <div className="stat-icon">
              <i className="fas fa-spinner"></i>
            </div>
            <div className="stat-content">
              <h3>In Progress</h3>
              <p className="stat-value">{stats?.in_progress_complaints || 0}</p>
            </div>
          </div>

          <div className="stat-card stat-success">
            <div className="stat-icon">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-content">
              <h3>Resolved</h3>
              <p className="stat-value">{stats?.resolved_complaints || 0}</p>
            </div>
          </div>

          <div className="stat-card stat-danger">
            <div className="stat-icon">
              <i className="fas fa-times-circle"></i>
            </div>
            <div className="stat-content">
              <h3>Rejected</h3>
              <p className="stat-value">{stats?.rejected_complaints || 0}</p>
            </div>
          </div>

          <div className="stat-card stat-secondary">
            <div className="stat-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="stat-content">
              <h3>Users</h3>
              <p className="stat-value">{stats?.total_cityusers || 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-actions">
        <button className="btn-action" onClick={() => navigate('/ManageComplaints')}>
          <i className="fas fa-clipboard-list"></i> View All Complaints
        </button>
        <button className="btn-action" onClick={() => navigate('/Staff/Users')}>
          <i className="fas fa-users"></i> View All Users
        </button>
      </div>
    </div>
  );
};

export default StaffDashboard;
