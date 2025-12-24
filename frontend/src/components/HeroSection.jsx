import React from 'react';
import { ArrowDown, Github, Twitter, Linkedin } from 'lucide-react';
import { Button } from './ui/button';
import TerminalText from './TerminalText';
import { profileData, terminalLines } from '../data/mock';

const HeroSection = () => {
  const scrollToAbout = () => {
    document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* Glitch Lines */}
      <div className="absolute top-1/4 left-0 w-full h-px bg-red-500/20" />
      <div className="absolute top-2/3 left-0 w-full h-px bg-red-500/10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <p className="text-red-500 font-mono text-sm tracking-wider uppercase">
                // Security Researcher
              </p>
              <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
                {profileData.name}
              </h1>
              <p className="text-xl md:text-2xl text-neutral-400 font-light">
                {profileData.tagline}
              </p>
            </div>

            <p className="text-neutral-500 text-lg max-w-lg">
              Reverse engineer specialized in malware analysis, binary exploitation,
              and security tool development. Breaking things to make them stronger.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-red-600 hover:bg-red-700 text-white font-mono px-6 py-3 rounded-none border border-red-600 transition-all hover:shadow-lg hover:shadow-red-600/20"
              >
                View Projects
              </Button>
              <Button
                onClick={() => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })}
                variant="outline"
                className="bg-transparent border border-neutral-700 text-white font-mono px-6 py-3 rounded-none hover:bg-neutral-900 hover:border-neutral-600 transition-all"
              >
                Contact Me
              </Button>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4 pt-4">
              <a
                href={profileData.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-500 hover:text-white transition-colors p-2 hover:bg-neutral-900 rounded"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href={profileData.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-500 hover:text-white transition-colors p-2 hover:bg-neutral-900 rounded"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href={profileData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-500 hover:text-white transition-colors p-2 hover:bg-neutral-900 rounded"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Right Content - Terminal */}
          <div className="relative">
            <div className="bg-neutral-950 border border-neutral-800 rounded-lg overflow-hidden shadow-2xl">
              {/* Terminal Header */}
              <div className="bg-neutral-900 px-4 py-3 flex items-center gap-2 border-b border-neutral-800">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-4 text-neutral-500 font-mono text-xs">~/neverstare</span>
              </div>
              {/* Terminal Body */}
              <div className="p-6 min-h-[300px]">
                <TerminalText lines={terminalLines} typingSpeed={40} lineDelay={800} />
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 border border-red-500/20 rounded-lg" />
            <div className="absolute -bottom-4 -left-4 w-16 h-16 border border-neutral-800 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        onClick={scrollToAbout}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-neutral-500 hover:text-white transition-colors animate-bounce"
      >
        <ArrowDown className="w-6 h-6" />
      </button>
    </section>
  );
};

export default HeroSection;
