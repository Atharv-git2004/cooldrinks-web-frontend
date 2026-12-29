import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { ArcticLogo } from "./Navbar";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative w-full bg-[#04070c] border-t border-white/10 pt-14 pb-28 md:pb-8 px-5 sm:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-white relative z-10">
        {/* Brand */}
        <div className="space-y-4">
          <Link to="/" className="inline-block">
            <ArcticLogo />
          </Link>
          <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
            Curated ice-cold sodas, energy boosts, and sparkling fruit classics delivered frosty to your door.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {[
              { icon: FaInstagram, label: "Instagram" },
              { icon: FaTwitter, label: "Twitter" },
              { icon: FaFacebook, label: "Facebook" },
              { icon: FaLinkedin, label: "LinkedIn" },
            ].map(({ icon: Icon, label }) => (
              <motion.a
                key={label}
                whileHover={{ y: -2 }}
                href="#"
                onClick={(e) => e.preventDefault()}
                aria-label={label}
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-cyan-400 hover:border-cyan-400/40 transition-colors"
              >
                <Icon className="text-sm" />
              </motion.a>
            ))}
          </div>
        </div>

        {/* Explore */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">Explore</h3>
          <ul className="space-y-2.5 text-sm text-gray-400">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/flavors" className="hover:text-white transition-colors">All Flavors</Link></li>
            <li><Link to="/flavors?category=Energy" className="hover:text-white transition-colors">Energy Drinks</Link></li>
            <li><Link to="/flavors?category=Zero%20Sugar" className="hover:text-white transition-colors">Zero Sugar</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">Our Story</Link></li>
          </ul>
        </div>

        {/* Account */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">Account</h3>
          <ul className="space-y-2.5 text-sm text-gray-400">
            <li><Link to="/profile" className="hover:text-white transition-colors">My Profile</Link></li>
            <li><Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Help & Support</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-4">
          <h3 className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">Reach Us</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li className="flex items-start gap-2.5">
              <FiMapPin className="text-cyan-400 mt-0.5 shrink-0" />
              <span>Marine Drive Hub, Kochi, Kerala 682031</span>
            </li>
            <li className="flex items-center gap-2.5">
              <FiPhone className="text-cyan-400 shrink-0" />
              <span>+91 98470 00247</span>
            </li>
            <li className="flex items-center gap-2.5">
              <FiMail className="text-cyan-400 shrink-0" />
              <span>hello@arcticsip.in</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-500 relative z-10">
        <p>© {currentYear} Arctic Sip. All rights reserved.</p>
        <p className="text-gray-500">Served sub-zero • Use code <span className="text-cyan-400 font-bold">ARCTIC10</span> for 10% off</p>
      </div>

      <div className="absolute -top-20 right-10 w-72 h-72 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
    </footer>
  );
};

export default Footer;
