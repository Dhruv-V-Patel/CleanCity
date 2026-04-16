import React, { useState } from "react";
import "../styles/LoginSignup.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { setStoredUser } from "../utils/auth.js";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({
    emailErr: "",
    passwordErr: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    const errorKeyMap = {
      email: "emailErr",
      password: "passwordErr",
    };
    const errorKey = errorKeyMap[name];
    if (errorKey && errors[errorKey]) {
      setErrors((prev) => ({
        ...prev,
        [errorKey]: "",
      }));
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      emailErr: "",
      passwordErr: "",
    };

    // Email validation
    if (formData.email === "") {
      newErrors.emailErr = "Please Enter Your Email";
      isValid = false;
    } else {
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.emailErr = "Please Enter a Valid Email Address";
        isValid = false;
      }
    }

    // Password validation
    if (formData.password === "") {
      newErrors.passwordErr = "Please Enter Your Password";
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.passwordErr = "Password must be at least 6 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setServerError("");
      setIsSubmitting(true);

      try {
        const res = await fetch("http://localhost:3000/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) {
          setServerError(data?.message || "Login failed. Please try again.");
          return;
        }

        setStoredUser(data.user);

        // const from = location.state?.from || '/'
        // navigate(from, { replace: true })
        if (data.user.role === "ADMIN") {
          navigate("/Admin", { replace: true });
        } else if (data.user.role === "STAFF") {
          navigate("/MunicipalStaff", { replace: true });
        } else {
          const from = location.state?.from || "/";
          navigate(from, { replace: true });
        }
      } catch (err) {
        setServerError("Unable to connect to server. Please try again later.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-form auth-login" id="auth-login-panel">
          <form id="auth-login-form" onSubmit={handleSubmit}>
            <h1>Login</h1>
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
            <div className="auth-input">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <i className="fa-solid fa-envelope"></i>
            </div>
            {errors.emailErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.emailErr}
              </div>
            )}
            <div className="auth-input">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <i
                className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                onClick={() => setShowPassword(!showPassword)}
                style={{ cursor: "pointer" }}
              ></i>
            </div>
            {errors.passwordErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.passwordErr}
              </div>
            )}
            <div className="auth-forgot-link">
              {/* <a href="#">Forgot Password?</a> */}
              <Link
                to="/ForgotPassword"
                style={{
                  textDecoration: "none",
                  fontWeight: "600",
                }}
              >
                Forgot Password?
              </Link>
            </div>
            <button type="submit" className="auth-btn" disabled={isSubmitting}>
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
            <div className="auth-text" style={{ marginTop: "20px" }}>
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
        <div className="auth-toggle-box">
          <div className="auth-toggle-panel auth-toggle-left">
            <h1>Welcome Back!</h1>
            <p>Enter your credentials to access your account</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
