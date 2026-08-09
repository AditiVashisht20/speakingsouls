import React, { useState, useEffect, useRef } from 'react';
import Header from './components/header';
import SuccessModal from './components/SuccessModal';
import './App.css';
import AdminPanel from './components/admin';

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import BrandScroller from './components/brandscroller';
import Footer from './components/footer';
import Cities from './components/cities';


//import React, { useState, useEffect } from 'react';
import axios from 'axios';


// backgroundImage: 'url("/images/background%20image.jpg")', // URL-encode the space!
// backgroundSize: 'cover',
// backgroundPosition: 'center',
// backgroundRepeat: 'no-repeat',
// minHeight: '100vh',

function HomePage() {
  const scrollRef = useRef(null);
  const [eventList, setEventList] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [reservedUserName, setReservedUserName] = useState('');
  const [reservedEventName, setReservedEventName] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketType, setTicketType] = useState('');
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [showQrPreview, setShowQrPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/events');
      const today = new Date();
      today.setHours(0, 0, 0, 0); // start of today, ignore time
      const upcoming = response.data.filter(event => {
        const eventDate = new Date(event.event_date);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= today;
      });
      setEventList(upcoming);
    } catch (error) {
      console.error('Error fetching events:', error);
      alert('Could not fetch events');
    }
  };

  const openReservePopup = (event) => {
    setSelectedEvent(event);
    setShowPopup(true);
  };

  const closeReservePopup = () => {
    setShowPopup(false);
    setSelectedEvent(null);
    setTicketType('');
    setPaymentScreenshot(null);
    setShowQrPreview(false);
  };
  // Determine which price to show based on ticket type
  const getSelectedPrice = () => {
    if (!selectedEvent) return null;
    const hasPerformer = selectedEvent.performer_price != null && selectedEvent.performer_price !== '';
    const hasAudience = selectedEvent.audience_price != null && selectedEvent.audience_price !== '';
    if (hasPerformer || hasAudience) {
      if (ticketType === 'performer') return selectedEvent.performer_price;
      if (ticketType === 'audience') return selectedEvent.audience_price;
      return null;
    }
    return selectedEvent.ticket_price;
  };

  const handleReserve = async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.name.value;
    const rawPhone = form.phone.value;
    const email = form.email.value;

    // Validate Indian phone number (10 digits, +91 static)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(rawPhone)) {
      alert('Please enter a valid 10‑digit Indian phone number.');
      return;
    }
    const phone = '+91' + rawPhone;

    // Validate ticket type if event has performer/audience pricing
    const hasPerformer = selectedEvent.performer_price != null && selectedEvent.performer_price !== '';
    const hasAudience = selectedEvent.audience_price != null && selectedEvent.audience_price !== '';
    if ((hasPerformer || hasAudience) && !ticketType) {
      alert('Please select a ticket type (Performer or Audience).');
      return;
    }

    // Validate payment screenshot (mandatory)
    if (!paymentScreenshot) {
      alert('Please upload a screenshot of your payment before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('event_name', selectedEvent.event_name);
      formData.append('event_city', selectedEvent.city);
      formData.append('event_date', selectedEvent.event_date.split('T')[0]);
      formData.append('user_name', name);
      formData.append('phone_number', phone);
      formData.append('email', email);
      if (ticketType) formData.append('ticket_type', ticketType);
      const price = getSelectedPrice();
      if (price != null) formData.append('amount', price);
      formData.append('payment_screenshot', paymentScreenshot);

      const response = await fetch('http://localhost:5000/api/reservations', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();

      if (response.ok) {
          // Store reservation details for the success modal
          setReservedUserName(name);
          setReservedEventName(selectedEvent.event_name);
          setShowSuccessModal(true);
          closeReservePopup();
        } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error('Error reserving seat:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  }


  return (
    <div className="App">
      {showSuccessModal && (
        <SuccessModal
          onClose={() => setShowSuccessModal(false)}
          userName={reservedUserName}
          eventName={reservedEventName}
        />
      )}
      <Header />
      <section id="home">
        <h1>Welcome to <span>Speaking Souls</span></h1>
        <p className="hero-subtitle">Discover &amp; book the best live events near you.</p>
      </section>
      <section id="about" className="about-section">
        <div className="about-container">
          <div className="about-text">
            <h2>About Us</h2>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
              Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </p>
          </div>
          <div className="about-image">
            <img src="/images/about.jpg" alt="About Us" />
          </div>
        </div>
      </section>

      <section id="events">
        <h2>Upcoming Events</h2>
        <div className="section-underline"></div>
        <div className="scroll-wrapper">
          <div className="event-tiles-container">
            <button className="scroll-arrow left" onClick={() => handleScroll('left')}>
              &lt;
            </button>
            <div
              className="event-tiles-container-scroller"
              ref={scrollRef}
            >
              {eventList.length > 0 ? (
                eventList.map((event, index) => (
                  <div
                    key={index}
                    className="event-card"
                    style={{ backgroundImage: `url(${event.poster})` }}
                  >
                    <div className="overlay">
                      <h3>{event.event_name}</h3>
                      <p>{event.city}</p>
                      < button className='reserve-button' onClick={() => openReservePopup(event)}>Reserve seat</button>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ textAlign: 'center' }}>No events found.</p>
              )}
            </div>
            <button className="scroll-arrow right" onClick={() => handleScroll('right')}>
              &gt;
            </button>
          </div>
        </div>
      </section>

      <Cities />

      {showPopup && selectedEvent && (() => {
        const hasPerformer = selectedEvent.performer_price != null && selectedEvent.performer_price !== '';
        const hasAudience = selectedEvent.audience_price != null && selectedEvent.audience_price !== '';
        const hasTicketChoice = hasPerformer || hasAudience;
        const hasQr = selectedEvent.qr_code != null && selectedEvent.qr_code !== '';
        const qrUrl = hasQr
          ? `http://localhost:5000/uploads/${selectedEvent.qr_code}`
          : null;
        const selectedPrice = getSelectedPrice();

        return (
          <div className="popup-overlay">
            <div className="popup-content popup-content--wide">
              <button className="close-button" onClick={closeReservePopup}>✖</button>
              <h2 className="popup-event-title">{selectedEvent.event_name}</h2>
              <div className="popup-event-meta">
                <span>📅 {selectedEvent.event_date?.split('T')[0]}</span>
                <span>📍 {selectedEvent.city}</span>
              </div>

              <form onSubmit={handleReserve}>
                <input type="text" name="name" placeholder="Your Name" required />
                <input type="text" name="phone" placeholder="+91XXXXXXXXXX" required pattern="^\d{10}$" title="Enter 10‑digit Indian phone number (without +91)" />
                <input type="email" name="email" placeholder="Email" required />

                {/* Ticket Type Selection */}
                {hasTicketChoice && (
                  <div className="ticket-type-group">
                    <label className="ticket-type-label">Select Ticket Type</label>
                    <div className="ticket-type-options">
                      {hasPerformer && (
                        <label
                          className={`ticket-option ${ticketType === 'performer' ? 'selected' : ''}`}
                          onClick={() => setTicketType('performer')}
                        >
                          <input
                            type="radio"
                            name="ticketType"
                            value="performer"
                            checked={ticketType === 'performer'}
                            onChange={() => setTicketType('performer')}
                          />
                          <span className="ticket-option-icon">🎤</span>
                          <span className="ticket-option-text">
                            <strong>Performer</strong>
                            <small>₹{selectedEvent.performer_price}</small>
                          </span>
                        </label>
                      )}
                      {hasAudience && (
                        <label
                          className={`ticket-option ${ticketType === 'audience' ? 'selected' : ''}`}
                          onClick={() => setTicketType('audience')}
                        >
                          <input
                            type="radio"
                            name="ticketType"
                            value="audience"
                            checked={ticketType === 'audience'}
                            onChange={() => setTicketType('audience')}
                          />
                          <span className="ticket-option-icon">👥</span>
                          <span className="ticket-option-text">
                            <strong>Audience</strong>
                            <small>₹{selectedEvent.audience_price}</small>
                          </span>
                        </label>
                      )}
                    </div>
                    {selectedPrice != null && (
                      <div className="selected-price-badge">
                        Amount to Pay: <strong>₹{selectedPrice}</strong>
                      </div>
                    )}
                  </div>
                )}

                {/* No ticket type — show flat price if available */}
                {!hasTicketChoice && selectedEvent.ticket_price && (
                  <div className="selected-price-badge">
                    Ticket Price: <strong>₹{selectedEvent.ticket_price}</strong>
                  </div>
                )}

                {/* QR Code Section */}
                {hasQr && (
                  <div className="qr-section">
                    <p className="qr-instruction">Scan the QR code below to make your payment</p>
                    <button
                      type="button"
                      className="qr-preview-btn"
                      onClick={() => setShowQrPreview(true)}
                    >
                      👁 Preview QR Code
                    </button>
                  </div>
                )}

                {/* Payment Screenshot Upload */}
                <div className="screenshot-upload-group">
                  <label className="screenshot-label">
                    📸 Upload Payment Screenshot <span className="required-star">*</span>
                  </label>
                  <div
                    className={`screenshot-drop-area ${paymentScreenshot ? 'has-file' : ''}`}
                    onClick={() => document.getElementById('payment-screenshot-input').click()}
                  >
                    {paymentScreenshot ? (
                      <div className="screenshot-preview-wrap">
                        <img
                          src={URL.createObjectURL(paymentScreenshot)}
                          alt="Payment screenshot preview"
                          className="screenshot-thumb"
                        />
                        <span className="screenshot-filename">{paymentScreenshot.name}</span>
                        <button
                          type="button"
                          className="screenshot-remove-btn"
                          onClick={(ev) => { ev.stopPropagation(); setPaymentScreenshot(null); }}
                        >✕ Remove</button>
                      </div>
                    ) : (
                      <div className="screenshot-placeholder">
                        <span className="screenshot-upload-icon">⬆</span>
                        <span>Click to upload screenshot</span>
                        <small>JPG, PNG, WEBP accepted</small>
                      </div>
                    )}
                  </div>
                  <input
                    id="payment-screenshot-input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(ev) => setPaymentScreenshot(ev.target.files[0] || null)}
                  />
                </div>

                <button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting…' : 'Reserve Seat'}
                </button>
              </form>
            </div>

            {/* QR Code Full Preview Modal */}
            {showQrPreview && qrUrl && (
              <div className="qr-modal-overlay" onClick={() => setShowQrPreview(false)}>
                <div className="qr-modal-box" onClick={(ev) => ev.stopPropagation()}>
                  <button className="qr-modal-close" onClick={() => setShowQrPreview(false)}>✖</button>
                  <h3>Payment QR Code</h3>
                  <p>Scan with any UPI app to pay</p>
                  <img src={qrUrl} alt="QR Code" className="qr-full-image" />
                  <a href={qrUrl} download className="qr-download-link">⬇ Download QR</a>
                </div>
              </div>
            )}
          </div>
        );
      })()}


      <section id="brands">
        <h2>Trusted Venue Partners</h2>
        <div className="brands-underline"></div>
        <BrandScroller />
      </section>
    </div>);
}
// function App() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<HomePage />} />
//         <Route path="/admin" element={<AdminPanel />} />
//       </Routes>
//     </Router>
//   );
// }


function AppLayout() {
  const location = useLocation();
  const isAdminpage = location.pathname === '/admin';

  return (
    <>
      <Routes>
        <Route path="/" element={<><HomePage /></>} />
        <Route path="/admin" element={<><AdminPanel /></>} />
      </Routes>

      {!isAdminpage && <Footer />}
    </>
  );
}
function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
export default App;
