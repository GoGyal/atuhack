import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { ExternalLink, Github, Code, Filter } from 'lucide-react';
import { projectsData as mockProjectsData } from '../data/mock';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [categories, setCategories] = useState(['All']);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/projects`);
      if (response.data && response.data.length > 0) {
        setProjects(response.data);
        // Extract unique categories
        const cats = ['All', ...new Set(response.data.map(p => p.category).filter(Boolean))];
        setCategories(cats);
      } else {
        setProjects(mockProjectsData);
        const cats = ['All', ...new Set(mockProjectsData.map(p => p.category).filter(Boolean))];
        setCategories(cats);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      setProjects(mockProjectsData);
      const cats = ['All', ...new Set(mockProjectsData.map(p => p.category).filter(Boolean))];
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter(p => p.category === activeFilter);

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-12">
            <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
              // Projects & Research
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              My Work
            </h1>
            <p className="text-neutral-500 max-w-2xl">
              Security tools, malware analysis research, vulnerability discoveries,
              and open-source contributions.
            </p>
            <div className="w-20 h-1 bg-red-600 mt-6" />
          </div>

          {/* Filters */}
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
          {loading ? (
            <div className="text-center py-20 text-neutral-500 font-mono">
              Loading projects...
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-20 bg-neutral-900/50 border border-neutral-800">
              <p className="text-neutral-500 font-mono">No projects found</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className={`group bg-neutral-950 border border-neutral-800 hover:border-red-600/50 transition-all duration-300 flex flex-col ${
                    project.is_featured ? 'md:col-span-2' : ''
                  }`}
                >
                  {/* Card Header */}
                  <div className="p-6 border-b border-neutral-800">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-red-600/10 text-red-500 font-mono text-xs">
                          {project.category}
                        </span>
                        {project.is_featured && (
                          <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 font-mono text-xs">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {(project.github_url || project.github) && (
                          <a
                            href={project.github_url || project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-neutral-500 hover:text-white transition-colors"
                          >
                            <Github className="w-5 h-5" />
                          </a>
                        )}
                        {(project.live_url || project.link) && (
                          <a
                            href={project.live_url || project.link}
                            target="_blank"
                            rel="noopener noreferrer"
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
                      {project.tech?.map((tech, index) => (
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
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectsPage;
