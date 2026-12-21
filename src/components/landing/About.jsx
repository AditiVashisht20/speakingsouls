import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, Mic } from 'lucide-react';
import { ABOUT_COLLAGE } from '../../data/media';
import { fadeUp, stagger, inView } from './motion';
import './About.css';

function About() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const slow = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);
  const fast = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [90, -90]);
  const [main, second, third] = ABOUT_COLLAGE;

  return (
    <section id="about" className="ss-section ss-about" ref={ref} aria-labelledby="ss-about-title">
      <div className="ss-container ss-about__grid">
        <motion.div className="ss-about__text" variants={stagger(0.12)} {...inView}>
          <motion.p className="ss-eyebrow" variants={fadeUp}>
            <span className="ss-eyebrow__rule" aria-hidden="true" />
            About Speaking Souls
          </motion.p>
          <motion.h2 id="ss-about-title" className="ss-about__title" variants={fadeUp}>
            More Than Just a Stage. <em>It&rsquo;s a Community.</em>
          </motion.h2>
          <motion.p className="ss-about__lead" variants={fadeUp}>
            Speaking Souls brings people together through the power of laughter, poetry, storytelling and live
            performances.
          </motion.p>
          <motion.p className="ss-about__body" variants={fadeUp}>
            We create spaces where artists find their voice, audiences discover new experiences and every event becomes
            a memory worth keeping.
          </motion.p>
          <motion.div variants={fadeUp}>
            <a href="#why" className="ss-btn ss-btn--ghost">
              Know Our Story <ArrowRight size={18} />
            </a>
          </motion.div>
        </motion.div>

        <motion.div className="ss-about__collage" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
          <motion.figure
            className="ss-about__img ss-about__img--main"
            variants={{
              hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
              visible: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            <img src={main.src} alt={main.alt} loading="lazy" decoding="async" style={{ objectPosition: main.position }} />
          </motion.figure>

          <motion.figure className="ss-about__img ss-about__img--top" style={{ y: fast }}>
            <img src={second.src} alt={second.alt} loading="lazy" decoding="async" />
          </motion.figure>

          <motion.figure className="ss-about__img ss-about__img--bottom" style={{ y: slow }}>
            <img src={third.src} alt={third.alt} loading="lazy" decoding="async" />
          </motion.figure>

          <div className="ss-about__seal" aria-hidden="true">
            <svg className="ss-about__seal-ring" viewBox="0 0 120 120">
              <defs>
                <path id="ss-seal-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
              </defs>
              <text>
                <textPath href="#ss-seal-path">Speaking Souls · Comedy · Poetry · Open Mic ·</textPath>
              </text>
            </svg>
            <Mic size={22} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default About;
