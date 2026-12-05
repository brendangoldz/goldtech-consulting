import React from 'react';
import { motion } from 'framer-motion';
import {
  FaEnvelope,
  FaMapMarkerAlt,
  FaLinkedin,
  FaFacebookF,
  FaGithub
} from 'react-icons/fa';
import PropTypes from 'prop-types';

import SectionHeader from '../shared/SectionHeader';
import { useContent } from '../../contexts/ContentContext';
import { getSectionBg } from '../../config/theme';
import { fadeInUp } from '../../utils/animations';

/** Contact options shared by the consulting and marketing pages. */
const ContactSection = ({ variant = 'consulting' }) => {
  const contact = useContent(variant).contact;
  const isMarketing = variant === 'marketing';
  const focusRingClasses = isMarketing
    ? 'focus:ring-marketing-primary/40'
    : 'focus:ring-gold/40';
  const hoverPanelClasses = isMarketing
    ? 'hover:bg-marketing-bg'
    : 'hover:bg-lightGray';
  const hoverAccentClasses = isMarketing
    ? 'hover:text-marketing-primary'
    : 'hover:text-gold';
  const panelClasses = 'rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8';
  const socialLinkClasses = `rounded-lg border p-2 transition-colors focus:outline-none focus:ring-2 ${hoverPanelClasses} ${focusRingClasses}`;
  const socialIconClasses = `text-navy transition-colors ${hoverAccentClasses}`;
  
  const email = typeof contact.email === 'string' ? contact.email.trim() : '';
  const emailLink = /^[^\s@?&#:]+@[^\s@?&#:]+\.[^\s@?&#:]+$/.test(email) ? `mailto:${email}` : '';

  return (
    <section 
      id="contact" 
      className={`py-20 ${getSectionBg(variant)}`}
      aria-labelledby="contact-heading"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Let's talk"
          title="Start Your Project"
          titleId="contact-heading"
          subtitle="Tell us a bit about your goals. We'll follow up with a short discovery call and a clear plan."
          variant={variant}
        />

        <div className="grid md:grid-cols-5 gap-8">
          <motion.div
            className={`md:col-span-3 ${panelClasses}`}
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.2 }}
          >
            <h3 className="text-xl font-medium text-navy mb-3">Tell us about your project</h3>
            {emailLink ? (
              <>
                <p className="text-gray-700 mb-4">
                  Email us with a short description of what you’re looking for. This opens your email app so you can review and send the message yourself.
                </p>
                <a
                  href={emailLink}
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 font-medium text-navy border border-gray-200 focus:outline-none focus:ring-2 ${focusRingClasses} ${hoverPanelClasses}`}
                >
                  <FaEnvelope aria-hidden="true" />
                  Email us
                </a>
              </>
            ) : (
              <p className="text-gray-700">An email address is not available here right now. Please use the contact links when listed.</p>
            )}
          </motion.div>

          {/* Contact Information */}
          <motion.div
            className={`md:col-span-2 ${panelClasses}`}
            variants={fadeInUp}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.2 }}
          >
            <h3 className="font-normal text-navy mb-4">
              Contact Info
            </h3>
            <ul className="space-y-3 text-gray-700">
              {emailLink && <li className="flex items-start">
                <FaEnvelope className={`${isMarketing ? 'text-marketing-primary' : 'text-gold'} mr-3 flex-shrink-0`} aria-hidden="true" />
                <a 
                  href={emailLink}
                  className={`${hoverAccentClasses} break-all rounded transition-colors focus:outline-none focus:ring-2 ${focusRingClasses} text-sm`}
                >
                  {email}
                </a>
              </li>}
              <li className="flex items-start">
                <FaMapMarkerAlt className={`${isMarketing ? 'text-marketing-primary' : 'text-gold'} mr-3 flex-shrink-0 `} aria-hidden="true" />
                <p className="text-sm">{contact.location}</p>
              </li>
            </ul>
            
            <div className="mt-6">
              <h4 className="font-normal text-navy mb-3">Connect with us</h4>
              <div className="flex space-x-4">
                {contact.socialLinks.linkedin && (
                  <a 
                    href={contact.socialLinks.linkedin} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={socialLinkClasses}
                    aria-label="Connect on LinkedIn"
                  >
                    <FaLinkedin className={socialIconClasses} aria-hidden="true" />
                  </a>
                )}
                {contact.socialLinks.facebook && (
                  <a 
                    href={contact.socialLinks.facebook} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={socialLinkClasses}
                    aria-label="Connect on Facebook"
                  >
                    <FaFacebookF className={socialIconClasses} aria-hidden="true" />
                  </a>
                )}
                {contact.socialLinks.github && (
                  <a 
                    href={contact.socialLinks.github} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={socialLinkClasses}
                    aria-label="View GitHub profile"
                  >
                    <FaGithub className={socialIconClasses} aria-hidden="true" />
                  </a>
                )}
                {contact.socialLinks.upwork && (
                  <a 
                    href={contact.socialLinks.upwork} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={socialLinkClasses}
                    aria-label="View Upwork profile"
                  >
                    <svg 
                      className={`h-5 w-5 ${socialIconClasses}`}
                      viewBox="0 0 56.7 56.7" 
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M42.4,17.7c-5.3,0-9.3,3.5-10.9,9c-2.5-3.9-4.5-8.3-5.6-12.1h-5.6v14.7c0,2.9-2.4,5.3-5.3,5.3c-2.9,0-5.3-2.4-5.3-5.3V14.7  H4.3v14.7c0,6.1,4.9,11,10.9,11c6,0,10.9-4.9,10.9-11v-2.5c1.1,2.2,2.5,4.6,4,6.7l-3.5,16.3h5.7L34.7,38c2.2,1.4,4.7,2.2,7.7,2.2  c6.1,0,11.1-5,11.1-11.4C53.5,22.7,48.5,17.7,42.4,17.7z M42.4,34.6c-2.2,0-4.5-1-6.3-2.5l0.6-2.2v-0.1c0.4-2.4,1.7-6.4,5.8-6.4  c3.1,0,5.6,2.5,5.6,5.6C48,32.1,45.3,34.6,42.4,34.6z"/>
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

ContactSection.propTypes = {
  variant: PropTypes.oneOf(['consulting', 'marketing'])
};

export default ContactSection;
