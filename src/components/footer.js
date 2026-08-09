import React from 'react';
import './footer.css';
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaWhatsapp } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Brand */}
        <div className="footer-brand">
          <h2>Speaking Souls</h2>
          <p>Your one-stop destination for discovering and booking the best events near you.</p>
        </div>

        {/* Contact Info */}
        <div className="footer-contact">
          <h3>Contact Us</h3>
          <p>📧speakingsouls@gmail.com</p>
          <p>📞 +91 99884 54830</p>
          <p>📍 Chandigarh, India</p>
        </div>

        {/* Social Media */}
        <div className="footer-social">
          <h3>Follow Us</h3>
          <div className="social-icons">
            {/* <a href="https://facebook.com" target="_blank" rel="noreferrer"><FaFacebook /></a> */}
            <a href="https://www.instagram.com/_speakingsouls?igsh=ZjN0amt4d3VqZXFl" target="_blank" rel="noreferrer"><FaInstagram /></a>
            {/* <a href="https://twitter.com" target="_blank" rel="noreferrer"><FaTwitter /></a> */}
            {/* <a href="https://youtube.com" target="_blank" rel="noreferrer"><FaYoutube /></a> */}
            <a href="https://wa.me/9988454830" target="_blank" rel="noreferrer"><FaWhatsapp /></a>
          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Speaking souls. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;