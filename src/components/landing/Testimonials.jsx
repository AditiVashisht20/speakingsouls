import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TESTIMONIALS } from '../../data/testimonials';
import { SHOW_PLACEHOLDERS } from '../../config';
import SectionHeading from './SectionHeading';
import { EASE } from './motion';
import './Testimonials.css';

const items = TESTIMONIALS.filter((t) => SHOW_PLACEHOLDERS || !t.placeholder);

function Testimonials() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  const go = (d) => {
    setDirection(d);
    setIndex((i) => (i + d + items.length) % items.length);
  };

  useEffect(() => {
    if (paused || reduce || items.length < 2) return undefined;
    const t = setTimeout(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % items.length);
    }, 7000);
    return () => clearTimeout(t);
  }, [index, paused, reduce]);

  if (items.length === 0) return null;
  const current = items[index];

  return (
    <section className="ss-section ss-testimonials" aria-labelledby="ss-testimonials-title">
      <div className="ss-container">
        <SectionHeading
          id="ss-testimonials-title"
          eyebrow="In their words"
          align="center"
          title={
            <>
              Words That Make It <em>Worthwhile.</em>
            </>
          }
        />

        <div
          className="ss-quote"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          aria-roledescription="carousel"
        >
          <span className="ss-quote__mark" aria-hidden="true">
            &ldquo;
          </span>

          <div className="ss-quote__stage" aria-live="polite">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.figure
                key={index}
                className="ss-quote__figure"
                custom={direction}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                {current.placeholder && <span className="ss-quote__placeholder">Placeholder — not a real review</span>}
                <blockquote>{current.quote}</blockquote>
                <figcaption>
                  <strong>{current.name}</strong>
                  <span>{current.event}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          {items.length > 1 && (
            <div className="ss-quote__controls">
              <button type="button" className="ss-quote__btn" onClick={() => go(-1)} aria-label="Previous testimonial">
                <ChevronLeft size={20} />
              </button>
              <div className="ss-quote__dots">
                {items.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`ss-quote__dot ${i === index ? 'is-active' : ''}`}
                    onClick={() => {
                      setDirection(i > index ? 1 : -1);
                      setIndex(i);
                    }}
                    aria-label={`Show testimonial ${i + 1} of ${items.length}`}
                    aria-current={i === index ? 'true' : undefined}
                  />
                ))}
              </div>
              <button type="button" className="ss-quote__btn" onClick={() => go(1)} aria-label="Next testimonial">
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
