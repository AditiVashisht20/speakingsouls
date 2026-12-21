import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { EASE } from './motion';
import './Modal.css';

/**
 * Accessible dialog shell: Escape closes, page scroll is locked, focus moves
 * into the dialog and returns to the trigger on close. Render it inside
 * <AnimatePresence> for the exit animation.
 */
function Modal({ title, eyebrow, onClose, children, labelledBy = 'ss-modal-title', wide = false }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const trigger = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab' || !panelRef.current) return;
      // Keep Tab focus inside the dialog.
      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      if (trigger && typeof trigger.focus === 'function') trigger.focus();
    };
  }, []);

  return (
    <motion.div
      className="ss-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={panelRef}
        className={`ss-modal__panel ${wide ? 'ss-modal__panel--wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <button type="button" className="ss-modal__close" onClick={onClose} aria-label="Close dialog">
          <X size={20} />
        </button>
        {eyebrow && <p className="ss-modal__eyebrow">{eyebrow}</p>}
        {title && (
          <h2 id={labelledBy} className="ss-modal__title">
            {title}
          </h2>
        )}
        {children}
      </motion.div>
    </motion.div>
  );
}

export default Modal;
