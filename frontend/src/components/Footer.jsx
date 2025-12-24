import React from 'react';
import { Terminal, ArrowUp, Github, Twitter, Linkedin, Mail } from 'lucide-react';
import { profileData } from '../data/mock';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Projects', href: '#projects' },
    { name: 'Skills', href: '#skills' },
    { name: 'Blog', href: '#blog' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <footer className="bg-black border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-12 grid md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <a href="#" className="flex items-center gap-2 text-white font-mono text-lg font-bold">
              <Terminal className="w-5 h-5 text-red-500" />
              <span>{profileData.name}</span>
            </a>
            <p className="text-neutral-500 text-sm leading-relaxed">
              Reverse engineer and security researcher. Breaking binaries, building defenses.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-mono text-sm mb-4">
              <span className="text-red-500">$</span> Navigation
            </h4>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-neutral-500 hover:text-white text-sm transition-colors"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-white font-mono text-sm mb-4">
              <span className="text-red-500">$</span> Connect
            </h4>
            <div className="flex gap-3">
              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={profileData.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href={profileData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${profileData.email}`}
                className="p-2 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
            <p className="text-neutral-600 text-xs mt-4 font-mono">
              {profileData.email}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-neutral-900 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-neutral-600 text-sm font-mono">
            &copy; {currentYear} {profileData.name}. All rights reserved.
          </p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 text-neutral-500 hover:text-white text-sm font-mono transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
