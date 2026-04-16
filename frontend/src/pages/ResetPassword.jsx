import React, {useEffect, useState} from 'react'
import "../styles/ResetPassword.css";
import { useLocation, useNavigate } from 'react-router-dom';


function ResetPassword() {
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState("");
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [resetToken, setresetToken] = useState("");
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const token = queryParams.get("token");
        if (token) {
            setresetToken(token);
            //console.log("Reset token:", resetToken);
            console.log("Decoded reset token:", token);
        }else{
            alert("Invalid or missing reset token. Please request a new password reset.");
        }
    }, [location.search]);

    const [errors, setErrors] = useState({
        passwordErr: '',
        confirmPasswordErr: '',
      })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
        ...prev,
        [name]: value,
        }));
        
        const errorKeyMap = {
            password: 'passwordErr',
            confirmPassword: 'confirmPasswordErr',
         }
        const errorKey = errorKeyMap[name]
        if (errorKey && errors[errorKey]) {
            setErrors(prev => ({
                ...prev,
                [errorKey]: ''
            }))
        }
    };

    const validateForm = () => {
        let isValid = true
        const newErrors = {
            passwordErr: '',
            confirmPasswordErr: '',
        } 

        // Password validation
        if (formData.password === '') {
            newErrors.passwordErr = 'Please Enter Your Password'
            isValid = false
        } else if (formData.password.length < 6) {
            newErrors.passwordErr = 'Password must be at least 6 characters'
            isValid = false
        }

         // Confirm Password validation
        if (formData.confirmPassword === '') {
            newErrors.confirmPasswordErr = 'Please Confirm Your Password'
            isValid = false
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPasswordErr = 'Passwords do not match'
            isValid = false
        }

        setErrors(newErrors)
        return isValid
    }
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");

        if (validateForm()) {
            try {
                const res = await fetch("http://localhost:3000/api/reset-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        password: formData.password,
                        token: resetToken
                    }),
                });
                const data = await res.json().catch(() => null);
                if (!res.ok || !data?.success) {
                    setServerError(
                        data?.message || "Reset password request failed. Please try again.",
                    );
                    return;
                }   
                alert("Password reset successful. Please login with your new password.");
                navigate("/Login");
            } catch (err) {
                setServerError("Unable to connect to server. Please try again later.");
            }
        }
    };
  return (
    <div className="resetpassword-container">
      <div className="reset-shell">
        <div className="reset-form reset-password" id="reset-password-panel">
          <form id="reset-password-form">
            <h1>Reset Password</h1>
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
            
            <div className="reset-input">
               <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter Your New Password"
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
              <div style={{ color: 'red', fontSize: '14px', marginTop: '-20px', marginBottom: '10px' }}>
                {errors.passwordErr}
              </div>
            )}
            <div className="reset-input">
               <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Your New Password"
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
              <div style={{ color: 'red', fontSize: '14px', marginTop: '-20px', marginBottom: '10px' }}>
                {errors.confirmPasswordErr}
              </div>
            )}
            <button type="submit" className="reset-btn" onClick={handleSubmit}>
              Reset Password
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
