import React, { useState, useEffect } from 'react'
import '../styles/ContactUS.css'

function Contact() {
  const [formData, setFormData] = useState({
    Fname: '',
    email: '',
    phone: '',
    msg: ''
  })
  const [errors, setErrors] = useState({
    nameErr: '',
    emailErr: '',
    phoneErr: '',
    msgErr: ''
  })
  const [emailjsLoaded, setEmailjsLoaded] = useState(false)

  useEffect(() => {
    // Load EmailJS script
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js'
    script.async = true
    script.onload = () => {
      if (window.emailjs) {
        window.emailjs.init('kXHebRu2keaKB_Zm3')
        setEmailjsLoaded(true)
      }
    }
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    const errorKeyMap = {
      Fname: 'nameErr',
      email: 'emailErr',
      phone: 'phoneErr',
      msg: 'msgErr'
    }
    const errorKey = errorKeyMap[name]
    if (errorKey && errors[errorKey]) {
      setErrors(prev => ({
        ...prev,
        [errorKey]: ''
      }))
    }
  }

  const validateForm = () => {
    let isValid = true
    const newErrors = {
      nameErr: '',
      emailErr: '',
      phoneErr: '',
      msgErr: ''
    }

    // Name validation
    if (formData.Fname === '') {
      newErrors.nameErr = 'Please Enter Your First Name'
      isValid = false
    } else {
      const nameRegex = /^[a-zA-Z\s]+$/
      if (!nameRegex.test(formData.Fname)) {
        newErrors.nameErr = 'Please Enter a Valid Name'
        isValid = false
      }
    }

    // Email validation
    if (formData.email === '') {
      newErrors.emailErr = 'Please Enter Your Email'
      isValid = false
    } else {
      const emailRegex = /^\S+@\S+\.\S+$/
      if (!emailRegex.test(formData.email)) {
        newErrors.emailErr = 'Please Enter a Valid Email Address'
        isValid = false
      }
    }

    // Phone validation
    if (formData.phone === '') {
      newErrors.phoneErr = 'Please Enter Your Mobile Number'
      isValid = false
    } else {
      const phoneRegex = /^[1-9]\d{9}$/
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phoneErr = 'Please Enter a Valid Mobile Number'
        isValid = false
      }
    }

    // Message validation
    if (formData.msg === '') {
      newErrors.msgErr = 'Please Enter Your Message'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const sendMail = async () => {
    if (!emailjsLoaded) {
      alert('Email service is not ready. Please try again in a moment.')
      return
    }

    const params = {
      Fname: formData.Fname,
      email: formData.email,
      phone: formData.phone,
      msg: formData.msg,
    }
    console.log(params);
    const serviceID = 'service_x1ofdfl'
    const templateID = 'template_bewpp5k'

    try {
      await window.emailjs.send(serviceID, templateID, params)
      // Reset form
      setFormData({
        Fname: '',
        email: '',
        phone: '',
        msg: ''
      })
      alert('Your Message sent Successfully')
    } catch (err) {
      console.error('Error sending email:', err)
      alert('Failed to send message. Please try again later.')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      sendMail()
    }
  }

  return (
    <div>
      <div className="contactus-title">
        <h1>Contact US</h1>
      </div>

      <div className="contactus-contaxt-form">
        <div className="contactus-first-container">
          <div className="contactus-info">
            <div>
              <img src="/Images/email.png" alt="Email" className="contactus-center" />
            </div>
            <div>
              <h5>if you have question or just want to get in touch, use the from given. we look forword to hearing from you!</h5>
            </div>
          </div>
        </div>

        <div className="contactus-sec-container">
          <h2>Send Us Inquiry</h2>
          <form className="contactus-form" onSubmit={handleSubmit}>
            <div className="contactus-form-group">
              <label>Tell us your Name*</label>
              <input
                type="text"
                id="Fname"
                name="Fname"
                placeholder="Your Name"
                value={formData.Fname}
                onChange={handleChange}
                className={errors.nameErr ? 'contactus-input-2' : 'contactus-input-1'}
              />
              {errors.nameErr && (
                <div className="contactus-error" style={{ display: 'block' }}>
                  {errors.nameErr}
                </div>
              )}
            </div>
            <div className="contactus-form-group">
              <label>Enter your Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="youremail@gmail.com"
                value={formData.email}
                onChange={handleChange}
                className={errors.emailErr ? 'contactus-input-2' : 'contactus-input-1'}
              />
              {errors.emailErr && (
                <div className="contactus-error" style={{ display: 'block' }}>
                  {errors.emailErr}
                </div>
              )}
            </div>
            <div className="contactus-form-group">
              <label>Enter your Phone No</label>
              <input
                type="text"
                id="phone"
                name="phone"
                placeholder="99000 98000"
                maxLength="10"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phoneErr ? 'contactus-input-2' : 'contactus-input-1'}
              />
              {errors.phoneErr && (
                <div className="contactus-error" style={{ display: 'block' }}>
                  {errors.phoneErr}
                </div>
              )}
            </div>
            <div className="contactus-form-group">
              <label>Message</label>
              <textarea
                name="msg"
                id="msg"
                placeholder="Write us a message"
                value={formData.msg}
                onChange={handleChange}
                className={errors.msgErr ? 'contactus-input-2' : 'contactus-input-1'}
              ></textarea>
              {errors.msgErr && (
                <div className="contactus-error" style={{ display: 'block' }}>
                  {errors.msgErr}
                </div>
              )}
            </div>
            <button type="submit">Send Message</button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Contact
