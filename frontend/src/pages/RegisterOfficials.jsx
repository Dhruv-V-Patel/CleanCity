import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../utils/auth.js';
import '../styles/LoginSignup.css';
import '../styles/AdminPanel.css';

function RegisterOfficials() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'STAFF', // Default role for officials/staff
    city: '',
    pincode: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      navigate("/Login", { state: { from: "/Admin/RegisterOfficials" }, replace: true });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    setSubmitError('');
    setSuccessMessage('');
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
      isValid = false;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
      isValid = false;
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
      isValid = false;
    }

    if (formData.role === 'STAFF' && !formData.city.trim()) {
      newErrors.city = 'City is required for staff members';
      isValid = false;
    }

    if (formData.role === 'STAFF' && !formData.pincode.trim()) {
      newErrors.pincode = 'Pincode is required for staff members';
      isValid = false;
    } else if (formData.role === 'STAFF' && formData.pincode.trim() && !/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSuccessMessage('');
    
    if (validateForm()) {
      setIsLoading(true);
      
      try {
        const response = await fetch(`${API_URL}/api/signup`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            role: formData.role,
            city: formData.city,
            pincode: formData.pincode
          })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setSuccessMessage('Staff member registered successfully!');
          // Reset form
          setFormData({
            name: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
            role: 'STAFF',
            city: '',
            pincode: ''
          });
          setErrors({});
        } else {
          if (data.message === 'Email already registered') {
            setErrors(prev => ({
              ...prev,
              email: 'This email is already registered'
            }));
          } else if (data.message === 'Phone number already registered') {
            setErrors(prev => ({
              ...prev,
              phone: 'This phone number is already registered'
            }));
          } else {
            setSubmitError(data.message || 'Failed to register staff member. Please try again.');
          }
        }
      } catch (error) {
        console.error('Registration error:', error);
        setSubmitError('Network error. Please check your connection and try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1><i className="fas fa-user-plus"></i> Register Officials</h1>
        <div className="admin-nav">
          <button className="btn-nav" onClick={() => navigate('/Admin/Complaints')}>
           <i className="fas fa-clipboard-list"></i> Manage Complaints
          </button>
          <button className="btn-nav" onClick={() => navigate('/Admin/Users')}>
            <i className="fas fa-users"></i> Manage Users
          </button>
          <button className="btn-nav" onClick={() => navigate('/Admin')}>
            <i className="fas fa-tachometer-alt"></i> Dashboard
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}>
        {successMessage && (
          <div className="alert alert-success" style={{ marginBottom: '1rem', padding: '1rem', background: '#d1e7dd', color: '#0f5132', borderRadius: '6px' }}>
            <i className="fas fa-check-circle me-2"></i>{successMessage}
          </div>
        )}

        {submitError && (
          <div className="alert alert-danger" style={{ marginBottom: '1rem', padding: '1rem', background: '#f8d7da', color: '#842029', borderRadius: '6px' }}>
            <i className="fas fa-exclamation-circle me-2"></i>{submitError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="name" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
              Full Name <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id="name"
              type="text"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter staff member's full name"
              required
            />
            {errors.name && (
              <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.name}</div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
              Email <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id="email"
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter staff member's email"
              required
            />
            {errors.email && (
              <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.email}</div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="phone" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
              Phone Number <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id="phone"
              type="tel"
              name="phone"
              className="form-input"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter 10-digit phone number"
              maxLength="10"
              required
            />
            {errors.phone && (
              <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.phone}</div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="role" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
              Role <span style={{ color: 'red' }}>*</span>
            </label>
            <select
              id="role"
              name="role"
              className="form-input"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          {formData.role === 'STAFF' && (
            <>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label htmlFor="city" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                  City <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  id="city"
                  type="text"
                  name="city"
                  className="form-input"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city name"
                  required
                />
                {errors.city && (
                  <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.city}</div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label htmlFor="pincode" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                  Pincode <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  id="pincode"
                  type="text"
                  name="pincode"
                  className="form-input"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="Enter 6-digit pincode"
                  maxLength="6"
                  required
                />
                {errors.pincode && (
                  <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.pincode}</div>
                )}
              </div>
            </>
          )}

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="password" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
              Password <span style={{ color: 'red' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password (min. 6 characters)"
                required
                style={{ paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.password && (
              <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.password}</div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="confirmPassword" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
              Confirm Password <span style={{ color: 'red' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                className="form-input"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                required
                style={{ paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            {errors.confirmPassword && (
              <div style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.confirmPassword}</div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/Admin')}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-save"
              disabled={isLoading}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin me-2"></i> Registering...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus me-2"></i> Register Staff
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterOfficials;
