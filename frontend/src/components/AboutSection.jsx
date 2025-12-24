import React from 'react';
import { Bug, Cpu, Wrench, Shield } from 'lucide-react';
import { aboutData } from '../data/mock';

const iconMap = {
  Bug: Bug,
  Cpu: Cpu,
  Wrench: Wrench,
  Shield: Shield,
};

const AboutSection = () => {
  return (
    <section id="about" className="py-24 bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-16">
          <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
            // About Me
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Who I Am
          </h2>
          <div className="w-20 h-1 bg-red-600" />
        </div>

        <div className="grid lg:grid-cols-2 gap-16">
          {/* Bio */}
          <div className="space-y-6">
            <p className="text-neutral-400 text-lg leading-relaxed">
              {aboutData.bio}
            </p>
            <p className="text-neutral-500 leading-relaxed">
              When I'm not reversing binaries, I contribute to open-source security tools,
              write technical blog posts, and occasionally speak at security conferences.
              I believe in responsible disclosure and making the digital world a safer place.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-6 pt-8">
              {aboutData.stats.map((stat, index) => (
                <div
                  key={index}
                  className="border-l-2 border-red-600 pl-4 py-2"
                >
                  <p className="text-3xl font-bold text-white font-mono">
                    {stat.value}
                  </p>
                  <p className="text-neutral-500 text-sm mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Specializations */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-white mb-6 font-mono">
              <span className="text-red-500">$</span> Specializations
            </h3>
            {aboutData.specializations.map((spec, index) => {
              const IconComponent = iconMap[spec.icon] || Shield;
              return (
                <div
                  key={index}
                  className="group bg-neutral-900/50 border border-neutral-800 p-6 hover:border-red-600/50 transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-red-600/10 text-red-500 rounded group-hover:bg-red-600/20 transition-colors">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold mb-2">{spec.title}</h4>
                      <p className="text-neutral-500 text-sm leading-relaxed">
                        {spec.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
