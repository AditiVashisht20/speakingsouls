import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa';
import { CONTACT } from '../../data/site';
import SectionHeading from './SectionHeading';
import EventCard from './EventCard';
import { fadeUp, inView } from './motion';
import './UpcomingEvents.css';

function UpcomingEvents({ events, status, onRetry, onBook }) {
  // Soonest event first.
  const sorted = useMemo(
    () => [...events].sort((a, b) => String(a.event_date).localeCompare(String(b.event_date))),
    [events]
  );

  return (
    <section id="events" className="ss-section ss-events" aria-labelledby="ss-events-title">
      <div className="ss-container">
        <SectionHeading
          id="ss-events-title"
          eyebrow="Upcoming events"
          title={
            <>
              What&rsquo;s Happening <em>Next?</em>
            </>
          }
          text="Find your next reason to step out, laugh, feel and connect."
        />

        {status === 'loading' && (
          <div className="ss-events__grid" aria-busy="true" aria-label="Loading events">
            {[0, 1, 2].map((i) => (
              <div className="ss-event ss-event--skeleton" key={i} aria-hidden="true">
                <div className="ss-event__media" />
                <div className="ss-event__body">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="ss-events__empty" role="alert">
            <p className="ss-events__empty-title">We couldn&rsquo;t load the lineup right now.</p>
            <p>Please check your connection and try again.</p>
            <button type="button" className="ss-btn ss-btn--ghost" onClick={onRetry}>
              <RotateCw size={16} /> Try again
            </button>
          </div>
        )}

        {status === 'ready' && sorted.length === 0 && (
          <motion.div className="ss-events__empty" variants={fadeUp} {...inView}>
            <p className="ss-events__empty-kicker">Between shows</p>
            <p className="ss-events__empty-title">
              The next lineup is being <em>written.</em>
            </p>
            <p>New comedy nights, shayari evenings and open mics are announced first on Instagram.</p>
            <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="ss-btn ss-btn--primary">
              <FaInstagram size={18} /> Follow {CONTACT.instagramHandle}
            </a>
          </motion.div>
        )}

        {status === 'ready' && sorted.length > 0 && (
          <div className="ss-events__grid">
            {sorted.map((event, i) => (
              <EventCard
                key={event.id ?? `${event.event_name}-${event.event_date}`}
                event={event}
                index={i}
                featured={i === 0 && sorted.length > 2}
                onBook={onBook}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default UpcomingEvents;
