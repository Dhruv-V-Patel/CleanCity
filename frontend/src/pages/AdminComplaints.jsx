import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../utils/auth.js';
import '../styles/AdminPanel.css';

function AdminComplaints() {
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      navigate("/Login", { state: { from: "/Admin/Complaints" }, replace: true });
      return;
    }
    
    // Check if user is admin
    if (u.role !== 'ADMIN') {
      alert('Access denied. Admin privileges required.');
      navigate("/", { replace: true });
      return;
    }
    
    setUser(u);
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchComplaints();
    }
  }, [statusFilter, currentPage, user]);

  const fetchComplaints = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError('');
      const response = await fetch(
        `${API_URL}/api/admin/complaints?status=${statusFilter}&page=${currentPage}&limit=10&userId=${user.id}`
      );
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        setError(data.message || 'Failed to fetch complaints');
        setComplaints([]);
        return;
      }
      
      setComplaints(data.complaints || []);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setError('Unable to connect to server. Please try again later.');
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/complaints/${complaintId}/status?userId=${user.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        alert(data.message || 'Failed to update status');
        return;
      }

      // Refresh complaints list
      fetchComplaints();
      if (showModal) {
        setSelectedComplaint(data.complaint);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Unable to update status. Please try again.');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
        return 'status-badge status-resolved';
      case 'in progress':
        return 'status-badge status-in-progress';
      case 'pending':
        return 'status-badge status-pending';
      case 'rejected':
        return 'status-badge status-rejected';
      default:
        return 'status-badge status-pending';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openModal = (complaint) => {
    setSelectedComplaint(complaint);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedComplaint(null);
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1><i className="fas fa-clipboard-list"></i> Manage Complaints</h1>
        <div className="admin-nav">
          {/* <button className="btn-nav" onClick={() => navigate('/Admin')}>
            <i className="fas fa-tachometer-alt"></i> Dashboard
          </button> */}
          <button className="btn-nav" onClick={() => navigate('/Admin/RegisterOfficials')}>
             <i className="fas fa-user-plus me-2"></i> Register Officials
          </button>
          <button className="btn-nav" onClick={() => navigate('/Admin/Users')}>
            <i className="fas fa-users"></i> Manage Users
          </button>
          <button className="btn-nav" onClick={() => navigate('/Admin')}>
            {/* <i className="fas fa-home"></i> Dashboard */}
            <i className="fas fa-tachometer-alt"></i> Dashboard
          </button>
        </div>
      </div>

      <div className="admin-filters">
        <div className="filter-group">
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="filter-select"
          >
            <option value="all">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <button className="btn-refresh" onClick={fetchComplaints}>
          <i className="fas fa-sync-alt"></i> Refresh
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading complaints...</p>
        </div>
      ) : error ? (
        <div className="error-container">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
          <button className="btn-retry" onClick={fetchComplaints}>
            <i className="fas fa-rotate-right"></i> Retry
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-container">
          <i className="fas fa-inbox"></i>
          <h2>No Complaints Found</h2>
          <p>No complaints match the current filter.</p>
        </div>
      ) : (
        <>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Waste Type</th>
                  <th>Location</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>#{complaint.id}</td>
                    <td>
                      <div className="user-info">
                        <strong>{complaint.user_name || 'N/A'}</strong>
                        <small>{complaint.user_email || ''}</small>
                      </div>
                    </td>
                    <td>{complaint.waste_type}</td>
                    <td>{complaint.location}</td>
                    <td>{complaint.city}</td>
                    <td>
                      <span className={getStatusBadgeClass(complaint.status)}>
                        {complaint.status || 'Pending'}
                      </span>
                    </td>
                    <td>{formatDate(complaint.created_at)}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-view"
                          onClick={() => openModal(complaint)}
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <select
                          className="status-select"
                          value={complaint.status || 'Pending'}
                          onChange={(e) => handleStatusChange(complaint.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn-pagination"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <i className="fas fa-chevron-left"></i> Previous
              </button>
              <span className="pagination-info">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <button
                className="btn-pagination"
                onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={currentPage === pagination.totalPages}
              >
                Next <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          )}
        </>
      )}

      {showModal && selectedComplaint && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Complaint Details #{selectedComplaint.id}</h2>
              <button className="btn-close" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <h3>User Information</h3>
                <p><strong>Name:</strong> {selectedComplaint.user_name || 'N/A'}</p>
                <p><strong>Email:</strong> {selectedComplaint.user_email || 'N/A'}</p>
                <p><strong>Phone:</strong> {selectedComplaint.user_phone || 'N/A'}</p>
              </div>
              <div className="detail-section">
                <h3>Complaint Information</h3>
                <p><strong>Name:</strong> {selectedComplaint.name}</p>
                <p><strong>Waste Type:</strong> {selectedComplaint.waste_type}</p>
                <p><strong>Location:</strong> {selectedComplaint.location}</p>
                <p><strong>City:</strong> {selectedComplaint.city}</p>
                <p><strong>Pincode:</strong> {selectedComplaint.pincode}</p>
                <p><strong>District:</strong> {selectedComplaint.district}</p>
                <p><strong>Status:</strong> 
                  <span className={getStatusBadgeClass(selectedComplaint.status)}>
                    {selectedComplaint.status}
                  </span>
                </p>
              </div>
              {selectedComplaint.photos && selectedComplaint.photos.length > 0 && (
                <div className="detail-section">
                  <h3>Images ({selectedComplaint.photos.length})</h3>
                  <div className="complaint-images-grid">
                    {selectedComplaint.photos.map((img, idx) => (
                      <img
                        key={idx}
                        src={`${API_URL}${img}`}
                        alt={`Complaint ${selectedComplaint.id} - Image ${idx + 1}`}
                        className="complaint-image"
                        onError={(e) => {
                          e.target.src = '/Images/no-image.jpg';
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="detail-section">
                <h3>Timestamps</h3>
                <p><strong>Created:</strong> {formatDate(selectedComplaint.created_at)}</p>
                <p><strong>Last Updated:</strong> {formatDate(selectedComplaint.updated_at)}</p>
              </div>
              <div className="detail-section">
                <h3>Update Status</h3>
                <select
                  className="status-select-large"
                  value={selectedComplaint.status || 'Pending'}
                  onChange={(e) => handleStatusChange(selectedComplaint.id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminComplaints;
