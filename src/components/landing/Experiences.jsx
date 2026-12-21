import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EXPERIENCES } from '../../data/media';
import SectionHeading from './SectionHeading';
import { EASE } from './motion';
import './Experiences.css';

const cardIn = {
  hidden: { opacity: 0, y: 60 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay: (i % 2) * 0.12 } }),
};

function Experiences() {
  return (
    <section className="ss-section ss-section--alt ss-exp" aria-labelledby="ss-exp-title">
      <div className="ss-container">
        <SectionHeading
          id="ss-exp-title"
          eyebrow="Discover experiences"
          title={
            <>
              Find Your Kind <br />
              of <em>Experience.</em>
            </>
          }
        />

        <div className="ss-exp__grid">
          {EXPERIENCES.map((exp, i) => (
            <motion.a
              key={exp.id}
              href="#events"
              className={`ss-exp__card ss-exp__card--${i + 1}`}
              variants={cardIn}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              aria-label={`${exp.title}: ${exp.description} See upcoming events.`}
            >
              <img src={exp.image} alt={exp.alt} loading="lazy" decoding="async" style={{ objectPosition: exp.position }} />
              <span className="ss-exp__shade" aria-hidden="true" />
              <span className="ss-exp__num" aria-hidden="true">
                0{i + 1}
              </span>
              <span className="ss-exp__content">
                <span className="ss-exp__title">{exp.title}</span>
                <span className="ss-exp__desc">{exp.description}</span>
              </span>
              <span className="ss-exp__arrow" aria-hidden="true">
                <ArrowUpRight size={22} />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experiences;
