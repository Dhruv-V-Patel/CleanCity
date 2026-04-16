import React, { useEffect, useState } from "react";
import "../styles/Profile.css";
import { getStoredUser, setStoredUser } from "../utils/auth.js";
import { useLocation, useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const stored = getStoredUser();

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const [formData, setFormData] = useState({
    name: stored?.name || "",
    email: stored?.email || "",
    phone: stored?.phone || "",
    profileimg: stored?.profileimg || "",
  });
  const [errors, setErrors] = useState({ name: "", phone: "" });
  const [serverError, setServerError] = useState("");
  const [serverSuccess, setServerSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(
    stored?.profileimg ? `${API_URL}${stored.profileimg}` : ""
  );
  const [avatarFileError, setAvatarFileError] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordServerError, setPasswordServerError] = useState("");
  const [passwordServerSuccess, setPasswordServerSuccess] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (!stored?.id) {
      navigate("/Login", { replace: true, state: { from: location.pathname } });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/api/users/${stored.id}`);
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) return;
        if (cancelled) return;
        setFormData({
          name: data.user?.name || "",
          email: data.user?.email || "",
          phone: data.user?.phone || "",
          profileimg: data.user?.profileimg || "",
        });
        setAvatarPreview(data.user?.profileimg ? `${API_URL}${data.user.profileimg}` : "");
        // Preserve role from stored user if not in API response
        const updatedUser = { ...data.user, role: data.user?.role || stored?.role };
        setStoredUser(updatedUser);
      } catch {
        // ignore initial fetch failures (still allow edit with stored values)
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [API_URL, location.pathname, navigate, stored?.id]);

  const validate = () => {
    const next = { name: "", phone: "" };
    let ok = true;

    // Validate Name
    const name = formData.name.trim();
    if (!name) {
      next.name = "Please enter your name";
      ok = false;
    } else if (name.length < 2) {
      next.name = "Name must be at least 2 characters long";
      ok = false;
    } else if (!/^[a-zA-Z\s]+$/.test(name)) {
      next.name = "Name should contain only letters and spaces";
      ok = false;
    }

    // Validate Phone
    const phoneRegex = /^[1-9]\d{9}$/;
    if (!formData.phone.trim()) {
      next.phone = "Please enter your phone number";
      ok = false;
    } else if (!phoneRegex.test(formData.phone.trim())) {
      next.phone = "Please enter a valid mobile number (10 digits)";
      ok = false;
    }

    setErrors(next);
    return ok;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
    if (serverError) setServerError("");
    if (serverSuccess) setServerSuccess("");
  };

  const onPasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((p) => ({ ...p, [name]: value }));
    if (passwordErrors[name]) setPasswordErrors((p) => ({ ...p, [name]: "" }));
    if (passwordServerError) setPasswordServerError("");
    if (passwordServerSuccess) setPasswordServerSuccess("");
  };

  const validatePassword = () => {
    const next = { currentPassword: "", newPassword: "", confirmPassword: "" };
    let ok = true;

    if (!passwordData.currentPassword.trim()) {
      next.currentPassword = "Please enter your current password";
      ok = false;
    }

    if (!passwordData.newPassword.trim()) {
      next.newPassword = "Please enter a new password";
      ok = false;
    } else if (passwordData.newPassword.length < 6) {
      next.newPassword = "Password must be at least 6 characters long";
      ok = false;
    }

    if (!passwordData.confirmPassword.trim()) {
      next.confirmPassword = "Please confirm your new password";
      ok = false;
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      next.confirmPassword = "Passwords do not match";
      ok = false;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      next.newPassword = "New password must be different from current password";
      ok = false;
    }

    setPasswordErrors(next);
    return ok;
  };

  const onSubmitPassword = async (e) => {
    e.preventDefault();
    if (!stored?.id) return;
    if (!validatePassword()) return;

    setChangingPassword(true);
    setPasswordServerError("");
    setPasswordServerSuccess("");
    try {
      const res = await fetch(`${API_URL}/api/users/${stored.id}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword.trim(),
          newPassword: passwordData.newPassword.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setPasswordServerError(data?.message || "Failed to change password. Please try again.");
        return;
      }
      setPasswordServerSuccess("Password changed successfully.");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch {
      setPasswordServerError("Unable to connect to server. Please try again later.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !stored?.id) return;

    setAvatarFileError("");

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setAvatarFileError("Please upload a JPG, PNG, or WEBP image.");
      return;
    }
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      setAvatarFileError("Image must be smaller than 2MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setAvatarUploading(true);
    try {
      const form = new FormData();
      form.append("avatar", file);
      const res = await fetch(`${API_URL}/api/users/${stored.id}/avatar`, {
        method: "PUT",
        body: form,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setAvatarFileError(data?.message || "Failed to upload avatar. Please try again.");
        return;
      }
      // Preserve role from stored user if not in API response
      const updatedUser = { ...data.user, role: data.user?.role || stored?.role };
      setStoredUser(updatedUser);
      setFormData((prev) => ({
        ...prev,
        profileimg: data.user?.profileimg || "",
      }));
      setAvatarPreview(data.user?.profileimg ? `${API_URL}${data.user.profileimg}` : "");
    } catch {
      setAvatarFileError("Unable to upload image. Please try again.");
    } finally {
      setAvatarUploading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!stored?.id) return;
    if (!validate()) return;

    setSaving(true);
    setServerError("");
    setServerSuccess("");
    try {
      const res = await fetch(`${API_URL}/api/users/${stored.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setServerError(data?.message || "Failed to update profile. Please try again.");
        return;
      }
      // Preserve role from stored user if not in API response
      const updatedUser = { ...data.user, role: data.user?.role || stored?.role };
      setStoredUser(updatedUser);
      setFormData({
        name: data.user?.name || "",
        email: data.user?.email || "",
        phone: data.user?.phone || "",
        profileimg: data.user?.profileimg || "",
      });
      setAvatarPreview(data.user?.profileimg ? `${API_URL}${data.user.profileimg}` : "");
      setServerSuccess("Profile updated successfully.");
    } catch {
      setServerError("Unable to connect to server. Please try again later.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <div>
            <p className="profile-kicker">Account</p>
            <h1>Edit Profile</h1>
            <p>Keep your contact details and avatar up to date.</p>
          </div>
          <div className="profile-header-actions">
            <button
              type="button"
              className="profile-btn profile-btn--ghost"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              Back
            </button>
          </div>
        </div>

        {loading ? (
          <div className="profile-loading">Loading...</div>
        ) : (
          <form className="profile-form" onSubmit={onSubmit}>
            {serverError && <div className="profile-alert profile-alert--error">{serverError}</div>}
            {serverSuccess && <div className="profile-alert profile-alert--success">{serverSuccess}</div>}

            <div className="profile-main-row">
              <div className="profile-avatar-card">
                <div className="profile-avatar-section">
                  <div className="profile-avatar-preview">
                    <img
                      src={
                        avatarPreview && stored?.id
                          ? avatarPreview
                          : "/Images/no-image.jpg"
                      }
                      alt="Profile avatar"
                    />
                  </div>
                  <div className="profile-avatar-input">
                    <span>Profile Image</span>
                    <label className="profile-upload-btn">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleAvatarChange}
                        disabled={avatarUploading}
                      />
                      {avatarUploading ? "Uploading..." : "Choose Image"}
                    </label>
                    <small className="profile-help">
                      Square image, max size 2MB. Supported: JPG, PNG, WEBP.
                    </small>
                    {avatarFileError && (
                      <small className="profile-error">{avatarFileError}</small>
                    )}
                  </div>
                </div>
                <div className="profile-avatar-meta">
                  <div>
                    <p className="profile-meta-label">Display Name</p>
                    <p className="profile-meta-value">{formData.name || "Not set"}</p>
                  </div>
                  <div>
                    <p className="profile-meta-label">Email</p>
                    <p className="profile-meta-value">{formData.email || "Not set"}</p>
                  </div>
                </div>
              </div>

              <div className="profile-main-fields">
                <div className="profile-section-title">
                  <h3>Contact Details</h3>
                  <p>These are used for account updates.</p>
                </div>

                <label className="profile-field">
                  <span>Full Name</span>
                  <input name="name" value={formData.name} onChange={onChange} placeholder="Full Name" />
                  {errors.name && <small className="profile-error">{errors.name}</small>}
                </label>

                <label className="profile-field">
                  <span>Email</span>
                  <input name="email" value={formData.email} disabled />
                  <small className="profile-help">Email can’t be changed right now.</small>
                </label>

                <label className="profile-field">
                  <span>Phone</span>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={onChange}
                    placeholder="Phone Number"
                    maxLength={10}
                  />
                  {errors.phone && <small className="profile-error">{errors.phone}</small>}
                </label>

                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-btn profile-btn--ghost"
                    onClick={() => navigate(-1)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="profile-btn profile-btn--primary" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Change Password Section */}
        {!loading && (
          <div className="profile-password-section">
            <form className="profile-form" onSubmit={onSubmitPassword}>
              <div className="profile-section-title">
                <h3><i className="fas fa-lock me-2"></i>Change Password</h3>
                <p>Update your account password to keep it secure.</p>
              </div>

              {passwordServerError && (
                <div className="profile-alert profile-alert--error">{passwordServerError}</div>
              )}
              {passwordServerSuccess && (
                <div className="profile-alert profile-alert--success">{passwordServerSuccess}</div>
              )}

              <label className="profile-field">
                <span>Current Password</span>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={onPasswordChange}
                  placeholder="Enter current password"
                />
                {passwordErrors.currentPassword && (
                  <small className="profile-error">{passwordErrors.currentPassword}</small>
                )}
              </label>

              <label className="profile-field">
                <span>New Password</span>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={onPasswordChange}
                  placeholder="Enter new password (min 6 characters)"
                />
                {passwordErrors.newPassword && (
                  <small className="profile-error">{passwordErrors.newPassword}</small>
                )}
                <small className="profile-help">Password must be at least 6 characters long.</small>
              </label>

              <label className="profile-field">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={onPasswordChange}
                  placeholder="Confirm new password"
                />
                {passwordErrors.confirmPassword && (
                  <small className="profile-error">{passwordErrors.confirmPassword}</small>
                )}
              </label>

              <div className="profile-actions">
                <button
                  type="button"
                  className="profile-btn profile-btn--ghost"
                  onClick={() => {
                    setPasswordData({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setPasswordErrors({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setPasswordServerError("");
                    setPasswordServerSuccess("");
                  }}
                  disabled={changingPassword}
                >
                  Clear
                </button>
                <button
                  type="submit"
                  className="profile-btn profile-btn--primary"
                  disabled={changingPassword}
                >
                  {changingPassword ? "Changing..." : "Change Password"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;

