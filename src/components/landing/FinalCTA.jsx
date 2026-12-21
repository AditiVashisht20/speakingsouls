import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { FINAL_CTA_IMAGE } from '../../data/media';
import { fadeUp, stagger, inView } from './motion';
import './FinalCTA.css';

function FinalCTA() {
  return (
    <section className="ss-final ss-dark" aria-labelledby="ss-final-title">
      <motion.img
        className="ss-final__img"
        src={FINAL_CTA_IMAGE.src}
        alt={FINAL_CTA_IMAGE.alt}
        loading="lazy"
        decoding="async"
        initial={{ scale: 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="ss-final__shade" aria-hidden="true" />
      <div className="ss-final__beam" aria-hidden="true" />

      <motion.div className="ss-container ss-final__inner" variants={stagger(0.14)} {...inView}>
        <motion.p className="ss-eyebrow" variants={fadeUp}>
          <span className="ss-eyebrow__rule" aria-hidden="true" />
          The stage is set
        </motion.p>
        <motion.h2 id="ss-final-title" className="ss-final__title" variants={fadeUp}>
          Your Next Unforgettable Evening <em>Starts Here.</em>
        </motion.h2>
        <motion.p className="ss-final__text" variants={fadeUp}>
          Explore upcoming shows and be part of something extraordinary.
        </motion.p>
        <motion.div variants={fadeUp}>
          <a href="#events" className="ss-btn ss-btn--primary">
            Explore Events <ArrowRight size={18} />
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default FinalCTA;
