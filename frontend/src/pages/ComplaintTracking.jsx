import React, { useEffect, useState } from 'react';
import '../styles/ComplaintTracking.css';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../utils/auth.js';

function ComplaintTracking() {
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      navigate("/Login", { state: { from: "/ComplaintTracking" }, replace: true });
      return;
    }
    setUser(u);
    fetchComplaints(u.id);
  }, [navigate]);

  const fetchComplaints = async (userId) => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_URL}/api/complaints/user/${userId}`);
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        setError(data.message || 'Failed to fetch complaints');
        setComplaints([]);
        return;
      }
      
      setComplaints(data.complaints || []);
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setError('Unable to connect to server. Please try again later.');
      setComplaints([]);
    } finally {
      setLoading(false);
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

  const handleViewDetails = (complaint) => {
    // Show complaint details in an alert or modal
    const details = `
Complaint #${complaint.id}
Status: ${complaint.status}
Waste Type: ${complaint.waste_type}
Location: ${complaint.location}, ${complaint.city}
Pincode: ${complaint.pincode}
District: ${complaint.district}
Registered: ${formatDate(complaint.created_at)}
Last Updated: ${formatDate(complaint.updated_at)}
    `.trim();
    alert(details);
  };

  return (
    <div className="complaint-tracking-container">
      <div className="tracking-header">
        <h1><i className="fas fa-clipboard-list"></i> My Complaints</h1>
        <p>Track the status of all your registered complaints</p>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading complaints...</p>
        </div>
      ) : error ? (
        <div className="error-container-cmp">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
          <button className="btn-retry" onClick={() => user && fetchComplaints(user.id)}>
            <i className="fas fa-rotate-right"></i> Retry
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-container-cmp">
          <i className="fas fa-inbox"></i>
          <h2>No Complaints Found</h2>
          <p>You haven't registered any complaints yet.</p>
          <button className="btn-register-cmp" onClick={() => navigate('/RegComplaint')}>
            <i className="fas fa-plus"></i> Register a Complaint
          </button>
        </div>
      ) : (
        <div className="complaints-list">
          {complaints.map((complaint) => (
            <div key={complaint.id} className="complaint-card">
              <div className="complaint-card-header">
                <div className="complaint-id">
                  <i className="fas fa-hashtag"></i>
                  <span>Complaint #{complaint.id}</span>
                </div>
                <span className={getStatusBadgeClass(complaint.status)}>
                  {complaint.status || 'Pending'}
                </span>
              </div>

              <div className="complaint-card-body">
                <div className="complaint-info-row">
                  <div className="info-item">
                    <i className="fas fa-trash-alt"></i>
                    <div>
                      <span className="info-label">Waste Type</span>
                      <span className="info-value">{complaint.waste_type}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <i className="fas fa-map-marker-alt"></i>
                    <div>
                      <span className="info-label">Location</span>
                      <span className="info-value">{complaint.location}, {complaint.city}</span>
                    </div>
                  </div>
                </div>

                <div className="complaint-info-row">
                  <div className="info-item">
                    <i className="fas fa-map-pin"></i>
                    <div>
                      <span className="info-label">Pincode</span>
                      <span className="info-value">{complaint.pincode}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <i className="fas fa-map"></i>
                    <div>
                      <span className="info-label">District</span>
                      <span className="info-value">{complaint.district}</span>
                    </div>
                  </div>
                </div>

                {complaint.images && complaint.images.length > 0 && (
                  <div className="complaint-images">
                    <span className="images-label">
                      <i className="fas fa-images"></i> Images ({complaint.images.length})
                    </span>
                    <div className="images-preview">
                      {complaint.images.slice(0, 3).map((img, idx) => (
                        <img
                          key={idx}
                          src={`${API_URL}${img}`}
                          alt={`Complaint ${complaint.id} - Image ${idx + 1}`}
                          className="preview-image"
                          onError={(e) => {
                            e.target.src = '/Images/no-image.jpg';
                          }}
                        />
                      ))}
                      {complaint.images.length > 3 && (
                        <div className="more-images">
                          +{complaint.images.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="complaint-dates">
                  <div className="date-item">
                    <i className="fas fa-calendar-plus"></i>
                    <span>Registered: {formatDate(complaint.created_at)}</span>
                  </div>
                  {complaint.updated_at && complaint.created_at !== complaint.updated_at && (
                    <div className="date-item">
                      <i className="fas fa-calendar-check"></i>
                      <span>Last Updated: {formatDate(complaint.updated_at)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="complaint-card-footer">
                <button
                  className="btn-view-details"
                  onClick={() => handleViewDetails(complaint)}
                >
                  <i className="fas fa-eye"></i> View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="tracking-actions">
        <button className="btn-back" onClick={() => navigate(-1)}>
          <i className="fas fa-arrow-left"></i> Back
        </button>
        <button className="btn-register-new" onClick={() => navigate('/RegComplaint')}>
          <i className="fas fa-plus"></i> Register New Complaint
        </button>
      </div>
    </div>
  );
}

export default ComplaintTracking;
