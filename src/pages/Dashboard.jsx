import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getMyRequests,
  createServiceRequest,
  updateServiceRequest,
  deleteServiceRequest
} from '../api/api';

export default function Dashboard({ user, onLogout }) {
  const [currentUser, setCurrentUser] = useState(user);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Hardware',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  // Verify authentication on mount
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const storedUser = sessionStorage.getItem('user');

    if (!token || !storedUser) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setCurrentUser(parsedUser);
    fetchRequests();
  }, [navigate]);

  // Fetch only the logged-in user's requests
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await getMyRequests();
      setRequests(response.data || []);
    } catch (err) {
      showAlert('error', 'Failed to load your service requests. Make sure you are authenticated.');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => {
      setAlert({ type: '', message: '' });
    }, 4000);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    if (onLogout) onLogout();
    navigate('/login');
  };

  // Open modal for Create
  const handleOpenCreateModal = () => {
    setEditingRequest(null);
    setFormData({ title: '', category: 'Hardware', description: '' });
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEditModal = (req) => {
    setEditingRequest(req);
    setFormData({
      title: req.title,
      category: req.category,
      description: req.description || ''
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRequest(null);
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Create or Update submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showAlert('error', 'Title is required.');
      return;
    }
    if (!formData.description.trim()) {
      showAlert('error', 'Description is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingRequest) {
        // Update existing request (PUT /api/requests/:id)
        await updateServiceRequest(editingRequest.id, {
          title: formData.title.trim(),
          category: formData.category,
          description: formData.description.trim()
        });
        showAlert('success', `Service Request #${editingRequest.id} updated successfully!`);
      } else {
        // Create new request (POST /api/requests)
        await createServiceRequest({
          title: formData.title.trim(),
          category: formData.category,
          description: formData.description.trim()
        });
        showAlert('success', 'New service request created successfully!');
      }

      handleCloseModal();
      fetchRequests();
    } catch (err) {
      if (err.response && err.response.data) {
        showAlert('error', typeof err.response.data === 'string' ? err.response.data : 'Request failed.');
      } else {
        showAlert('error', 'Unable to connect to backend server.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete Service Request #${id}?`)) {
      return;
    }

    try {
      await deleteServiceRequest(id);
      showAlert('success', `Service Request #${id} deleted successfully!`);
      fetchRequests();
    } catch (err) {
      if (err.response && err.response.data) {
        showAlert('error', typeof err.response.data === 'string' ? err.response.data : 'Failed to delete request.');
      } else {
        showAlert('error', 'Server error while deleting request.');
      }
    }
  };

  if (!currentUser) return null;

  const initial = currentUser.username ? currentUser.username.charAt(0).toUpperCase() : 'U';

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-card">
        {/* Top Navbar */}
        <div className="dashboard-nav">
          <div className="nav-brand">
            <div className="nav-brand-logo">A</div>
            <span>AuthPortal</span>
          </div>
          <div className="nav-user-meta">
            <span className="user-greeting">
              Signed in as <strong>{currentUser.username}</strong>
            </span>
            <button onClick={handleLogout} className="btn-logout">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Sign Out
            </button>
          </div>
        </div>

        {/* Global Feedback Alert */}
        {alert.message && (
          <div className={`alert ${alert.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {alert.type === 'error' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            )}
            {alert.message}
          </div>
        )}

        {/* Header Hero */}
        <div className="user-hero">
          <div className="user-avatar">{initial}</div>
          <div className="user-hero-text">
            <h3>Welcome back, {currentUser.username}!</h3>
            <p>Manage and track your authenticated service requests securely.</p>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-label">My Total Requests</div>
            <div className="stat-value">{requests.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">User Account</div>
            <div className="stat-value">#{currentUser.id} • {currentUser.username}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Security Protocol</div>
            <div className="stat-value">
              <span className="badge-live">JWT Protected</span>
            </div>
          </div>
        </div>

        {/* Service Requests Section Header */}
        <div className="section-header">
          <div>
            <h3 className="section-title">My Service Requests</h3>
            <p className="section-subtitle">Showing only requests created by your authenticated account</p>
          </div>
          <button onClick={handleOpenCreateModal} className="btn-create">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            New Request
          </button>
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your service requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <h4>No Service Requests Yet</h4>
            <p>You haven't submitted any requests yet. Click "+ New Request" to create your first one!</p>
          </div>
        ) : (
          <div className="requests-table-container">
            <table className="requests-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title & Description</th>
                  <th>Category</th>
                  <th>Date Created</th>
                  <th>Created By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td className="req-id">#{req.id}</td>
                    <td className="req-main">
                      <div className="req-title">{req.title}</div>
                      <div className="req-desc">{req.description}</div>
                    </td>
                    <td>
                      <span className={`category-pill category-${req.category.toLowerCase()}`}>
                        {req.category}
                      </span>
                    </td>
                    <td className="req-date">{req.dateCreated}</td>
                    <td className="req-author">
                      <span className="author-tag">@{req.createdBy}</span>
                    </td>
                    <td className="req-actions">
                      <button
                        onClick={() => handleOpenEditModal(req)}
                        className="btn-action btn-edit"
                        title="Edit Request"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(req.id)}
                        className="btn-action btn-delete"
                        title="Delete Request"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create / Edit Modal Dialog */}
        {isModalOpen && (
          <div className="modal-backdrop">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{editingRequest ? `Edit Service Request #${editingRequest.id}` : 'Create New Service Request'}</h3>
                <button onClick={handleCloseModal} className="btn-close-modal">✕</button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="title">Title</label>
                  <input
                    id="title"
                    type="text"
                    name="title"
                    placeholder="e.g. Fix Projector Display"
                    value={formData.title}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className="form-select"
                  >
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Network">Network</option>
                    <option value="Facilities">Facilities</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    rows="4"
                    placeholder="Provide detailed information regarding your request..."
                    value={formData.description}
                    onChange={handleFormChange}
                    className="form-textarea"
                    required
                  ></textarea>
                </div>

                <div className="modal-footer">
                  <button type="button" onClick={handleCloseModal} className="btn-cancel" disabled={submitting}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-save" disabled={submitting}>
                    {submitting ? (
                      <span className="spinner"></span>
                    ) : editingRequest ? (
                      'Save Changes'
                    ) : (
                      'Submit Request'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
