import React from 'react';
import './SuccessModal.css';

function SuccessModal({ userName, eventName, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✖</button>
        <h2 className="modal-title">🎉 Seat Reserved!</h2>
        <p className="modal-message">Seat reserved for <strong>{userName}</strong> at <strong>{eventName}</strong> 🎟️</p>
        <button className="modal-ok" onClick={onClose}>Awesome!</button>
      </div>
    </div>
  );
}

export default SuccessModal;
