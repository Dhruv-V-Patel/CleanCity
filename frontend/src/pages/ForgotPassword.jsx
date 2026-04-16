import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [serverError, setServerError] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    try {
      const res = await fetch("http://localhost:3000/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setServerError(
          data?.message || "Forgot password request failed. Please try again.",
        );
        return;
      }
      console.log("Reset link:", data?.resetLink );
      console.log("Error:", data?.message);  
      alert("Reset Password Email sent successfully. Please check your email for the reset link.");
    } catch (err) {
      setServerError("Unable to connect to server. Please try again later.");
    }
  };
  return (
    <div className="forgotpassword-container">
      <div className="forgot-shell">
        <div className="forgot-form forgot-password" id="forgot-password-panel">
          <form id="forgot-password-form">
            <h1>Forgot Password</h1>
            {serverError && (
              <div
                style={{
                  color: "red",
                  fontSize: "15px",
                  marginBottom: "10px",
                  marginTop: "20px",
                }}
              >
                {serverError}
              </div>
            )}
            <div className="forgot-input">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <i className="fa-solid fa-envelope"></i>
            </div>
            <button type="submit" className="forgot-btn" onClick={handleSubmit}>
              Submit
            </button>
            <div className="forgot-text" style={{ marginTop: "20px" }}>
              <p>
                Don't have an account?{" "}
                <Link
                  to="/Signup"
                  style={{
                    color: "#35C055",
                    textDecoration: "none",
                    fontWeight: "600",
                  }}
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
