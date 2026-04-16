import React from "react";
import "../styles/AboutUS.css";
function AboutUs() {
  return (
    <div className="about-container">
      <div className="about-title">
        <h1>About US</h1>
      </div>
        <div className="about-content">
          <div className="about-main-section">
            <h2>Welcome to CleanCity</h2>
            <p>
              <strong>CleanCity</strong> is a comprehensive platform designed
              to enhance urban cleanliness by enabling users to submit garbage
              collection requests directly to the municipal office. Our mission
              is to bridge the gap between citizens and local authorities,
              creating a cleaner, healthier environment for everyone.
            </p>
          </div>

          <div className="about-mission-section">
            <h2>Our Mission</h2>
            <p>
              The CleanCity Project seeks to enhance urban cleanliness by
              enabling users to submit garbage collection requests directly to
              the municipal office. The platform ensures that all submitted
              requests are reviewed and acted upon, with the municipality
              committed to clearing the reported garbage as soon as possible.
              This initiative seeks to promote cleanliness, enhance public
              health, and foster better communication between citizens and local
              authorities.
            </p>
          </div>

          <div className="about-main-section">
            <h2>Our Commitment</h2>
            <p>
              At CleanCity, we are committed to ensuring that every garbage
              collection request receives prompt attention. Our platform
              provides a transparent and efficient system where:
            </p>
            <ul className="about-values-list">
              <li>
                All submitted requests are carefully reviewed by municipal
                authorities
              </li>
              <li>Each complaint is tracked from submission to resolution</li>
              <li>
                Municipal offices are committed to clearing reported garbage as
                soon as possible
              </li>
              <li>
                Citizens receive real-time updates on the status of their
                requests
              </li>
              <li>
                We promote active citizen participation in maintaining urban
                cleanliness
              </li>
            </ul>
          </div>

          <div className="about-main-section">
            <h2>Key Features</h2>
            <div className="about-features-grid">
              <div className="about-feature-card">
                <i className="fas fa-upload"></i>
                <h3>Easy Request Submission</h3>
                <p>
                  Submit garbage collection requests quickly and easily through
                  our user-friendly interface. Upload photos and provide
                  location details to help authorities respond faster.
                </p>
              </div>
              <div className="about-feature-card">
                <i className="fas fa-check-circle"></i>
                <h3>Request Review</h3>
                <p>
                  All requests are systematically reviewed by municipal
                  officials to ensure proper categorization and assignment to
                  the appropriate department.
                </p>
              </div>
              <div className="about-feature-card">
                <i className="fas fa-truck"></i>
                <h3>Prompt Action</h3>
                <p>
                  Municipal authorities are committed to clearing reported
                  garbage as soon as possible, ensuring timely response to
                  citizen concerns.
                </p>
              </div>
              <div className="about-feature-card">
                <i className="fas fa-chart-line"></i>
                <h3>Status Tracking</h3>
                <p>
                  Track your complaint status in real-time, from submission to
                  resolution, providing transparency throughout the process.
                </p>
              </div>
              <div className="about-feature-card">
                <i className="fas fa-users"></i>
                <h3>Community Engagement</h3>
                <p>
                  Foster better communication between citizens and local
                  authorities, promoting active participation in urban
                  cleanliness initiatives.
                </p>
              </div>
              <div className="about-feature-card">
                <i className="fas fa-heart"></i>
                <h3>Public Health</h3>
                <p>
                  Contribute to enhanced public health by ensuring timely
                  garbage collection and maintaining clean urban environments.
                </p>
              </div>
            </div>
          </div>

          <div className="about-main-section">
            <h2>Our Impact</h2>
            <p>
              CleanCity has been instrumental in improving urban cleanliness
              standards by providing a direct channel for citizens to report
              issues and for municipal authorities to respond effectively.
              Through this platform, we have:
            </p>
            <ul className="about-values-list">
              <li>Streamlined the garbage collection request process</li>
              <li>Improved response times for municipal services</li>
              <li>Enhanced transparency in public service delivery</li>
              <li>Promoted citizen engagement in urban management</li>
              <li>Contributed to cleaner, healthier urban environments</li>
            </ul>
          </div>

          <div className="about-main-section">
            <h2>Join Us</h2>
            <p>
              Together, we can build cleaner cities and healthier communities.
              Join CleanCity today and be a part of the movement towards
              better urban cleanliness. Your participation makes a difference!
            </p>
            <p style={{ marginTop: "20px" }}>
              <strong>
                Let's work together to create a cleaner, healthier, and more
                beautiful urban environment for everyone.
              </strong>
            </p>
          </div>
        </div>
      </div>
  );
}


export default AboutUs;
