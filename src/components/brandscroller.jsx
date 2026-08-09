import React from 'react';
import './brandscroller.css';

const venues = [
  { logo: '/images/venues/Venue logos for website/Aaromale Logo.png', name: 'Aaromale' },
  { logo: '/images/venues/Venue logos for website/Amaha.png', name: 'Amaha' },
  { logo: '/images/venues/Venue logos for website/CAT CAFE LOGO_star.png', name: 'The Cat Cafe' },
  { logo: '/images/venues/Venue logos for website/Comedy County.png', name: 'Comedy County' },
  { logo: '/images/venues/Venue logos for website/Costa Coffee.png', name: 'Costa Coffee' },
  { logo: '/images/venues/Venue logos for website/Garuda Mall.png', name: 'Garuda Mall' },
  { logo: '/images/venues/Venue logos for website/Horizontal logo black.png', name: 'Under The Mango Tree' },
  { logo: '/images/venues/Venue logos for website/Jashn_Studios-removebg-preview.png', name: 'Jashn Studios' },
  { logo: '/images/venues/Venue logos for website/Logo.jpg', name: 'The Piano Man' },
  { logo: '/images/venues/Venue logos for website/Method.png', name: 'Method' },
  { logo: '/images/venues/Venue logos for website/Mukti Manch.jpg', name: 'Mukti Manch' },
  { logo: '/images/venues/Venue logos for website/NBC.jpeg', name: 'Nothing Before Coffee' },
  { logo: '/images/venues/Venue logos for website/Roadies Koffeehouz.jpeg', name: 'Roadies Koffeehouz' },
  { logo: '/images/venues/Venue logos for website/SOCIAL Logo.avif', name: 'Social' },
  { logo: '/images/venues/Venue logos for website/Sheroes.jpeg', name: 'Sheroes Hangout' },
  { logo: '/images/venues/Venue logos for website/Starbucks logo.png', name: 'Starbucks' },
  { logo: '/images/venues/Venue logos for website/TBC original-01-1.png', name: 'The Boardroom Cafe' },
  { logo: '/images/venues/Venue logos for website/WhatsApp Image 2025-07-04 at 7.45.49 PM.jpeg', name: 'The Third Space' },
  { logo: '/images/venues/Venue logos for website/housr_co_living_logo.jpeg', name: 'Housr' },
  { logo: '/images/venues/Venue logos for website/tapri.jpeg', name: 'Tapri' },
  { logo: '/images/venues/Venue logos for website/tot studio.jpeg', name: 'Tales Over Tea' },
];

const BrandScroller = () => {
  return (
    <div className="brand-scroller-wrapper">
      <div className="brand-scroller">
        {venues.concat(venues).map((venue, index) => (
          <div className="brand-card" key={index}>
            <div className="brand-logo-container">
              <img src={venue.logo} alt={venue.name} />
            </div>
            <span className="brand-name">{venue.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandScroller;
