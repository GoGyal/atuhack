import React, { useState, useEffect, useRef } from 'react';
import { skillsData as mockSkillsData } from '../data/mock';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const SkillBar = ({ name, level, isVisible }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (isVisible) {
      const timeout = setTimeout(() => {
        setWidth(level);
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [isVisible, level]);

  return (
    <div className="mb-4">
      <div className="flex justify-between mb-2">
        <span className="text-neutral-300 text-sm font-mono">{name}</span>
        <span className="text-red-500 text-sm font-mono">{level}%</span>
      </div>
      <div className="h-2 bg-neutral-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-1000 ease-out"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};

const SkillsSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const [skillsData, setSkillsData] = useState({ categories: mockSkillsData.categories });
  const sectionRef = useRef(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/skills`);
      if (response.data && response.data.length > 0) {
        setSkillsData({ categories: response.data });
      }
    } catch (error) {
      console.error('Failed to fetch skills:', error);
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills" ref={sectionRef} className="py-24 bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12">
          <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
            // Technical Skills
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Expertise
          </h2>
          <div className="w-20 h-1 bg-red-600" />
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Category Tabs - Desktop Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-2">
              {skillsData.categories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => setActiveCategory(index)}
                  className={`w-full text-left px-4 py-3 font-mono text-sm transition-all border-l-2 ${
                    activeCategory === index
                      ? 'bg-neutral-900 border-red-500 text-white'
                      : 'bg-transparent border-neutral-800 text-neutral-500 hover:text-white hover:border-neutral-600'
                  }`}
                >
                  <span className="text-red-500 mr-2">$</span>
                  {category.name}
                </button>
              ))}
            </div>

            {/* Radar-style visualization */}
            <div className="mt-8 hidden lg:block">
              <div className="relative w-full aspect-square max-w-[250px] mx-auto">
                {/* Background circles */}
                {[100, 75, 50, 25].map((size) => (
                  <div
                    key={size}
                    className="absolute border border-neutral-800 rounded-full"
                    style={{
                      width: `${size}%`,
                      height: `${size}%`,
                      top: `${(100 - size) / 2}%`,
                      left: `${(100 - size) / 2}%`,
                    }}
                  />
                ))}
                {/* Skill points */}
                {skillsData.categories[activeCategory].skills.map((skill, index) => {
                  const angle = (index / 4) * 2 * Math.PI - Math.PI / 2;
                  const radius = (skill.level / 100) * 45;
                  const x = 50 + radius * Math.cos(angle);
                  const y = 50 + radius * Math.sin(angle);
                  return (
                    <div
                      key={index}
                      className="absolute w-3 h-3 bg-red-500 rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700"
                      style={{
                        left: `${isVisible ? x : 50}%`,
                        top: `${isVisible ? y : 50}%`,
                        opacity: isVisible ? 1 : 0,
                      }}
                      title={skill.name}
                    />
                  );
                })}
                {/* Center dot */}
                <div className="absolute w-2 h-2 bg-neutral-700 rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Skills Bars */}
          <div className="lg:col-span-2">
            <div className="bg-neutral-900/30 border border-neutral-800 p-6 md:p-8">
              <h3 className="text-xl font-semibold text-white mb-6 font-mono">
                {skillsData.categories[activeCategory].name}
              </h3>
              <div className="space-y-6">
                {skillsData.categories[activeCategory].skills.map((skill, index) => (
                  <SkillBar
                    key={index}
                    name={skill.name}
                    level={skill.level}
                    isVisible={isVisible}
                  />
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              {skillsData.categories.map((cat, index) => (
                <div
                  key={index}
                  className={`p-4 border transition-all cursor-pointer ${
                    activeCategory === index
                      ? 'bg-red-600/10 border-red-600/50'
                      : 'bg-neutral-900/30 border-neutral-800 hover:border-neutral-700'
                  }`}
                  onClick={() => setActiveCategory(index)}
                >
                  <p className="text-2xl font-bold text-white font-mono">
                    {Math.round(
                      cat.skills.reduce((acc, s) => acc + s.level, 0) / cat.skills.length
                    )}%
                  </p>
                  <p className="text-neutral-500 text-xs mt-1 truncate">{cat.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
