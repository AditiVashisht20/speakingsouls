import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../../data/media';
import { EASE } from './motion';
import './Hero.css';

const LINE_ONE = ['Not', 'Just', 'Events.'];
const LINE_TWO = [
  { w: 'Experiences' },
  { w: 'That' },
  { w: 'Stay', accent: true },
  { w: 'With', accent: true },
  { w: 'You.', accent: true },
];

const word = {
  hidden: { y: '110%' },
  visible: { y: '0%', transition: { duration: 1, ease: EASE } },
};

function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '30%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section id="home" className="ss-hero ss-dark" ref={ref} aria-labelledby="ss-hero-title">
      <motion.div className="ss-hero__media" style={{ y: imageY }}>
        <motion.img
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          fetchPriority="high"
          initial={{ scale: reduce ? 1 : 1.14 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 2.8, ease: EASE }}
        />
      </motion.div>
      <div className="ss-hero__shade" aria-hidden="true" />
      <div className="ss-hero__spot" aria-hidden="true" />

      <motion.div className="ss-hero__content ss-container" style={{ y: contentY, opacity: contentOpacity }}>
        <motion.p
          className="ss-hero__label"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
        >
          Comedy <span>·</span> Poetry <span>·</span> Culture <span>·</span> Connection
        </motion.p>

        <motion.h1
          id="ss-hero-title"
          className="ss-hero__title"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.07, delayChildren: 0.45 } } }}
        >
          <span className="ss-hero__line">
            {LINE_ONE.map((w) => (
              <span className="ss-hero__mask" key={w}>
                <motion.span className="ss-hero__word" variants={word}>
                  {w}
                </motion.span>
              </span>
            ))}
          </span>
          <span className="ss-hero__line">
            {LINE_TWO.map(({ w, accent }) => (
              <span className="ss-hero__mask" key={w}>
                <motion.span className={`ss-hero__word ${accent ? 'is-accent' : ''}`} variants={word}>
                  {w}
                </motion.span>
              </span>
            ))}
          </span>
        </motion.h1>

        <motion.div
          className="ss-hero__bottom"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.25, ease: EASE }}
        >
          <p className="ss-hero__text">
            From laughter-filled comedy nights to soulful poetry sessions, discover experiences that bring
            people, stories and emotions together.
          </p>
          <div className="ss-hero__actions">
            <a href="#events" className="ss-btn ss-btn--primary">
              Explore Upcoming Events <ArrowRight size={18} />
            </a>
            <a href="#about" className="ss-btn ss-btn--ghost">
              Discover Our Story
            </a>
          </div>
        </motion.div>
      </motion.div>

      <motion.a
        href="#events"
        className="ss-hero__scroll"
        aria-label="Scroll to upcoming events"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
      >
        <span>Scroll</span>
        <span className="ss-hero__scroll-line" aria-hidden="true" />
      </motion.a>
    </section>
  );
}

export default Hero;
