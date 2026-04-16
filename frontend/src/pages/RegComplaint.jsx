import React, {useEffect, useRef, useState} from 'react'
import '../styles/Complaint.css'
import {useNavigate} from "react-router-dom";
import { getStoredUser } from '../utils/auth.js'

function RegComplaint() {
    const inputref = useRef(null);
    const [images, setImages] = useState([]);
    const [user, setUser] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

    useEffect(() => {
        const u = getStoredUser();
        if (!u) {
            navigate("/Login", { state: { from: "/RegComplaint" }, replace: true });
            return;
        }
        setUser(u);
    }, [navigate]);

    const handleImageClick = () => {
        inputref.current.click();
    };

    const handleImageChange = (event) => {
        const files = Array.from(event.target.files);
        // setImages();
        console.log(files);
        document.getElementById("num-of-files").textContent = `${files.length} file(s) selected`;
        const length = files.length;
        if (length < 2) {
            alert("Please upload minimum 2 photos.");   
            document.getElementById("num-of-files").textContent = `No Files Chosen`;
            return;
        }
        for(let f of files){
            if(f.size > 2 * 1024 * 1024){
                alert("Each file size should be less than 2MB.");
                document.getElementById("num-of-files").textContent = `No Files Chosen`;
                return;
            }
        }    
        setImages(files);
    }

    const ValidateForm = (e) => {
        e.preventDefault(); 
        e.stopPropagation();
        
        const form = document.getElementById("complaintForm");
        
        // Get form values
        const name = document.getElementById("Name").value.trim();
        const email = document.getElementById("Email").value.trim();
        const phone = document.getElementById("Phone").value.trim();
        const wasteType = document.getElementById("Type").value;
        const location = document.getElementById("Location").value.trim();
        const city = document.getElementById("City").value.trim();
        const pincode = document.getElementById("Pincode").value.trim();
        const district = document.getElementById("District").value;
        
        // Validation errors array
        const errors = [];
        
        // Validate Name
        if (!name) {
            errors.push("• Full Name is required.");
        } else if (name.length < 2) {
            errors.push("• Full Name must be at least 2 characters long.");
        } else if (!/^[a-zA-Z\s]+$/.test(name)) {
            errors.push("• Full Name should contain only letters and spaces.");
        }
        
        // Validate Email
        if (!email) {
            errors.push("• Email Address is required.");
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                errors.push("• Please enter a valid email address.");
            }
        }
        
        // Validate Phone
        if (!phone) {
            errors.push("• Phone Number is required.");
        } else if (!/^[0-9]{10}$/.test(phone)) {
            errors.push("• Phone Number must be exactly 10 digits.");
        }
        
        // Validate Waste Type
        if (!wasteType) {
            errors.push("• Please select a Waste Type.");
        }
        
        // Validate Location
        if (!location) {
            errors.push("• Location is required.");
        } else if (location.length < 5) {
            errors.push("• Location must be at least 5 characters long.");
        }
        
        // Validate City
        if (!city) {
            errors.push("• City is required.");
        } else if (city.length < 2) {
            errors.push("• City must be at least 2 characters long.");
        } else if (!/^[a-zA-Z\s]+$/.test(city)) {
            errors.push("• City should contain only letters and spaces.");
        }
        
        // Validate Pincode
        if (!pincode) {
            errors.push("• Pincode is required.");
        } else if (!/^[0-9]{6}$/.test(pincode)) {
            errors.push("• Pincode must be exactly 6 digits.");
        }
        
        // Validate District
        if (!district) {
            errors.push("• Please select a District.");
        }
        
        // Validate Images
        if (!images || images.length < 2) {
            errors.push("• Please upload at least 2 photos.");
        } else {
            // Check file sizes and types
            for (let i = 0; i < images.length; i++) {
                const file = images[i];
                if (file.size > 2 * 1024 * 1024) {
                    errors.push(`• File "${file.name}" exceeds 2MB size limit.`);
                }
                const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
                if (!validTypes.includes(file.type)) {
                    errors.push(`• File "${file.name}" is not a valid image format (JPG, PNG, JPEG only).`);
                }
            }
        }
        
        // If there are validation errors, display them
        if (errors.length > 0) {
            const errorMessage = "VALIDATION ERRORS:\n\n" + errors.join("\n");
            console.log("Validation Errors:", errors);
            alert(errorMessage);
            return false;
        }
        
        // If all validations pass, submit the form
        submitComplaint(name, email, phone, wasteType, location, city, pincode, district);
        return false; // Prevent default form submission
    }

    const submitComplaint = async (name, email, phone, wasteType, location, city, pincode, district) => {
        if (!user || !user.id) {
            alert("User not found. Please login again.");
            navigate("/Login");
            return;
        }

        setSubmitting(true);
        
        try {
            const formData = new FormData();
            formData.append("userId", user.id);
            formData.append("name", name);
            formData.append("email", email);
            formData.append("phone", phone);
            formData.append("wasteType", wasteType);
            formData.append("location", location);
            formData.append("city", city);
            formData.append("pincode", pincode);
            formData.append("district", district);
            
            // Append all images
            images.forEach((image) => {
                formData.append("images", image);
            });

            const response = await fetch(`${API_URL}/api/complaints`, {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to submit complaint");
            }

            alert("Complaint submitted successfully!");
            const form = document.getElementById("complaintForm");
            if (form) form.reset();
            setImages([]);
            document.getElementById("num-of-files").textContent = `No Files Chosen`;
            
            // Optionally navigate to tracking page
            setTimeout(() => {
                navigate("/ComplaintTracking");
            }, 1000);
        } catch (error) {
            console.error("Error submitting complaint:", error);
            alert(`Error: ${error.message || "Failed to submit complaint. Please try again."}`);
        } finally {
            setSubmitting(false);
        }
    }    

    const handleGoBack = () => {
        navigate("/"); // Navigate to the previous page
    }

    
    return (
        <>
        <div className="complaint-container">
        <div className="form-card">
            <h2><i className="fas fa-clipboard-list"></i> Complaint Registration Form</h2>
            
            {/* <form id="complaintForm" onSubmit={ValidateForm} noValidate> */}
            <form id="complaintForm" onSubmit={ValidateForm} >
                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="Name">
                                <i className="fas fa-user"></i> Full Name <span className="required-field">*</span>
                            </label>
                            <input type="text" className="form-control" id="Name" name="Name" defaultValue={user?.name || ''} required />
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="Email">
                                <i className="fas fa-envelope"></i> Email Address <span className="required-field">*</span>
                            </label>
                            <input type="email" className="form-control" id="Email" name="Email" defaultValue={user?.email || ''} required />
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="Phone">
                                <i className="fas fa-phone"></i> Phone Number <span className="required-field">*</span>
                            </label>
                            <input type="tel" className="form-control" id="Phone" name="Phone" 
                                   pattern="[0-9]{10}" maxLength="10" defaultValue={user?.phone || ''} required />
                            <small className="help-text">Enter 10-digit phone number</small>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="Type">
                                <i className="fas fa-trash-alt"></i> Waste Type <span className="required-field">*</span>
                            </label>
                            <select className="form-control" id="Type" name="Type" required>
                                <option value="">-- Select Waste Type --</option>
                                <option value="Solid Waste">Solid Waste</option>
                                <option value="E-Waste">E-Waste</option>
                                <option value="Organic Waste">Organic Waste</option>
                                <option value="Recyclable Waste">Recyclable Waste</option>
                                <option value="Hazardous Waste">Hazardous Waste</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="Location">
                                <i className="fas fa-map-marker-alt"></i> Location <span className="required-field">*</span>
                            </label>
                            <input type="text" className="form-control" id="Location" name="Location" 
                                   placeholder="Street address, landmark, etc." required />
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="City">
                                <i className="fas fa-city"></i> City <span className="required-field">*</span>
                            </label>
                            <input type="text" className="form-control" id="City" name="City" required />
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="Pincode">
                                <i className="fas fa-map-pin"></i> Pincode <span className="required-field">*</span>
                            </label>
                            <input type="text" className="form-control" id="Pincode" name="Pincode" 
                                   pattern="[0-9]{6}" maxLength="6" required />
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="District">
                                <i className="fas fa-map"></i> District <span className="required-field">*</span>
                            </label>
                            <select className="form-control" id="District" name="District" required>
                                <option value="">-- Select District --</option>
                                <option value="ahmedabad">Ahmedabad</option>
                                <option value="amreli">Amreli</option>
                                <option value="anand">Anand</option>
                                <option value="aravalli">Aravalli</option>
                                <option value="banaskantha">Banaskantha</option>
                                <option value="bharuch">Bharuch</option>
                                <option value="bhavnagar">Bhavnagar</option>
                                <option value="botad">Botad</option>
                                <option value="chhotaudepur">Chhota Udepur</option>
                                <option value="dahod">Dahod</option>
                                <option value="dang">Dang</option>
                                <option value="devbhoomidwarka">Devbhoomi Dwarka</option>
                                <option value="gandhinagar">Gandhinagar</option>
                                <option value="gir-somnath">Gir Somnath</option>
                                <option value="jamnagar">Jamnagar</option>
                                <option value="junagadh">Junagadh</option>
                                <option value="kachchh">Kachchh</option>
                                <option value="kheda">Kheda</option>
                                <option value="mahisagar">Mahisagar</option>
                                <option value="mehsana">Mehsana</option>
                                <option value="morbi">Morbi</option>
                                <option value="narmada">Narmada</option>
                                <option value="navsari">Navsari</option>
                                <option value="panchmahal">Panchmahal</option>
                                <option value="patan">Patan</option>
                                <option value="porbandar">Porbandar</option>
                                <option value="rajkot">Rajkot</option>
                                <option value="sabarkantha">Sabarkantha</option>
                                <option value="surat">Surat</option>
                                <option value="surendranagar">Surendranagar</option>
                                <option value="tapi">Tapi</option>
                                <option value="vadodara">Vadodara</option>
                                <option value="valsad">Valsad</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="input-file">
                        <i className="fas fa-images"></i> Upload Photos <span className="required-field">*</span>
                    </label>
                    <div className="file-upload-container" onClick={handleImageClick}>
                        <label htmlFor="input-file" className="file-upload-label">
                            <i className="fas fa-cloud-upload-alt"></i>
                            <span>Click to upload or drag and drop</span>
                            <p>Upload minimum 2 photos (JPG, PNG, JPEG format)</p>
                        </label>
                        <input type="file" accept="image/*" id="input-file" name="my_image[]" ref={inputref} onChange={handleImageChange} multiple required />
                        <p id="num-of-files">No Files Chosen</p>
                        <div id="images">
                            {images && images.map((image, index) => (
                                <figure key={index}>
                                    <img src={URL.createObjectURL(image)} alt={`upload-${index}`} className="uploaded-image" />
                                    <figcaption> {image.name}</figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="button-group">
                    <button type="button" className="btn btn-back" onClick={handleGoBack}>
                        <i className="fas fa-arrow-left"></i> Back
                    </button>
                    <button type="submit" className="btn btn-submit" disabled={submitting}>
                        <i className="fas fa-paper-plane"></i> {submitting ? "Submitting..." : "Submit Complaint"}
                    </button>
                </div>
            </form>
        </div>
        </div>
    </>
  )
}
export default RegComplaint
