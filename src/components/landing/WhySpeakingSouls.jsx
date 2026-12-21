import React from 'react';
import { motion } from 'framer-motion';
import SectionHeading from './SectionHeading';
import { EASE } from './motion';
import './WhySpeakingSouls.css';

const REASONS = [
  { title: 'Creative Experiences', text: 'Unique concepts that bring people together.' },
  { title: 'A Platform for Talent', text: 'Giving emerging performers a stage to express themselves.' },
  { title: 'Memorable Events', text: 'Creating moments audiences remember long after the show.' },
  { title: 'Community & Connection', text: 'Building a space for people who love laughter, poetry and art.' },
];

function WhySpeakingSouls() {
  return (
    <section id="why" className="ss-section ss-section--alt ss-why" aria-labelledby="ss-why-title">
      <div className="ss-container">
        <SectionHeading
          id="ss-why-title"
          eyebrow="Why Speaking Souls?"
          title={
            <>
              Built for the people <em>in the room.</em>
            </>
          }
        />

        <ol className="ss-why__grid">
          {REASONS.map((r, i) => (
            <motion.li
              key={r.title}
              className="ss-why__item"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: EASE, delay: i * 0.12 }}
            >
              <span className="ss-why__num" aria-hidden="true">
                0{i + 1}
              </span>
              <h3 className="ss-why__title">{r.title}</h3>
              <p className="ss-why__text">{r.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default WhySpeakingSouls;
