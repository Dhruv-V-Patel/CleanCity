// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { getStoredUser } from '../utils/auth.js';
// import '../styles/AdminPanel.css';

// function AdminUsers() {
//   const [user, setUser] = useState(null);
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pagination, setPagination] = useState(null);
//   const [editingUser, setEditingUser] = useState(null);
//   const [showModal, setShowModal] = useState(false);
//   const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
//   const navigate = useNavigate();
//   const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

//   useEffect(() => {
//     const u = getStoredUser();
//     if (!u) {
//       navigate("/Login", { state: { from: "/Admin/Users" }, replace: true });
//       return;
//     }
    
//     // Check if user is admin
//     if (u.role !== 'ADMIN') {
//       alert('Access denied. Admin privileges required.');
//       navigate("/", { replace: true });
//       return;
//     }
    
//     setUser(u);
//     fetchUsers();
//   }, [navigate, currentPage]);

//   useEffect(() => {
//     // Debounce search
//     const timer = setTimeout(() => {
//       if (currentPage === 1) {
//         fetchUsers();
//       } else {
//         setCurrentPage(1);
//       }
//     }, 500);

//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   const fetchUsers = async () => {
//     if (!user) return;
    
//     try {
//       setLoading(true);
//       setError('');
//       const url = `${API_URL}/api/admin/users?page=${currentPage}&limit=10&userId=${user.id}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ''}`;
//       const response = await fetch(url);
//       const data = await response.json();
      
//       if (!response.ok || !data.success) {
//         setError(data.message || 'Failed to fetch users');
//         setUsers([]);
//         return;
//       }
      
//       setUsers(data.users || []);
//       setPagination(data.pagination);
//     } catch (err) {
//       console.error('Error fetching users:', err);
//       setError('Unable to connect to server. Please try again later.');
//       setUsers([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleEdit = (user) => {
//     setEditingUser(user);
//     setFormData({
//       name: user.name || '',
//       email: user.email || '',
//       phone: user.phone || '',
//     });
//     setShowModal(true);
//   };

//   const handleUpdate = async (e) => {
//     e.preventDefault();
//     if (!editingUser) return;

//     try {
//       const response = await fetch(
//         `${API_URL}/api/admin/users/${editingUser.id}?userId=${user.id}`,
//         {
//           method: 'PUT',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify(formData),
//         }
//       );

//       const data = await response.json();
      
//       if (!response.ok || !data.success) {
//         alert(data.message || 'Failed to update user');
//         return;
//       }

//       setShowModal(false);
//       setEditingUser(null);
//       fetchUsers();
//     } catch (err) {
//       console.error('Error updating user:', err);
//       alert('Unable to update user. Please try again.');
//     }
//   };

//   const handleDelete = async (userId, userName) => {
//     if (!window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
//       return;
//     }

//     try {
//       const response = await fetch(
//         `${API_URL}/api/admin/users/${userId}?userId=${user.id}`,
//         {
//           method: 'DELETE',
//         }
//       );

//       const data = await response.json();
      
//       if (!response.ok || !data.success) {
//         alert(data.message || 'Failed to delete user');
//         return;
//       }

//       fetchUsers();
//     } catch (err) {
//       console.error('Error deleting user:', err);
//       alert('Unable to delete user. Please try again.');
//     }
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return 'N/A';
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric',
//     });
//   };

//   return (
//     <div className="admin-container">
//       <div className="admin-header">
//         <h1><i className="fas fa-users"></i> Manage Users</h1>
//         <div className="admin-nav">
//           <button className="btn-nav" onClick={() => navigate('/Admin/RegisterOfficials')}>
//              <i className="fas fa-user-plus me-2"></i> Register Officials
//           </button>
//           <button className="btn-nav" onClick={() => navigate('/Admin/Complaints')}>
//             <i className="fas fa-clipboard-list"></i> Manage Complaints
//           </button>
//           <button className="btn-nav" onClick={() => navigate('/Admi')}>
//             {/* <i className="fas fa-home"></i> Home */}
//             <i className="fas fa-tachometer-alt"></i> Dashboard
//           </button>
//         </div>
//       </div>

