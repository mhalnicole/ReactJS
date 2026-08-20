import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard({ user, onLogout }) {
  const [currentUser, setCurrentUser] = useState(user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      const stored = sessionStorage.getItem('user');
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      } else {
        navigate('/login');
      }
    }
  }, [currentUser, navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    if (onLogout) onLogout();
    navigate('/login');
  };

  if (!currentUser) return null;

  // Get user avatar initial
  const initial = currentUser.username ? currentUser.username.charAt(0).toUpperCase() : 'U';

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-card">
        {/* Top Navigation */}
        <div className="dashboard-nav">
          <div className="nav-brand">
            <div className="nav-brand-logo">A</div>
            <span>AuthPortal</span>
          </div>
          <button onClick={handleLogout} className="btn-logout">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out
          </button>
        </div>

        {/* User Welcome Banner */}
        <div className="user-hero">
          <div className="user-avatar">{initial}</div>
          <div className="user-hero-text">
            <h3>Welcome back, {currentUser.username}!</h3>
            <p>You have successfully logged in to your account.</p>
          </div>
        </div>

        {/* Clean, Simple Stats Grid */}
        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-label">User ID</div>
            <div className="stat-value">#{currentUser.id}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Username</div>
            <div className="stat-value">{currentUser.username}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Status</div>
            <div className="stat-value">
              <span className="badge-live">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
