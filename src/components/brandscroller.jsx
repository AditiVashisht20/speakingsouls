import React from 'react';
import './brandscroller.css';

const brands = [
  '/images/adidas.png',
  '/images/audi.jpg',
  '/images/lays.jpg',
  '/images/mcd.png',
  '/images/puma.png',
  '/images/zara.png',
];

const BrandScroller = () => {
  return (
    <div className="brand-scroller-wrapper">
      <div className="brand-scroller">
        {brands.concat(brands).map((brand, index) => (
          <div className="brand-logo" key={index}>
            <img src={brand} alt={`Brand ${index + 1}`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandScroller;
