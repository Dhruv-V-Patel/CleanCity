import React, { useEffect, useState } from "react";
import "../styles/header.css";
import { Link, useNavigate } from "react-router-dom";
import { clearStoredUser, getStoredUser, subscribeToAuthChanges } from "../utils/auth.js";
import LoginRequiredModal from "./LoginRequiredModal.jsx";

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showLoginRequired, setShowLoginRequired] = useState(false);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    setUser(getStoredUser());
    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      setUser(nextUser);
    });
    return unsubscribe;
  }, []);

  const handleRegComplaint = () => {
    if (!user) {
      setShowLoginRequired(true);
      return;
    }
    navigate("/RegComplaint");
  }

  const handleLogout = () => {
    clearStoredUser();
    setUser(null);
    navigate("/", { replace: true });
  }

  return (
    <>
    <nav class="navbar navbar-expand-lg py-1">
      <div class="container-fluid">
        <div class="heading">
          <a class="navbar-brand" href="#">
             <img src="/Images/logo.png" alt="Logo" /> CleanCity</a> 
        </div>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"
          aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav">
            <li class="nav-item">
              <Link class="nav-link active" aria-current="page" to="/">Home</Link>
            </li>
            {user && user.role === 'ADMIN' ? (
              <li class="nav-item">
                <Link class="nav-link" to="/Admin/Complaints">Manage Complaint</Link>
              </li>
            ) : user && user.role === 'STAFF' ?(
              <li class="nav-item">
                <Link class="nav-link" to="/ManageComplaints">Manage Complaint</Link>
              </li>
            ) : (
              <li class="nav-item">
                <Link class="nav-link" onClick={handleRegComplaint}>Register Complaint</Link>
              </li>
            )}
            {user && user.role !== 'ADMIN' && user.role !== 'STAFF' && (
              <li class="nav-item">
                <Link class="nav-link" to="/ComplaintTracking">Track Complaints</Link>
              </li>
            )}
            <li class="nav-item">
              <Link class="nav-link" to="/InstructiontoComplaint">Instruction to Register</Link>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown"
                aria-expanded="false">
                About
              </a>
              <ul className="dropdown-menu">
                <li><Link className="dropdown-item" to="/About">About Us</Link></li>
                <li><Link className="dropdown-item" to="/Contact">Contact Us</Link></li>
                <li><Link className="dropdown-item" to="/Blog" >Blog</Link></li>
              </ul>
            </li>
          </ul>
          <div class="navbar-buttons">
            {user ? (
              <div class="dropdown">
                <button
                  class="profile-btn dropdown-toggle"
                  type="button"
                  id="profileDropdown"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <img
                    src={
                      user?.profileimg
                        ? `${API_URL}${user.profileimg}`
                        : "/Images/no-image.jpg"
                    }
                    alt="Profile"
                    className="profile-avatar"
                  />
                </button>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                  <li className="dropdown-item-text">
                    <strong>{user.name}</strong>
                    <br />
                    <small>{user.email}</small>
                    {user.role === 'ADMIN' && (
                      <>
                        <br />
                        <span className="badge bg-primary mt-1">Admin</span>
                      </>
                    )}
                    {user.role === 'STAFF' && (
                      <>
                        <br />
                        <span className="badge bg-success mt-1">Staff</span>
                      </>
                    ) }
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => navigate("/Profile")}
                    >
                      <i className="fas fa-user-edit me-2"></i> Edit Profile
                    </button>
                  </li>
                  {user.role === 'ADMIN' && (
                    <>
                      <li><hr className="dropdown-divider" /></li>
                      <li>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate("/Admin")}
                        >
                          <i className="fas fa-tachometer-alt"></i> Dashboard
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate("/Admin/Users")}
                        >
                          <i className="fas fa-users me-2"></i> Manage Users
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate("/Admin/RegisterOfficials")}
                        >
                          <i className="fas fa-user-plus me-2"></i> Register Officials
                        </button>
                      </li>
                    </>
                  )}{user.role === 'STAFF' && (
                    <>
                      <li><hr className="dropdown-divider" /></li>
                      <li>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate("/MunicipalStaff")}
                        >
                          <i className="fas fa-tachometer-alt"></i> Dashboard
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => navigate("/Staff/Users")}
                        >
                          <i className="fas fa-users me-2"></i> User Records
                        </button>
                      </li>
                    </>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button type="button" className="dropdown-item" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt me-2"></i> Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <Link class="btn btn-outline-light me-2" to="/Login">Login</Link>
                <Link class="btn btn-light" to="/Signup">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
    <LoginRequiredModal
      open={showLoginRequired}
      onClose={() => setShowLoginRequired(false)}
      onLogin={() => {
        setShowLoginRequired(false);
        navigate("/Login", { state: { from: "/RegComplaint" } });
      }}
    />
    </>
  );
}

export default Navbar;