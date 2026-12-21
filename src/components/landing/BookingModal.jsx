import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, Clock, Download, ImageUp, MapPin, Maximize2, Mic, Users, X } from 'lucide-react';
import { API_BASE } from '../../config';
import { formatEventDate, formatEventTimeRange, titleCase } from '../../utils/format';
import Modal from './Modal';

const hasValue = (v) => v != null && v !== '';

/**
 * Seat reservation form. The validation rules and the POST to
 * /api/reservations are carried over unchanged from the previous homepage.
 */
function BookingModal({ event, onClose, onSuccess }) {
  const [ticketType, setTicketType] = useState('');
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [showQrPreview, setShowQrPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasPerformer = hasValue(event.performer_price);
  const hasAudience = hasValue(event.audience_price);
  const hasTicketChoice = hasPerformer || hasAudience;
  // Events with an external ticketing link are paid there, so no QR/screenshot step here.
  const hasTicketingUrl = hasValue(event.ticketing_url) && String(event.ticketing_url).trim() !== '';
  const needsScreenshot = !hasTicketingUrl;
  // Admins sometimes save the link without the scheme (e.g. "insider.in/...").
  const ticketingHref = hasTicketingUrl
    ? (/^https?:\/\//i.test(event.ticketing_url.trim()) ? event.ticketing_url.trim() : `https://${event.ticketing_url.trim()}`)
    : null;
  const [blockedTicketLink, setBlockedTicketLink] = useState(null);
  const qrUrl = needsScreenshot && hasValue(event.qr_code) ? `${API_BASE}/uploads/${event.qr_code}` : null;

  const isPerformerFull = hasValue(event.performer_seats) && event.booked_performer_seats >= event.performer_seats;
  const isAudienceFull = hasValue(event.audience_seats) && event.booked_audience_seats >= event.audience_seats;
  const isEventCompletelyFull = hasTicketChoice && (!hasPerformer || isPerformerFull) && (!hasAudience || isAudienceFull);

  const previewUrl = useMemo(() => (paymentScreenshot ? URL.createObjectURL(paymentScreenshot) : null), [paymentScreenshot]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const getSelectedPrice = () => {
    if (hasTicketChoice) {
      if (ticketType === 'performer') return event.performer_price;
      if (ticketType === 'audience') return event.audience_price;
      return null;
    }
    return event.ticket_price;
  };
  const selectedPrice = getSelectedPrice();

  const handleReserve = async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.elements.namedItem('name').value;
    const rawPhone = form.elements.namedItem('phone').value;
    const email = form.elements.namedItem('email').value;

    // Validate Indian phone number (10 digits, +91 static)
    if (!/^\d{10}$/.test(rawPhone)) {
      alert('Please enter a valid 10‑digit Indian phone number.');
      return;
    }
    const phone = '+91' + rawPhone;

    if (hasTicketChoice && !ticketType) {
      alert('Please select a ticket type (Performer or Audience).');
      return;
    }
    if (ticketType === 'performer' && isPerformerFull) {
      alert('Sorry, performer seats are full!');
      return;
    }
    if (ticketType === 'audience' && isAudienceFull) {
      alert('Sorry, audience seats are full!');
      return;
    }
    if (needsScreenshot && !paymentScreenshot) {
      alert('Please upload a screenshot of your payment before submitting.');
      return;
    }

    // Open the partner tab now, while we're still inside the click: browsers block
    // tabs opened later (after the save request finishes).
    let ticketTab = null;
    if (ticketingHref) {
      ticketTab = window.open('', '_blank');
      if (ticketTab) {
        ticketTab.document.title = 'Taking you to tickets…';
        ticketTab.document.body.innerHTML =
          '<p style="font-family:sans-serif;padding:40px;color:#444">Saving your details and taking you to tickets…</p>';
      }
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('event_name', event.event_name);
      formData.append('event_city', event.city);
      formData.append('event_date', event.event_date.split('T')[0]);
      formData.append('user_name', name);
      formData.append('phone_number', phone);
      formData.append('email', email);
      if (ticketType) formData.append('ticket_type', ticketType);
      if (ticketType === 'performer') {
        const genre = form.elements.namedItem('genre');
        formData.append('genre', genre ? genre.value : '');
      }
      if (selectedPrice != null) formData.append('amount', selectedPrice);
      if (needsScreenshot && paymentScreenshot) formData.append('payment_screenshot', paymentScreenshot);

      const response = await fetch(`${API_BASE}/api/reservations`, { method: 'POST', body: formData });
      const data = await response.json();

      if (response.ok) {
        if (ticketingHref) {
          // Details are saved; payment happens on the partner site in the second tab,
          // and this tab goes back to the home screen.
          if (ticketTab && !ticketTab.closed) {
            ticketTab.opener = null;
            ticketTab.location.replace(ticketingHref);
            onClose();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            // The browser blocked the new tab: let the user open it with a link instead.
            setBlockedTicketLink(ticketingHref);
          }
          return;
        }
        onSuccess(name, event.event_name);
      } else {
        if (ticketTab) ticketTab.close();
        alert(data.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      if (ticketTab) ticketTab.close();
      console.error('Error reserving seat:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const date = formatEventDate(event.event_date);
  const time = formatEventTimeRange(event.event_time, event.end_time);
  const place = [titleCase(event.venue), titleCase(event.city)].filter(Boolean).join(', ');

  return (
    <Modal eyebrow="Reserve your seat" title={titleCase(event.event_name)} onClose={onClose} labelledBy="ss-booking-title">
      <ul className="ss-booking__meta">
        <li>
          <CalendarDays size={15} aria-hidden="true" /> {date.full}
        </li>
        {time && (
          <li>
            <Clock size={15} aria-hidden="true" /> {time}
          </li>
        )}
        {place && (
          <li>
            <MapPin size={15} aria-hidden="true" /> {place}
          </li>
        )}
      </ul>

      {blockedTicketLink ? (
        <div className="ss-booking__continue">
          <p>Your details are saved. Continue to our ticketing partner to complete your booking.</p>
          <a
            href={blockedTicketLink}
            target="_blank"
            rel="noopener noreferrer"
            className="ss-btn ss-btn--primary ss-form__submit"
            onClick={() => {
              onClose();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Continue to tickets
          </a>
        </div>
      ) : isEventCompletelyFull ? (
        <div className="ss-form__alert" role="alert">
          Seats are full for this event!
        </div>
      ) : (
        <form className="ss-form" onSubmit={handleReserve} noValidate={false}>
          <div className="ss-field">
            <label htmlFor="bk-name">Your name</label>
            <input id="bk-name" type="text" name="name" autoComplete="name" required />
          </div>

          <div className="ss-form__row">
            <div className="ss-field">
              <label htmlFor="bk-phone">Phone number</label>
              <div className="ss-field__prefix">
                <span aria-hidden="true">+91</span>
                <input
                  id="bk-phone"
                  type="tel"
                  name="phone"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  required
                  pattern="^\d{10}$"
                  maxLength={10}
                  title="Enter 10‑digit Indian phone number (without +91)"
                />
              </div>
            </div>
            <div className="ss-field">
              <label htmlFor="bk-email">Email</label>
              <input id="bk-email" type="email" name="email" autoComplete="email" required />
            </div>
          </div>

          {hasTicketChoice && (
            <fieldset className="ss-field ss-tickets">
              <legend>Ticket type</legend>
              <div className="ss-tickets__options">
                {hasPerformer && (
                  <label className={`ss-ticket ${ticketType === 'performer' ? 'is-selected' : ''} ${isPerformerFull ? 'is-disabled' : ''}`}>
                    <input
                      type="radio"
                      name="ticketType"
                      value="performer"
                      checked={ticketType === 'performer'}
                      disabled={isPerformerFull}
                      onChange={() => !isPerformerFull && setTicketType('performer')}
                    />
                    <Mic size={20} aria-hidden="true" />
                    <span>
                      <strong>Performer {isPerformerFull && '(Full)'}</strong>
                      <small>₹{event.performer_price}</small>
                    </span>
                  </label>
                )}
                {hasAudience && (
                  <label className={`ss-ticket ${ticketType === 'audience' ? 'is-selected' : ''} ${isAudienceFull ? 'is-disabled' : ''}`}>
                    <input
                      type="radio"
                      name="ticketType"
                      value="audience"
                      checked={ticketType === 'audience'}
                      disabled={isAudienceFull}
                      onChange={() => !isAudienceFull && setTicketType('audience')}
                    />
                    <Users size={20} aria-hidden="true" />
                    <span>
                      <strong>Audience {isAudienceFull && '(Full)'}</strong>
                      <small>₹{event.audience_price}</small>
                    </span>
                  </label>
                )}
              </div>
            </fieldset>
          )}

          {ticketType === 'performer' && (
            <div className="ss-field">
              <label htmlFor="bk-genre">Genre</label>
              <input id="bk-genre" type="text" name="genre" placeholder="e.g. Comedy, Poetry, Music" required />
            </div>
          )}

          {selectedPrice != null && selectedPrice !== '' && (
            <div className="ss-booking__price">
              <span>{hasTicketChoice ? 'Amount to pay' : 'Ticket price'}</span>
              <strong>₹{selectedPrice}</strong>
            </div>
          )}

          {qrUrl && (
            <div className="ss-booking__qr">
              <button type="button" className="ss-booking__qr-thumb" onClick={() => setShowQrPreview(true)} aria-label="Enlarge payment QR code">
                <img src={qrUrl} alt="Payment QR code" />
                <Maximize2 size={16} aria-hidden="true" />
              </button>
              <div>
                <p>Scan the QR code with any UPI app to make your payment, then upload the screenshot below.</p>
                <button type="button" className="ss-link" onClick={() => setShowQrPreview(true)}>
                  View full size
                </button>
              </div>
            </div>
          )}

          {needsScreenshot && (
            <div className="ss-field">
              <span className="ss-field__label">
                Payment screenshot <span className="ss-required">*</span>
              </span>
              {paymentScreenshot ? (
                <div className="ss-upload ss-upload--filled">
                  <img src={previewUrl} alt="Payment screenshot preview" />
                  <span className="ss-upload__name">{paymentScreenshot.name}</span>
                  <button type="button" className="ss-upload__remove" onClick={() => setPaymentScreenshot(null)} aria-label="Remove screenshot">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="ss-upload" htmlFor="payment-screenshot-input">
                  <ImageUp size={22} aria-hidden="true" />
                  <span>Click to upload your payment screenshot</span>
                  <small>JPG, PNG or WEBP</small>
                </label>
              )}
              <input
                id="payment-screenshot-input"
                className="ss-visually-hidden"
                type="file"
                accept="image/*"
                onChange={(ev) => setPaymentScreenshot(ev.target.files[0] || null)}
              />
            </div>
          )}

          {hasTicketingUrl && (
            <p className="ss-booking__redirect-note">
              After you reserve, our ticketing partner will open in a new tab so you can complete your booking.
            </p>
          )}

          <button type="submit" className="ss-btn ss-btn--primary ss-form__submit" disabled={isSubmitting}>
            {isSubmitting && ticketingHref
              ? 'Taking you to tickets…'
              : isSubmitting
                ? (needsScreenshot && paymentScreenshot ? 'Verifying payment…' : 'Submitting…')
                : 'Reserve Seat'}
          </button>
        </form>
      )}

      {showQrPreview && qrUrl && createPortal(
        <div className="ss-qr-full" onClick={() => setShowQrPreview(false)} role="presentation">
          <div className="ss-qr-full__box" onClick={(ev) => ev.stopPropagation()}>
            <button type="button" className="ss-modal__close" onClick={() => setShowQrPreview(false)} aria-label="Close QR code">
              <X size={20} />
            </button>
            <h3>Payment QR Code</h3>
            <p>Scan with any UPI app to pay</p>
            <img src={qrUrl} alt="Payment QR code, full size" />
            <a href={qrUrl} download className="ss-btn ss-btn--ghost ss-btn--sm">
              <Download size={16} /> Download QR
            </a>
          </div>
        </div>,
        document.querySelector('.ss-site') || document.body
      )}
    </Modal>
  );
}

export default BookingModal;
