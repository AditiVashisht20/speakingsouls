import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Ticket } from 'lucide-react';
import { API_BASE } from '../config';
import { isUpcoming, titleCase } from '../utils/format';

// Design system first, so component stylesheets layer on top of it.
import '../components/landing/landing.css';

import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import UpcomingEvents from '../components/landing/UpcomingEvents';
import Experiences from '../components/landing/Experiences';
import About from '../components/landing/About';
import VenueMarquee from '../components/landing/VenueMarquee';
import Gallery from '../components/landing/Gallery';
import WhySpeakingSouls from '../components/landing/WhySpeakingSouls';
import Testimonials from '../components/landing/Testimonials';
import ArtistCTA from '../components/landing/ArtistCTA';
import FinalCTA from '../components/landing/FinalCTA';
import SiteFooter from '../components/landing/SiteFooter';
import BookingModal from '../components/landing/BookingModal';
import EnquiryModal from '../components/landing/EnquiryModal';
import Modal from '../components/landing/Modal';


function HomePage() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [bookingEvent, setBookingEvent] = useState(null);
  const [reserved, setReserved] = useState(null); // { userName, eventName }
  const [enquiry, setEnquiry] = useState(null); // 'contact' | 'artist' | null

  const fetchEvents = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await axios.get(`${API_BASE}/api/events`);
      setEvents(response.data.filter(isUpcoming));
      setStatus('ready');
    } catch (error) {
      console.error('Error fetching events:', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Dark page background for overscroll areas; removed when leaving the page.
  useEffect(() => {
    document.body.classList.add('ss-body');
    return () => document.body.classList.remove('ss-body');
  }, []);

  const closeBooking = useCallback(() => setBookingEvent(null), []);
  const closeEnquiry = useCallback(() => setEnquiry(null), []);
  const closeReserved = useCallback(() => setReserved(null), []);

  const handleReserved = (userName, eventName) => {
    setBookingEvent(null);
    setReserved({ userName, eventName });
    fetchEvents(); // refresh seat counts
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="ss-site">
        <a className="ss-skip" href="#events">
          Skip to upcoming events
        </a>

        <Navbar />

        <main>
          <Hero />
          <UpcomingEvents
            events={events}
            status={status}
            onRetry={fetchEvents}
            onBook={setBookingEvent}
          />
          <Experiences />
          <About />
          <VenueMarquee />
          <Gallery />
          <WhySpeakingSouls />
          <Testimonials />
          <ArtistCTA onPerform={() => setEnquiry('artist')} />
          <FinalCTA />
        </main>

        <SiteFooter onEnquire={() => setEnquiry('contact')} />

        <AnimatePresence>
          {bookingEvent && (
            <BookingModal key="booking" event={bookingEvent} onClose={closeBooking} onSuccess={handleReserved} />
          )}
          {enquiry && <EnquiryModal key={`enquiry-${enquiry}`} mode={enquiry} onClose={closeEnquiry} />}
          {reserved && (
            <Modal key="reserved" eyebrow="You're on the list" onClose={closeReserved} labelledBy="ss-reserved-title">
              <div className="ss-form__done">
                <span className="ss-form__done-icon" aria-hidden="true">
                  <Ticket size={26} />
                </span>
                <h2 id="ss-reserved-title" className="ss-modal__title">
                  Seat reserved!
                </h2>
                <p>
                  Seat reserved for <strong>{reserved.userName}</strong> at{' '}
                  <strong>{titleCase(reserved.eventName)}</strong>. A confirmation will reach your inbox shortly.
                </p>
                <button type="button" className="ss-btn ss-btn--primary" onClick={closeReserved}>
                  Awesome!
                </button>
              </div>
            </Modal>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default HomePage;
