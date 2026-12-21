import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa';
import { GALLERY } from '../../data/media';
import { CONTACT } from '../../data/site';
import SectionHeading from './SectionHeading';
import { EASE } from './motion';
import './Gallery.css';

function Lightbox({ index, onClose, onStep }) {
  const item = GALLERY[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onStep]);

  return (
    <motion.div
      className="ss-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <button type="button" className="ss-lightbox__btn ss-lightbox__close" onClick={onClose} aria-label="Close photo viewer" autoFocus>
        <X size={22} />
      </button>
      <button
        type="button"
        className="ss-lightbox__btn ss-lightbox__prev"
        onClick={(e) => {
          e.stopPropagation();
          onStep(-1);
        }}
        aria-label="Previous photo"
      >
        <ChevronLeft size={24} />
      </button>
      <AnimatePresence mode="wait">
        <motion.figure
          key={index}
          className="ss-lightbox__figure"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.35, ease: EASE }}
          onClick={(e) => e.stopPropagation()}
        >
          <img src={item.src} alt={item.alt} />
          <figcaption>
            <span>{String(index + 1).padStart(2, '0')} / {String(GALLERY.length).padStart(2, '0')}</span>
            {item.alt}
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      <button
        type="button"
        className="ss-lightbox__btn ss-lightbox__next"
        onClick={(e) => {
          e.stopPropagation();
          onStep(1);
        }}
        aria-label="Next photo"
      >
        <ChevronRight size={24} />
      </button>
    </motion.div>
  );
}

function Gallery() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d) => setOpen((i) => (i + d + GALLERY.length) % GALLERY.length), []);

  return (
    <section id="gallery" className="ss-section ss-section--alt ss-gallery" aria-labelledby="ss-gallery-title">
      <div className="ss-container">
        <div className="ss-gallery__head">
          <SectionHeading
            id="ss-gallery-title"
            eyebrow="Event highlights"
            title={
              <>
                A Few Moments <em>Worth Replaying.</em>
              </>
            }
          />
          <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="ss-link ss-gallery__ig">
            <FaInstagram size={18} /> More on Instagram {CONTACT.instagramHandle}
          </a>
        </div>

      </div>

      {/* Infinite strip: the list is rendered twice and the track slides by half its width. */}
      <motion.div
        className="ss-gallery__viewport"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <ul className="ss-gallery__track">
          {[...GALLERY, ...GALLERY].map((item, i) => {
            const copy = i >= GALLERY.length;
            const index = i % GALLERY.length;
            return (
              <li
                key={i}
                className={`ss-gallery__item ss-gallery__item--${item.shape}`}
                aria-hidden={copy ? 'true' : undefined}
              >
                <button
                  type="button"
                  onClick={() => setOpen(index)}
                  aria-label={`View photo: ${item.alt}`}
                  tabIndex={copy ? -1 : undefined}
                >
                  <img src={item.src} alt={copy ? '' : item.alt} loading="lazy" decoding="async" />
                </button>
              </li>
            );
          })}
        </ul>
      </motion.div>

      <AnimatePresence>{open !== null && <Lightbox index={open} onClose={close} onStep={step} />}</AnimatePresence>
    </section>
  );
}

export default Gallery;
