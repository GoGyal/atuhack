import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github, Code } from 'lucide-react';
import { Button } from './ui/button';
import { projectsData as mockProjectsData } from '../data/mock';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ProjectsSection = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'Malware Analysis', 'Binary Exploitation', 'Tool Development'];

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/projects`);
      if (response.data && response.data.length > 0) {
        setProjects(response.data);
      } else {
        // Use mock data if no projects in DB
        setProjects(mockProjectsData);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      // Fallback to mock data
      setProjects(mockProjectsData);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  return (
    <section id="projects" className="py-24 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12">
          <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
            // Projects & Research
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            My Work
          </h2>
          <div className="w-20 h-1 bg-red-600" />
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-2 font-mono text-sm transition-all border ${
                activeFilter === cat
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-transparent text-neutral-400 border-neutral-700 hover:border-neutral-500 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className={`group bg-neutral-950 border border-neutral-800 hover:border-red-600/50 transition-all duration-300 flex flex-col ${
                project.featured ? 'lg:col-span-2 lg:row-span-1' : ''
              }`}
            >
              {/* Card Header */}
              <div className="p-6 border-b border-neutral-800">
                <div className="flex items-start justify-between mb-4">
                  <span className="px-3 py-1 bg-red-600/10 text-red-500 font-mono text-xs">
                    {project.category}
                  </span>
                  <div className="flex gap-2">
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-neutral-500 hover:text-white transition-colors"
                      >
                        <Github className="w-5 h-5" />
                      </a>
                    )}
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        className="text-neutral-500 hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-red-500 transition-colors">
                  {project.title}
                </h3>
                <p className="text-neutral-500 text-sm leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Code Snippet */}
              {(project.code_snippet || project.codeSnippet) && (
                <div className="p-4 bg-neutral-900/50 flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <Code className="w-4 h-4 text-neutral-500" />
                    <span className="text-neutral-500 font-mono text-xs">snippet</span>
                  </div>
                  <pre className="text-xs text-neutral-400 font-mono overflow-x-auto">
                    <code>{project.code_snippet || project.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Tech Stack */}
              <div className="p-4 border-t border-neutral-800 mt-auto">
                <div className="flex flex-wrap gap-2">
                  {project.tech.map((tech, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-neutral-900 text-neutral-400 font-mono text-xs border border-neutral-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Link */}
        <div className="mt-12 text-center">
          <Link to="/projects">
            <Button
              variant="outline"
              className="bg-transparent border border-neutral-700 text-white font-mono px-8 py-3 rounded-none hover:bg-neutral-900 hover:border-neutral-600 transition-all"
            >
              View All Projects
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
