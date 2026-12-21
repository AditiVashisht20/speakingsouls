import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MicVocal } from 'lucide-react';
import { fadeUp, stagger, inView } from './motion';
import './ArtistCTA.css';

const MARQUEE = ['Stand-up', 'Shayari', 'Poetry', 'Storytelling', 'Music', 'Spoken Word', 'Open Mic'];

function ArtistCTA({ onPerform }) {
  return (
    <section className="ss-artist-cta ss-dark" aria-labelledby="ss-artist-cta-title">
      <div className="ss-artist-cta__marquee" aria-hidden="true">
        <div className="ss-artist-cta__track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i}>
              {w} <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      <motion.div className="ss-container ss-artist-cta__inner" variants={stagger(0.12)} {...inView}>
        <motion.span className="ss-artist-cta__icon" variants={fadeUp} aria-hidden="true">
          <MicVocal size={26} />
        </motion.span>
        <motion.h2 id="ss-artist-cta-title" className="ss-artist-cta__title" variants={fadeUp}>
          Got a Voice? <em>We&rsquo;ve Got a Stage.</em>
        </motion.h2>
        <motion.p className="ss-artist-cta__text" variants={fadeUp}>
          Whether you make people laugh, move them with poetry or have a story to tell, Speaking Souls welcomes your
          talent.
        </motion.p>
        <motion.div variants={fadeUp}>
          <button type="button" className="ss-btn ss-btn--primary ss-artist-cta__btn" onClick={onPerform}>
            Perform With Us <ArrowRight size={18} />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default ArtistCTA;
