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

  return (
    <div className="dashboard-card">
      <div className="dashboard-header">
        <h2>🎉 User Dashboard</h2>
        <button onClick={handleLogout} className="btn-secondary">
          Logout
        </button>
      </div>

      <div className="dashboard-body">
        <div className="welcome-banner">
          <h3>Welcome, <span className="highlight">{currentUser.username}</span>!</h3>
          <p>You have successfully logged in to the application.</p>
        </div>

        <div className="profile-info">
          <h4>Account Details</h4>
          <div className="info-row">
            <strong>User ID:</strong> <span>#{currentUser.id}</span>
          </div>
          <div className="info-row">
            <strong>Username:</strong> <span>{currentUser.username}</span>
          </div>
          <div className="info-row">
            <strong>Authentication Status:</strong> <span className="badge-active">Authenticated</span>
          </div>
        </div>
      </div>
    </div>
  );
}
