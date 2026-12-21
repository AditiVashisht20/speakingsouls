import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { API_BASE } from '../../config';
import Modal from './Modal';

const ARTIST_CATEGORIES = ['Stand-up Comedy', 'Poetry', 'Shayari', 'Storytelling', 'Music', 'Spoken Word', 'Other'];

const COPY = {
  contact: {
    eyebrow: 'Get in touch',
    title: 'Send us a message',
    intro: 'Questions about a show, collaborations or hosting an event at your venue — we read everything.',
    messageLabel: 'Message',
    submit: 'Send Message',
    successTitle: 'Message sent.',
    successText: 'Thank you for reaching out. The Speaking Souls team will get back to you soon.',
  },
  artist: {
    eyebrow: 'Perform with us',
    title: 'Got a voice? Tell us about it.',
    intro: 'Share a little about your act and we’ll reach out when there’s a stage that fits.',
    messageLabel: 'Tell us about your act',
    submit: 'Send Application',
    successTitle: 'Application received.',
    successText: 'Thank you for wanting to share your voice. We’ll be in touch about upcoming stages.',
  },
};

/**
 * Contact & artist registration form. Both post to the existing `/submit`
 * route (stored in the `bookings` table). Artist details are folded into the
 * message so no backend change is needed.
 */
function EnquiryModal({ mode = 'contact', onClose }) {
  const copy = COPY[mode];
  const [form, setForm] = useState({ name: '', email: '', contact: '', message: '', category: '', city: '', link: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');

    let message = form.message;
    if (mode === 'artist') {
      const details = ['[Artist registration]', `Category: ${form.category}`];
      if (form.city.trim()) details.push(`City: ${form.city.trim()}`);
      if (form.link.trim()) details.push(`Link: ${form.link.trim()}`);
      message = `${details.join('\n')}\n\n${form.message}`;
    }

    try {
      const res = await fetch(`${API_BASE}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, contact: form.contact, message }),
      });
      if (!res.ok) throw new Error(await res.text());
      setStatus('sent');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <Modal eyebrow={copy.eyebrow} title={status === 'sent' ? null : copy.title} onClose={onClose} labelledBy="ss-enquiry-title">
      {status === 'sent' ? (
        <motion.div className="ss-form__done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <span className="ss-form__done-icon" aria-hidden="true">
            <Check size={28} />
          </span>
          <h2 id="ss-enquiry-title" className="ss-modal__title">
            {copy.successTitle}
          </h2>
          <p>{copy.successText}</p>
          <button type="button" className="ss-btn ss-btn--primary" onClick={onClose}>
            Close
          </button>
        </motion.div>
      ) : (
        <>
          <p className="ss-modal__intro">{copy.intro}</p>
          <form className="ss-form" onSubmit={handleSubmit}>
            <div className="ss-field">
              <label htmlFor="eq-name">Your name</label>
              <input id="eq-name" name="name" type="text" autoComplete="name" required maxLength={100} value={form.name} onChange={update} />
            </div>

            <div className="ss-form__row">
              <div className="ss-field">
                <label htmlFor="eq-email">Email</label>
                <input id="eq-email" name="email" type="email" autoComplete="email" required maxLength={100} value={form.email} onChange={update} />
              </div>
              <div className="ss-field">
                <label htmlFor="eq-contact">Contact number</label>
                <input
                  id="eq-contact"
                  name="contact"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  title="Phone number is invalid"
                  required
                  value={form.contact}
                  onChange={update}
                />
              </div>
            </div>

            {mode === 'artist' && (
              <>
                <div className="ss-form__row">
                  <div className="ss-field">
                    <label htmlFor="eq-category">What do you perform?</label>
                    <select id="eq-category" name="category" required value={form.category} onChange={update}>
                      <option value="" disabled>
                        Choose a category
                      </option>
                      {ARTIST_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ss-field">
                    <label htmlFor="eq-city">City</label>
                    <input id="eq-city" name="city" type="text" autoComplete="address-level2" value={form.city} onChange={update} />
                  </div>
                </div>
                <div className="ss-field">
                  <label htmlFor="eq-link">
                    Instagram / YouTube link <span className="ss-field__optional">(optional)</span>
                  </label>
                  <input id="eq-link" name="link" type="url" placeholder="https://" value={form.link} onChange={update} />
                </div>
              </>
            )}

            <div className="ss-field">
              <label htmlFor="eq-message">{copy.messageLabel}</label>
              <textarea id="eq-message" name="message" rows={4} required={mode === 'artist'} value={form.message} onChange={update} />
            </div>

            {status === 'error' && (
              <p className="ss-form__error" role="alert">
                Sorry, that didn&rsquo;t go through. Please try again, or reach us on WhatsApp.
              </p>
            )}

            <button type="submit" className="ss-btn ss-btn--primary ss-form__submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : copy.submit}
            </button>
          </form>
        </>
      )}
    </Modal>
  );
}

export default EnquiryModal;
