import React, { useState } from "react";
import "../styles/LoginSignup.css";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    city: "",
    pincode: "",
  });
  const [errors, setErrors] = useState({
    nameErr: "",
    emailErr: "",
    phoneErr: "",
    passwordErr: "",
    confirmPasswordErr: "",
    cityErr: "",
    pincodeErr: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    const errorKeyMap = {
      name: "nameErr",
      email: "emailErr",
      phone: "phoneErr",
      password: "passwordErr",
      confirmPassword: "confirmPasswordErr",
      city: "cityErr",
      pincode: "pincodeErr",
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
      nameErr: "",
      emailErr: "",
      phoneErr: "",
      passwordErr: "",
      confirmPasswordErr: "",
      cityErr: "",
      pincodeErr: "",
    };

    // Name validation
    if (formData.name === "") {
      newErrors.nameErr = "Please Enter Your Name";
      isValid = false;
    } else {
      const nameRegex = /^[a-zA-Z\s]+$/;
      if (!nameRegex.test(formData.name)) {
        newErrors.nameErr = "Please Enter a Valid Name";
        isValid = false;
      }
    }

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

    // Phone validation
    if (formData.phone === "") {
      newErrors.phoneErr = "Please Enter Your Mobile Number";
      isValid = false;
    } else {
      const phoneRegex = /^[1-9]\d{9}$/;
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phoneErr = "Please Enter a Valid Mobile Number (10 digits)";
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

    // Confirm Password validation
    if (formData.confirmPassword === "") {
      newErrors.confirmPasswordErr = "Please Confirm Your Password";
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPasswordErr = "Passwords do not match";
      isValid = false;
    }

    // City validation
    if (formData.city === "") {
      newErrors.cityErr = "Please Enter Your City";
      isValid = false;
    } else {
      const cityRegex = /^[a-zA-Z\s]+$/;
      if (!cityRegex.test(formData.city)) {
        newErrors.cityErr = "Please Enter a Valid City Name";
        isValid = false;
      }
    }

    // Pincode validation
    if (formData.pincode === "") {
      newErrors.pincodeErr = "Please Enter Your Pincode";
      isValid = false;
    } else {
      const pincodeRegex = /^\d{6}$/;
      if (!pincodeRegex.test(formData.pincode)) {
        newErrors.pincodeErr = "Please Enter a Valid Pincode (6 digits)";
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (validateForm()) {
      setIsLoading(true);

      try {
        const response = await fetch(`${API_URL}/api/signup`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
            city: formData.city,
            pincode: formData.pincode,
          }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          alert("Account created successfully!");
          navigate("/Login");
        } else {
          // Handle specific error messages from server
          if (data.message === "Email already registered") {
            setErrors((prev) => ({
              ...prev,
              emailErr: "This email is already registered",
            }));
          } else if (data.message === "Phone number already registered") {
            setErrors((prev) => ({
              ...prev,
              phoneErr: "This phone number is already registered",
            }));
          } else {
            setSubmitError(
              data.message || "Failed to create account. Please try again.",
            );
          }
        }
      } catch (error) {
        console.error("Signup error:", error);
        setSubmitError(
          "Network error. Please check your connection and try again.",
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell auth-active" id="auth-signup-shell">
        <div className="auth-form auth-register" id="auth-signup-panel">
          <form id="auth-signup-form" onSubmit={handleSubmit}>
            <h1>Create Account</h1>
            <div className="auth-input">
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <i className="fa-solid fa-user"></i>
            </div>
            {errors.nameErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.nameErr}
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
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                maxLength="10"
                required
              />
              <i className="fa-solid fa-phone"></i>
            </div>
            {errors.phoneErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.phoneErr}
              </div>
            )}
            <div className="auth-input">
              <input
                type="text"
                name="city"
                placeholder="City"
                value={formData.city}
                onChange={handleChange}
                required
              />
              <i className="fa-solid fa-city"></i>
            </div>
            {errors.cityErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.cityErr}
              </div>
            )}
            <div className="auth-input">
              <input
                type="text"
                name="pincode"
                placeholder="Pincode"
                value={formData.pincode}
                onChange={handleChange}
                maxLength="6"
                required
              />
              <i className="fa-solid fa-map-pin"></i>
            </div>
            {errors.pincodeErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.pincodeErr}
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
            <div className="auth-input">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <i
                className={`fa-solid ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{ cursor: "pointer" }}
              ></i>
            </div>
            {errors.confirmPasswordErr && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "-20px",
                  marginBottom: "10px",
                }}
              >
                {errors.confirmPasswordErr}
              </div>
            )}
            {submitError && (
              <div
                style={{
                  color: "red",
                  fontSize: "14px",
                  marginTop: "10px",
                  marginBottom: "10px",
                  textAlign: "center",
                }}
              >
                {submitError}
              </div>
            )}
            <button
              type="submit"
              className="auth-btn"
              disabled={isLoading}
              style={{
                opacity: isLoading ? 0.7 : 1,
                cursor: isLoading ? "not-allowed" : "pointer",
              }}
            >
              {isLoading ? "Creating Account..." : "Sign Up"}
            </button>
            <div className="auth-text" style={{ marginTop: "20px" }}>
              <p>
                Already have an account?{" "}
                <Link
                  to="/Login"
                  style={{
                    color: "#35C055",
                    textDecoration: "none",
                    fontWeight: "600",
                  }}
                >
                  Login
                </Link>
              </p>
            </div>
          </form>
        </div>
        <div className="auth-toggle-box">
          <div className="auth-toggle-panel auth-toggle-right">
            <h1>Welcome!</h1>
            <p>Create an account to get started with CleanCity</p>
            <div className="auth-text" style={{ marginTop: "20px" }}>
              <p>
                Already have an account?{" "}
                <Link
                  to="/Login"
                  style={{
                    color: "#FFF",
                    textDecoration: "none",
                    fontWeight: "600",
                  }}
                >
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
