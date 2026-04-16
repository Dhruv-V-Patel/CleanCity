import React from 'react';
import '../styles/Instruction.css';

function Instruction() {
  const registrationSteps = [
    {
      number: 1,
      icon: 'fa-user-plus',
      title: 'Sign Up',
      description: 'Sign up using your Gmail account to create your profile.'
    },
    {
      number: 2,
      icon: 'fa-sign-in-alt',
      title: 'Log In',
      description: 'Log in with your registered email and password.'
    },
    {
      number: 3,
      icon: 'fa-clipboard-list',
      title: 'Open Register Complaint',
      description: 'Navigate to the "Register Complaint" option if you are facing any issue related to garbage.'
    },
    {
      number: 4,
      icon: 'fa-edit',
      title: 'Fill the Form',
      description: 'Fill in all the mandatory fields. You may provide additional details if you wish.'
    },
    {
      number: 5,
      icon: 'fa-map-marker-alt',
      title: 'Specify Location',
      description: 'Mention the exact garbage location. If you face difficulty finding the place, you can use the Google Map provided on the website.'
    },
    {
      number: 6,
      icon: 'fa-trash-alt',
      title: 'Select Waste Type',
      description: 'Select the waste type and upload a clear photo of the issue.'
    },
    {
      number: 7,
      icon: 'fa-image',
      title: 'Upload Photo',
      description: 'Uploading a photo is compulsory. Make sure the image size is less than 1 MB and in .jpg, .jpeg, or .png format.'
    },
    {
      number: 8,
      icon: 'fa-paper-plane',
      title: 'Submit & Wait',
      description: 'Submit the form and wait up to 72 hours for your complaint to be resolved.'
    }
  ];

  const followupSteps = [
    {
      number: 1,
      icon: 'fa-clock',
      title: 'Wait Period',
      description: 'After submitting the complaint, please wait at least 48 hours.'
    },
    {
      number: 2,
      icon: 'fa-info-circle',
      title: 'Understand Delays',
      description: 'If no action is taken within 72 hours, there may be a delay due to high traffic or workload.'
    },
    {
      number: 3,
      icon: 'fa-redo',
      title: 'Re-login',
      description: 'If several hours have passed and still no action is taken, open the website again and log in to your account.'
    },
    {
      number: 4,
      icon: 'fa-envelope',
      title: 'Contact Us',
      description: 'Go to the "Contact Us" page.'
    },
    {
      number: 5,
      icon: 'fa-comment-alt',
      title: 'Write Message',
      description: 'Write a detailed message about your complaint. Please mention your registered email address and any additional information.'
    },
    {
      number: 6,
      icon: 'fa-paper-plane',
      title: 'Send & Wait',
      description: 'Send the message and wait 2–3 working days for a follow-up response.'
    },
    {
      number: 7,
      icon: 'fa-heart',
      title: 'Thank You',
      description: 'Thank you for helping us keep the city clean!'
    }
  ];

  return (
    <div className="instruction-page">
      {/* Hero Section */}
      <div className="instruction-hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <i className="fas fa-book-open"></i>
            Instructions to Register a Complaint
          </h1>
          <p className="hero-subtitle">Follow these simple steps to report garbage issues in your area</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="instruction-container">
        {/* Registration Steps Section */}
        <div className="instruction-section">
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-clipboard-check"></i>
            </div>
            <div className="section-title-group">
              <h2 className="section-title">How to Register a Complaint</h2>
              <p className="section-subtitle">Complete guide to filing your complaint through our platform</p>
            </div>
          </div>

          <div className="steps-container">
            {registrationSteps.map((step, index) => (
              <div key={step.number} className="step-card" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="step-number">
                  <span>{step.number}</span>
                  <i className={`fas ${step.icon}`}></i>
                </div>
                <div className="step-content">
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-description">{step.description}</p>
                </div>
                {index < registrationSteps.length - 1 && (
                  <div className="step-connector">
                    <i className="fas fa-arrow-down"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Follow-up Steps Section */}
        <div className="instruction-section followup-section">
          <div className="section-header">
            <div className="section-icon followup-icon">
              <i className="fas fa-headset"></i>
            </div>
            <div className="section-title-group">
              <h2 className="section-title">If No Response or Action is Taken</h2>
              <p className="section-subtitle">What to do if your complaint hasn't been addressed</p>
            </div>
          </div>

          <div className="steps-container">
            {followupSteps.map((step, index) => (
              <div key={step.number} className="step-card followup-card" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="step-number followup-number">
                  <span>{step.number}</span>
                  <i className={`fas ${step.icon}`}></i>
                </div>
                <div className="step-content">
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-description">{step.description}</p>
                </div>
                {index < followupSteps.length - 1 && (
                  <div className="step-connector">
                    <i className="fas fa-arrow-down"></i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Instruction;