//       <div className="admin-filters">
//         <div className="filter-group">
//           <label htmlFor="searchTerm">Search Users:</label>
//           <input
//             id="searchTerm"
//             type="text"
//             placeholder="Search by name, email, or phone..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="filter-input"
//           />
//         </div>
//         <button className="btn-refresh" onClick={fetchUsers}>
//           <i className="fas fa-sync-alt"></i> Refresh
//         </button>
//       </div>

//       {loading ? (
//         <div className="loading-container">
//           <div className="spinner"></div>
//           <p>Loading users...</p>
//         </div>
//       ) : error ? (
//         <div className="error-container">
//           <i className="fas fa-exclamation-circle"></i>
//           <p>{error}</p>
//           <button className="btn-retry" onClick={fetchUsers}>
//             <i className="fas fa-rotate-right"></i> Retry
//           </button>
//         </div>
//       ) : users.length === 0 ? (
//         <div className="empty-container">
//           <i className="fas fa-users"></i>
//           <h2>No Users Found</h2>
//           <p>No users match the current search criteria.</p>
//         </div>
//       ) : (
//         <>
//           <div className="admin-table-container">
//             <table className="admin-table">
//               <thead>
//                 <tr>
//                   <th>ID</th>
//                   <th>Name</th>
//                   <th>Email</th>
//                   <th>Phone</th>
//                   <th>Complaints</th>
//                   <th>Joined</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {users.map((u) => (
//                   <tr key={u.id}>
//                     <td>#{u.id}</td>
//                     <td>
//                       <div className="user-info">
//                         {u.profileimg && (
//                           <img
//                             src={`${API_URL}${u.profileimg}`}
//                             alt={u.name}
//                             className="user-avatar-small"
//                             onError={(e) => {
//                               e.target.src = '/Images/user profile img.png';
//                             }}
//                           />
//                         )}
//                         <strong>{u.name}</strong>
//                       </div>
//                     </td>
//                     <td>{u.email}</td>
//                     <td>{u.phone}</td>
//                     <td>
//                       <span className="badge-count">{u.complaint_count || 0}</span>
//                     </td>
//                     <td>{formatDate(u.created_at)}</td>
//                     <td>
//                       <div className="action-buttons">
//                         <button
//                           className="btn-edit"
//                           onClick={() => handleEdit(u)}
//                           title="Edit User"
//                         >
//                           <i className="fas fa-edit"></i>
//                         </button>
//                         <button
//                           className="btn-delete"
//                           onClick={() => handleDelete(u.id, u.name)}
//                           title="Delete User"
//                         >
//                           <i className="fas fa-trash"></i>
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {pagination && pagination.totalPages > 1 && (
//             <div className="pagination">
//               <button
//                 className="btn-pagination"
//                 onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//                 disabled={currentPage === 1}
//               >
//                 <i className="fas fa-chevron-left"></i> Previous
//               </button>
//               <span className="pagination-info">
//                 Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
//               </span>
//               <button
//                 className="btn-pagination"
//                 onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
//                 disabled={currentPage === pagination.totalPages}
//               >
//                 Next <i className="fas fa-chevron-right"></i>
//               </button>
//             </div>
//           )}
//         </>
//       )}

//       {showModal && editingUser && (
//         <div className="modal-overlay" onClick={() => setShowModal(false)}>
//           <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//             <div className="modal-header">
//               <h2>Edit User #{editingUser.id}</h2>
//               <button className="btn-close" onClick={() => setShowModal(false)}>
//                 <i className="fas fa-times"></i>
//               </button>
//             </div>
//             <form className="modal-body" onSubmit={handleUpdate}>
//               <div className="form-group">
//                 <label htmlFor="edit-name">Name:</label>
//                 <input
//                   id="edit-name"
//                   type="text"
//                   value={formData.name}
//                   onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                   required
//                   className="form-input"
//                 />
//               </div>
//               <div className="form-group">
//                 <label htmlFor="edit-email">Email:</label>
//                 <input
//                   id="edit-email"
//                   type="email"
//                   value={formData.email}
//                   onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                   required
//                   className="form-input"
//                 />
//               </div>
//               <div className="form-group">
//                 <label htmlFor="edit-phone">Phone:</label>
//                 <input
//                   id="edit-phone"
//                   type="tel"
//                   value={formData.phone}
//                   onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
//                   required
//                   className="form-input"
//                 />
//               </div>
//               <div className="modal-actions">
//                 <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
//                   Cancel
//                 </button>
//                 <button type="submit" className="btn-save">
//                   <i className="fas fa-save"></i> Save Changes
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default AdminUsers;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser } from '../utils/auth.js';
import '../styles/AdminPanel.css';

function AdminUsers() {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [editingUser, setEditingUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [formerrors, setformErrors] = useState({
        nameErr: '',
        emailErr: '',
        phoneErr: '',
      })

  /* ================= FETCH USERS ================= */

  const fetchUsers = async (signal) => {
    const admin = getStoredUser();
    if (!admin) return; 

    try {
      setLoading(true);
      setError('');

      const url =
        `${API_URL}/api/admin/users?page=${currentPage}&limit=10&userId=${admin.id}` +
        (searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : '');

      const response = await fetch(url, { signal });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch users');
      }

      setUsers(data.users || []);
      setPagination(data.pagination);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Error fetching users:', err);
        setError('Unable to connect to server. Please try again later.');
        setUsers([]);
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================= AUTH + PAGINATION ================= */

  useEffect(() => {
    const admin = getStoredUser();

    if (!admin) {
      navigate('/Login', { state: { from: '/Admin/Users' }, replace: true });
      return;
    }

    if (admin.role !== 'ADMIN') {
      alert('Access denied. Admin privileges required.');
      navigate('/', { replace: true });
      return;
    }

    const controller = new AbortController();
    fetchUsers(controller.signal);

    return () => controller.abort();
  }, [navigate, currentPage]);

  /* ================= DEBOUNCED SEARCH ================= */

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  /* ================= ACTION HANDLERS ================= */

  const handleEdit = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
    });
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    const admin = getStoredUser();
    if(!validateForm()) return;
    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${editingUser.id}?userId=${admin.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Failed to update user');
        return;
      }

      setShowModal(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Unable to update user. Please try again.');
    }
  };

  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
      return;
    }

    const admin = getStoredUser();

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}?userId=${admin.id}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(data.message || 'Failed to delete user');
        return;
      }

      fetchUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Unable to delete user. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  /* ================= Handle Change function ================= */


  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    const errorKeyMap = {
      name: 'nameErr',
      email: 'emailErr',
      phone: 'phoneErr'
    }
    const errorKey = errorKeyMap[name]
    if (errorKey && formerrors[errorKey]) {
      setformErrors(prev => ({
        ...prev,
        [errorKey]: ''
      }))
    }
  }

  /* ================= EDIT Modal Validation ================= */

  const validateForm = () => {
    let isValid = true
    const newErrors = {
      nameErr: '',
      emailErr: '',
      phoneErr: ''
    }

    // Name validation
    if (formData.name === '') {
      newErrors.nameErr = 'Please Enter Your Name'
      isValid = false
    } else {
      const nameRegex = /^[a-zA-Z0-9\s]+$/
      if (!nameRegex.test(formData.name)) {
        newErrors.nameErr = 'Please Enter a Valid Name (letters and spaces only)'
        isValid = false
      }
    }

    // Email validation
    if (formData.email === '') {
      newErrors.emailErr = 'Please Enter Your Email'
      isValid = false
    } else {
      const emailRegex = /^\S+@\S+\.\S+$/
      if (!emailRegex.test(formData.email)) {
        newErrors.emailErr = 'Please Enter a Valid Email Address'
        isValid = false
      }
    }

    // Phone validation
    if (formData.phone === '') {
      newErrors.phoneErr = 'Please Enter Your Mobile Number'
      isValid = false
    } else {
      const phoneRegex = /^[1-9]\d{9}$/
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phoneErr = 'Please Enter a Valid Mobile Number (10 digits)'
        isValid = false
      }
    }
    setformErrors(newErrors)
    return isValid
  }

  /* ================= UI ================= */

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1><i className="fas fa-users"></i> Manage Users</h1>
        <div className="admin-nav">
          <button className="btn-nav" onClick={() => navigate('/Admin/RegisterOfficials')}>
            <i className="fas fa-user-plus me-2"></i> Register Officials
          </button>
          <button className="btn-nav" onClick={() => navigate('/Admin/Complaints')}>
            <i className="fas fa-clipboard-list"></i> Manage Complaints
          </button>
          <button className="btn-nav" onClick={() => navigate('/Admin')}>
            <i className="fas fa-tachometer-alt"></i> Dashboard
          </button>
        </div>
      </div>

      <div className="admin-filters">
        <div className="filter-group">
          <label>Search Users:</label>
          <input
            type="text"
            placeholder="Search by name, email, phone, or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="filter-input"
          />
        </div>
        <button className="btn-refresh" onClick={() => fetchUsers()}>
          <i class="fa-solid fa-magnifying-glass"></i> Search
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      ) : error ? (
        <div className="error-container">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
          <button className="btn-retry" onClick={() => fetchUsers()}>
            <i className="fas fa-rotate-right"></i> Retry
          </button>
        </div>
      ) : users.length === 0 ? (
        <div className="empty-container">
          <i className="fas fa-users"></i>
          <h2>No Users Found</h2>
        </div>
      ) : (
        <>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Complaints</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-info">
                        {u.profileimg && (
                          <img
                            src={`${API_URL}${u.profileimg}`}
                            alt={u.name}
                            className="user-avatar-small"
                            onError={(e) => {
                              e.target.src = '/Images/user profile img.png';
                            }}
                          />
                        )}
                        <strong>{u.name}</strong>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>{u.role}</td>
                    <td>
                      <span className="badge-count">{u.complaint_count || 0}</span>
                    </td>
                    <td>{formatDate(u.created_at)}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-edit" onClick={() => handleEdit(u)}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button className="btn-delete" onClick={() => handleDelete(u.id, u.name)}>
                          <i className="fas fa-trash"></i>
                        </button>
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
                Page {pagination.page} of {pagination.totalPages}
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

      {showModal && editingUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit User #{editingUser.id}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form className="modal-body" onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  value={formData.name}
                  //onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  onChange={handleChange}
                  name="name"
                  className="form-input"
                  required
                />
              </div>
              {formerrors.nameErr && (
              <div style={{ color: 'red', fontSize: '14px', marginTop: '-20px', marginBottom: '10px' }}>
                {formerrors.nameErr}
              </div>
            )}
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={formData.email}
                  //onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  name="email"
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>
              {formerrors.emailErr && (
              <div style={{ color: 'red', fontSize: '14px', marginTop: '-20px', marginBottom: '10px' }}>
                {formerrors.emailErr}
              </div>
            )}
              <div className="form-group">
                <label>Phone:</label>
                <input
                  type="tel"
                  value={formData.phone}
                  //onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  name="phone"
                  onChange={handleChange}
                  className="form-input"
                  required
                />
              </div>
              {formerrors.phoneErr && (
              <div style={{ color: 'red', fontSize: '14px', marginTop: '-20px', marginBottom: '10px' }}>
                {formerrors.phoneErr}
              </div>
            )}
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  <i className="fas fa-save"></i> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
