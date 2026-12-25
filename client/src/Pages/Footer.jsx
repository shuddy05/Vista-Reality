import React from "react";
import { Link } from "react-router-dom";
import { FaFacebookF, FaSquareInstagram } from "react-icons/fa6";
import { FaYoutube, FaLinkedinIn } from "react-icons/fa";

const FOOTER_LINKS = [
  { label: "Home", to: "/" },
  { label: "Properties", to: "/properties" },
  { label: "About", to: "/#about" },
  { label: "Saved Properties", to: "/saved-properties" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", icon: FaFacebookF, href: "https://facebook.com" },
  { label: "Instagram", icon: FaSquareInstagram, href: "https://instagram.com" },
  { label: "YouTube", icon: FaYoutube, href: "https://youtube.com" },
  { label: "LinkedIn", icon: FaLinkedinIn, href: "https://linkedin.com" },
];

const Footer = () => {
  return (
    <footer id="contact" className="bg-surface-dark text-white">
      <div className="layout flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:justify-between py-12 md:py-16 gap-8 sm:gap-6">
        <p className="text-[36px] sm:text-[48px] md:text-[56px] leading-tight font-bold">
          Find
          <br />
          Your
          <br />
          Dream
          <br />
          Home
        </p>

        <div className="text-[14px] flex flex-col justify-between gap-8 sm:gap-6">
          <nav aria-label="Footer navigation">
            <ul className="flex flex-col gap-2.5">
              {FOOTER_LINKS.map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="transition-colors text-white/80 hover:text-brand"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-2">
              Contact Us
            </h2>
            <a
              href="tel:+2348108879508"
              className="block text-sm hover:text-brand transition-colors"
            >
              +234 810 887 9508
            </a>
            <a
              href="mailto:horlabodehyibrahim@gmail.com"
              className="block text-sm text-white/80 hover:text-brand transition-colors mt-0.5"
            >
              horlabodehyibrahim@gmail.com
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center sm:items-end justify-between gap-6">
          <p className="text-white/70 text-sm">
            © {new Date().getFullYear()} Vista Realty — All rights reserved
          </p>
          <div className="flex gap-4 text-xl">
            {SOCIAL_LINKS.map((item) => {
              const SocialIcon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors text-white/80 hover:text-brand"
                  aria-label={`Vista Realty on ${item.label}`}
                >
                  <SocialIcon />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
