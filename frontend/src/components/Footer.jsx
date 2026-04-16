import React from 'react';
import '../styles/Footer.css';
import { Link } from "react-router-dom";


function Footer() {
  return (
    <footer>
        <div className="footer-container">
            <div className="footer-content">
                <div className="footer-section">
                    <h3>About CleanCity</h3>
                    <p>CleanCity is a comprehensive platform designed to enhance urban cleanliness by enabling users to submit garbage collection requests directly to the municipal office.</p>
                    <div class="social-links">
                        <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
                        <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                        <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                        <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                    </div>
                </div>

                <div className="footer-section">
                    <h3>Quick Links</h3>
                    <ul>
                        <li><Link to="/"><i className="fas fa-home"></i> Home</Link></li>
                        <li><Link to="/RegComplaint"><i className="fas fa-clipboard-list"></i> Register Complaint</Link></li>
                        <li><Link to="/About"><i className="fas fa-info-circle"></i> About Us</Link></li>
                        <li><Link to="/Contact"><i className="fas fa-envelope"></i> Contact Us</Link></li>
                        <li><Link to="/Blog"><i className="fas fa-blog"></i> Blog</Link></li>
                        <li><Link to="/InstructiontoComplaint"><i className="fas fa-book"></i> Instructions</Link></li>
                    </ul>
                </div>
                    
               {/* <div className="footer-section">
                    <h3>Contact Us</h3>
                    <div className="contact-info">
                        <i className="fas fa-map-marker-alt"></i>
                        <p>Municipal Office, City Center<br />Gujarat, India</p>
                    </div>
                    <div className="contact-info">
                        <i className="fas fa-phone"></i>
                        <p>+91 123-456-7890<br />+91 987-654-3210</p>
                    </div>
                    <div className="contact-info">
                        <i className="fas fa-envelope"></i>
                        <p>info@CleanCity.com<br />support@CleanCity.com</p>
                    </div>
                </div>

                 <div className="footer-section">
                    <h3>Services</h3>
                    <ul>
                        <li><Link to="#"><i className="fas fa-trash-alt"></i> Solid Waste Collection</a></li>
                        <li><Link to="#"><i className="fas fa-recycle"></i> E-Waste Management</a></li>
                        <li><Link to="#"><i className="fas fa-leaf"></i> Organic Waste</a></li>
                        <li><Link to="#"><i className="fas fa-box"></i> Recyclable Waste</a></li>
                        <li><Link to="#"><i className="fas fa-exclamation-triangle"></i> Hazardous Waste</a></li>
                    </ul>
                </div> */}
            </div>

            <div className="footer-bottom">
                <p>&copy; 2026 CleanCity. All rights reserved. | Designed with <i className="fas fa-heart" style={{color: '#ff6b6b'}}></i> for a cleaner future</p>
            </div>
        </div>
    </footer>
  )
}

export default Footer
