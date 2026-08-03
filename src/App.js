import React, { useState, useEffect, useRef } from 'react';
import Header from './components/header';
import './App.css';
import AdminPanel from './components/admin'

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
  const [showPopup, setShowPopup] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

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
  };
  const handleReserve = async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.name.value;
    const phone = form.phone.value;
    const email = form.email.value;
    if (!selectedEvent || !selectedEvent.ticketing_url) {

      alert('Ticketing url not found for this event.');
      return;
    }
    alert("We are redirecting you to the third-party ticketing platform. Please wait...");
    window.open(selectedEvent.ticketing_url, '_blank');

    try {
      const response = await fetch('http://localhost:5000/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          event_name: selectedEvent.event_name,
          event_city: selectedEvent.city,
          event_date: selectedEvent.event_date.split('T')[0],
          user_name: name,
          phone_number: phone,
          email: email

        })
      });
      console.log('Selected event', selectedEvent);
      const data = await response.json();

      if (response.ok) {
        alert(`Seat reserved for ${name} at ${selectedEvent.event_name}!`);
        closeReservePopup();
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error('Error reserving seat:', err);
      alert('Something went wrong. Please try again.');
    }

    form.reset();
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

      {showPopup && selectedEvent && (
        <div className="popup-overlay">
          <div className="popup-content">
            <button className="close-button" onClick={closeReservePopup}>✖</button>
            <h2>Event Name:{selectedEvent.event_name}</h2>
            <p>Date: {selectedEvent.event_date?.split('T')[0]}</p>
            <p>City: {selectedEvent.city}</p>

            <form onSubmit={handleReserve}>
              <input type="text" name="name" placeholder="Your Name" />
              <input type="text" name="phone" placeholder="Phone Number" required pattern="^\+?\d{1,15}$" />
              <input type="email" name="email" placeholder="Email" required />
              <button type="submit">Reserve Seat</button>
            </form>
          </div>
        </div>
      )}


      <section id="brands">
        <h2>Trusted Venue Partners</h2>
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
