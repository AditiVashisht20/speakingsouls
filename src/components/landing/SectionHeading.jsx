import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp, stagger, inView } from './motion';

/**
 * Eyebrow label + oversized serif heading + optional supporting text.
 * `align` is "left" (default) or "center".
 */
function SectionHeading({ eyebrow, title, text, align = 'left', id, children }) {
  return (
    <motion.header
      className={`ss-heading ss-heading--${align}`}
      variants={stagger(0.12)}
      {...inView}
    >
      {eyebrow && (
        <motion.p className="ss-eyebrow" variants={fadeUp}>
          <span className="ss-eyebrow__rule" aria-hidden="true" />
          {eyebrow}
        </motion.p>
      )}
      <motion.h2 className="ss-heading__title" id={id} variants={fadeUp}>
        {title}
      </motion.h2>
      {text && (
        <motion.p className="ss-heading__text" variants={fadeUp}>
          {text}
        </motion.p>
      )}
      {children}
    </motion.header>
  );
}

export default SectionHeading;
