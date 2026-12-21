import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp, Mail, Phone } from 'lucide-react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { CONTACT, NAV_LINKS } from '../../data/site';
import { EXPERIENCES } from '../../data/media';
import { Wordmark } from './Navbar';
import { fadeUp, inView } from './motion';
import './SiteFooter.css';

function SiteFooter({ onEnquire }) {
  return (
    <footer id="contact" className="ss-footer ss-dark">
      <div className="ss-container">
        <motion.div className="ss-footer__top" variants={fadeUp} {...inView}>
          <h2 className="ss-footer__headline">
            Let&rsquo;s make an <em>evening</em> of it.
          </h2>
          <div className="ss-footer__top-actions">
            <button type="button" className="ss-btn ss-btn--primary" onClick={onEnquire}>
              Send an Enquiry <ArrowRight size={18} />
            </button>
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="ss-btn ss-btn--ghost">
              <FaWhatsapp size={18} /> WhatsApp us
            </a>
          </div>
        </motion.div>

        <div className="ss-footer__grid">
          <div className="ss-footer__brand">
            <Wordmark href="#home" aria-label="Speaking Souls — back to top" />
            <p>
              Comedy nights, shayari evenings, poetry and open mics — live experiences that bring people, stories and
              emotions together.
            </p>
            <div className="ss-footer__social">
              <a href={CONTACT.instagram} target="_blank" rel="noreferrer" aria-label="Speaking Souls on Instagram">
                <FaInstagram size={18} />
              </a>
              <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Speaking Souls on WhatsApp">
                <FaWhatsapp size={18} />
              </a>
              <a href={`mailto:${CONTACT.email}`} aria-label="Email Speaking Souls">
                <Mail size={18} />
              </a>
            </div>
          </div>

          <nav className="ss-footer__col" aria-label="Footer">
            <h3>Navigate</h3>
            <ul>
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ss-footer__col">
            <h3>Experiences</h3>
            <ul>
              {EXPERIENCES.map((e) => (
                <li key={e.id}>
                  <a href="#events">{e.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ss-footer__col">
            <h3>Contact</h3>
            <ul className="ss-footer__contact">
              <li>
                <Mail size={16} aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li>
                <Phone size={16} aria-hidden="true" />
                <a href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a>
              </li>
              <li>
                <FaInstagram size={16} aria-hidden="true" />
                <a href={CONTACT.instagram} target="_blank" rel="noreferrer">
                  {CONTACT.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ss-footer__bottom">
          <p>© {new Date().getFullYear()} Speaking Souls. All rights reserved.</p>
          <a href="#home" className="ss-footer__top-link">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>

      <p className="ss-footer__giant" aria-hidden="true">
        Speaking <em>Souls</em>
      </p>
    </footer>
  );
}

export default SiteFooter;
