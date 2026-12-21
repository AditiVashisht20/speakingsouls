import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, MapPin } from 'lucide-react';
import { formatEventDate, formatEventTimeRange, titleCase } from '../../utils/format';
import { EASE } from './motion';

const hasValue = (v) => v != null && v !== '';

function isSoldOut(event) {
  const perf = hasValue(event.performer_price);
  const aud = hasValue(event.audience_price);
  if (!perf && !aud) return false;
  const perfFull = hasValue(event.performer_seats) && event.booked_performer_seats >= event.performer_seats;
  const audFull = hasValue(event.audience_seats) && event.booked_audience_seats >= event.audience_seats;
  return (!perf || perfFull) && (!aud || audFull);
}

export const cardMotion = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE, delay: Math.min(i, 5) * 0.09 } }),
};

function EventCard({ event, featured = false, index = 0, onBook }) {
  const [imgFailed, setImgFailed] = useState(false);
  const date = formatEventDate(event.event_date);
  const time = formatEventTimeRange(event.event_time, event.end_time);
  const soldOut = isSoldOut(event);
  const title = titleCase(event.event_name);
  const place = [titleCase(event.venue), titleCase(event.city)].filter(Boolean);

  return (
    <motion.article
      variants={cardMotion}
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      className={`ss-event ${featured ? 'ss-event--featured' : ''}`}
      aria-label={title}
    >
      <div className="ss-event__media">
        {event.poster && !imgFailed ? (
          <img src={event.poster} alt={`Poster for ${title}`} loading="lazy" decoding="async" onError={() => setImgFailed(true)} />
        ) : (
          <div className="ss-event__fallback" aria-hidden="true">
            <span>{title.charAt(0)}</span>
          </div>
        )}
        {soldOut && <span className="ss-event__tag ss-event__tag--sold">Sold out</span>}
      </div>

      <div className="ss-event__body">
        <div className="ss-event__date" aria-hidden="true">
          <span className="ss-event__day">{date.day}</span>
          <span className="ss-event__month">
            {date.month}
            <br />
            {date.weekday}
          </span>
        </div>

        <h3 className="ss-event__title">{title}</h3>

        <ul className="ss-event__meta">
          <li>
            <CalendarDays size={16} aria-hidden="true" />
            <span className="ss-visually-hidden">Date: </span>
            {date.full}
          </li>
          {time && (
            <li>
              <Clock size={16} aria-hidden="true" />
              <span className="ss-visually-hidden">Time: </span>
              {time}
            </li>
          )}
          {place.length > 0 && (
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span className="ss-visually-hidden">Venue: </span>
              {place.join(', ')}
            </li>
          )}
        </ul>

        <div className="ss-event__stub">
          <div className="ss-event__actions">
            {event.ticketing_url && (
              <a
                className="ss-event__external"
                href={event.ticketing_url}
                target="_blank"
                rel="noreferrer"
                aria-label={`External tickets for ${title} (opens in a new tab)`}
              >
                <ArrowUpRight size={18} />
              </a>
            )}
            <button type="button" className="ss-btn ss-btn--primary ss-btn--sm" onClick={() => onBook(event)}>
              Book Tickets <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default EventCard;
