import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { NAV_LINKS, CONTACT } from '../../data/site';
import { EASE } from './motion';
import './Navbar.css';

export function Wordmark({ as: Tag = 'a', ...props }) {
  return (
    <Tag className="ss-wordmark" {...props}>
      <span className="ss-wordmark__speaking">Speaking</span>
      <span className="ss-wordmark__souls">Souls</span>
      <span className="ss-wordmark__dot" aria-hidden="true" />
    </Tag>
  );
}

export function Logo({ ...props }) {
  return (
    <a className="ss-logo" {...props}>
      <img src="/images/speaking-souls-logo.png" alt="Speaking Souls" width="420" height="363" />
    </a>
  );
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll and allow Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className={`ss-nav ${scrolled || open ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}>
      <div className="ss-nav__inner ss-container">
        <Logo href="#home" aria-label="Speaking Souls — home" onClick={() => setOpen(false)} />

        <nav className="ss-nav__links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`ss-nav__link ${active === link.href.slice(1) ? 'is-active' : ''}`}
              aria-current={active === link.href.slice(1) ? 'true' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a href="#events" className="ss-btn ss-btn--primary ss-btn--sm ss-nav__cta">
          Explore Events
        </a>

        <button
          type="button"
          className="ss-nav__toggle"
          aria-expanded={open}
          aria-controls="ss-mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="ss-mobile-menu"
            className="ss-mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <motion.nav
              aria-label="Mobile"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
            >
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  className="ss-mobile-menu__link"
                  onClick={() => setOpen(false)}
                  variants={{
                    hidden: { opacity: 0, y: 24 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
                  }}
                >
                  <span className="ss-mobile-menu__num">0{i + 1}</span>
                  {link.label}
                </motion.a>
              ))}
            </motion.nav>

            <div className="ss-mobile-menu__foot">
              <a href="#events" className="ss-btn ss-btn--primary" onClick={() => setOpen(false)}>
                Explore Events <ArrowRight size={18} />
              </a>
              <div className="ss-mobile-menu__social">
                <a href={CONTACT.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <FaInstagram size={20} />
                </a>
                <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp">
                  <FaWhatsapp size={20} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
