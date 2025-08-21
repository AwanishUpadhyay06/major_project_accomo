import React from 'react';
import { FaHome, FaEnvelope, FaPhone } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-secondary-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <FaHome className="h-6 w-6 text-primary-400" />
              <span className="text-xl font-bold">Accommodation Finder</span>
            </div>
            <p className="text-secondary-300">
              Find your perfect rental property with ease. Connect with property owners and discover amazing places to call home.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-secondary-300 hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/login" className="text-secondary-300 hover:text-white transition-colors">
                  Login
                </a>
              </li>
              <li>
                <a href="/register" className="text-secondary-300 hover:text-white transition-colors">
                  Register
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact Us</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-secondary-300">
                <FaEnvelope className="h-4 w-4" />
                <span>support@accommodationfinder.com</span>
              </div>
              <div className="flex items-center space-x-2 text-secondary-300">
                <FaPhone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-secondary-700 mt-8 pt-8 text-center">
          <p className="text-secondary-300">
            © {new Date().getFullYear()} Accommodation Finder. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 