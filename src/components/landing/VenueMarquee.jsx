import React from 'react';
import { VENUES } from '../../data/venues';
import './VenueMarquee.css';

function VenueMarquee() {
  return (
    <section className="ss-venues" aria-labelledby="ss-venues-title">
      <div className="ss-container ss-venues__head">
        <h2 id="ss-venues-title" className="ss-venues__title">
          Hosted at &amp; with
        </h2>
        <span className="ss-venues__rule" aria-hidden="true" />
        <span className="ss-venues__count">{VENUES.length}+ venues &amp; brands</span>
      </div>

      <div className="ss-venues__viewport">
        <ul className="ss-venues__track">
          {[...VENUES, ...VENUES].map((v, i) => (
            <li key={i} className="ss-venues__item" aria-hidden={i >= VENUES.length ? 'true' : undefined}>
              <span className="ss-venues__logo">
                <img src={v.logo} alt={i >= VENUES.length ? '' : v.name} loading="lazy" decoding="async" />
              </span>
              <span className="ss-venues__name">{v.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default VenueMarquee;
