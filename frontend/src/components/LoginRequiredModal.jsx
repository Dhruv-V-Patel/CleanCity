import React from 'react'
import '../styles/loginRequiredModal.css'

function LoginRequiredModal({ open, onClose, onLogin }) {
  if (!open) return null

  return (
    <div className="cc-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cc-modal">
        <div className="cc-modal-header">
          <h5 className="cc-modal-title">Login Required</h5>
          <button type="button" className="cc-modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="cc-modal-body">
          To register a complaint, please login first.
        </div>
        <div className="cc-modal-actions">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-success" onClick={onLogin}>
            Login
          </button>
        </div>
      </div>
    </div>
  )
}

export default LoginRequiredModal

