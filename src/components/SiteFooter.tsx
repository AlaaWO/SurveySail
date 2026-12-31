import React from 'react';
import { Mail, Phone, MapPin, Clock, Globe } from 'lucide-react';
import { BrandLogo } from './animation-components/BrandLogo';

export const SiteFooter: React.FC = () => {
  return (
    <footer className="ss-footer">
      <div className="ss-footer-inner">
        <div className="ss-footer-grid">
          {/* Brand Summary */}
          <div className="ss-footer-brand-col">
            <BrandLogo variant="light" className="ss-brand-logo--default" aria-label="SurveySail" />
            <p className="ss-footer-summary">
              Smoothly navigate structured survey design with confidence, configure metadata, craft dynamic questions, and preview responses before launch.
            </p>
          </div>

          {/* Mock Contact Information */}
          <div className="ss-footer-col">
            <h3 className="ss-footer-heading">Contact Us</h3>
            <ul className="ss-footer-list">
              <li className="ss-footer-item">
                <Mail className="ss-icon-3-5 ss-icon-shrink ss-icon-crimson" aria-hidden="true" />
                <a href="mailto:hello@surveysail.io" className="ss-footer-link">
                  hello@surveysail.io
                </a>
              </li>
              <li className="ss-footer-item">
                <Phone className="ss-icon-3-5 ss-icon-shrink ss-icon-crimson" aria-hidden="true" />
                <a href="tel:+15552348910" className="ss-footer-link">
                  +1 (555) 234-8910
                </a>
              </li>
              <li className="ss-footer-item ss-footer-item--top">
                <MapPin className="ss-icon-3-5 ss-icon-shrink ss-footer-pin-icon ss-icon-crimson" aria-hidden="true" />
                <span>410 Harborview Way, Suite 300, Seattle, WA 98101</span>
              </li>
            </ul>
          </div>

          {/* Support & Hours */}
          <div className="ss-footer-col">
            <h3 className="ss-footer-heading">Support & Office Hours</h3>
            <ul className="ss-footer-list">
              <li className="ss-footer-item">
                <Clock className="ss-icon-3-5 ss-icon-shrink ss-icon-powder" aria-hidden="true" />
                <span>Mon – Fri · 8:00 AM – 6:00 PM PST</span>
              </li>
              <li className="ss-footer-item">
                <Mail className="ss-icon-3-5 ss-icon-shrink ss-icon-powder" aria-hidden="true" />
                <a href="mailto:support@surveysail.io" className="ss-footer-link">
                  support@surveysail.io
                </a>
              </li>
              <li className="ss-footer-item">
                <Globe className="ss-icon-3-5 ss-icon-shrink ss-icon-powder" aria-hidden="true" />
                <span>www.surveysail.io</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright Bottom Bar */}
        <div className="ss-footer-bottom">
          <p>© 2026 SurveySail Inc. All rights reserved.</p>
          <p className="ss-footer-tagline">
            SurveySail · Survey Configuration Studio
          </p>
        </div>
      </div>
    </footer>
  );
};
