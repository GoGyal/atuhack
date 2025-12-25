import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Github,
  ExternalLink,
  X,
  Save
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ProjectsManager = () => {
  const { getToken } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    tech: '',
    github_url: '',
    live_url: '',
    code_snippet: '',
    is_featured: false
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (project = null) => {
    if (project) {
      setFormData({
        title: project.title,
        description: project.description,
        category: project.category,
        tech: project.tech.join(', '),
        github_url: project.github_url || '',
        live_url: project.live_url || '',
        code_snippet: project.code_snippet || '',
        is_featured: project.is_featured
      });
      setEditingProject(project);
    } else {
      setFormData({
        title: '',
        description: '',
        category: '',
        tech: '',
        github_url: '',
        live_url: '',
        code_snippet: '',
        is_featured: false
      });
      setEditingProject({});
    }
  };

  const handleCloseDialog = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      description: '',
      category: '',
      tech: '',
      github_url: '',
      live_url: '',
      code_snippet: '',
      is_featured: false
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async () => {
    try {
      const token = getToken();
      const payload = {
        ...formData,
        tech: formData.tech.split(',').map(t => t.trim()).filter(Boolean)
      };

      if (editingProject?.id) {
        await axios.put(`${API_URL}/api/projects/admin/${editingProject.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_URL}/api/projects/admin`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      fetchProjects();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save project:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const token = getToken();
      await axios.delete(`${API_URL}/api/projects/admin/${deleteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(projects.filter(p => p.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-neutral-500 font-mono text-sm mt-1">
            Manage your portfolio projects
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Button>
      </div>

      {/* Projects List */}
      {loading ? (
        <div className="text-center py-12 text-neutral-500 font-mono">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12 bg-neutral-900/50 border border-neutral-800">
          <p className="text-neutral-500 font-mono">No projects yet</p>
          <Button
            onClick={() => handleOpenDialog()}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
          >
            Add First Project
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-neutral-900/50 border border-neutral-800 p-4 hover:border-neutral-700 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="text-neutral-600 cursor-move">
                  <GripVertical className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-white font-semibold">{project.title}</h3>
                    {project.is_featured && (
                      <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-500 text-xs font-mono">
                        Featured
                      </span>
                    )}
                    <span className="px-2 py-0.5 bg-neutral-800 text-neutral-400 text-xs font-mono">
                      {project.category}
                    </span>
                  </div>
                  <p className="text-neutral-500 text-sm mb-3 line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.tech.map((tech, index) => (
                      <span
                        key={index}
                        className="px-2 py-0.5 bg-neutral-800 text-neutral-400 text-xs font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-neutral-500 hover:text-white transition-colors"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-neutral-500 hover:text-white transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <Button
                    onClick={() => handleOpenDialog(project)}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-white"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setDeleteId(project.id)}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={!!editingProject} onOpenChange={handleCloseDialog}>
        <DialogContent className="bg-neutral-900 border-neutral-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingProject?.id ? 'Edit Project' : 'New Project'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-neutral-500 font-mono text-sm mb-2 block">Title</label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="bg-neutral-950 border-neutral-700 text-white rounded-none"
                />
              </div>
              <div>
                <label className="text-neutral-500 font-mono text-sm mb-2 block">Category</label>
                <Input
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g., Tool Development"
                  className="bg-neutral-950 border-neutral-700 text-white rounded-none"
                />
              </div>
            </div>

            <div>
              <label className="text-neutral-500 font-mono text-sm mb-2 block">Description</label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="bg-neutral-950 border-neutral-700 text-white rounded-none resize-none"
              />
            </div>

            <div>
              <label className="text-neutral-500 font-mono text-sm mb-2 block">Technologies (comma separated)</label>
              <Input
                name="tech"
                value={formData.tech}
                onChange={handleChange}
                placeholder="Python, C++, IDA Pro"
                className="bg-neutral-950 border-neutral-700 text-white rounded-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-neutral-500 font-mono text-sm mb-2 block">GitHub URL</label>
                <Input
                  name="github_url"
                  value={formData.github_url}
                  onChange={handleChange}
                  placeholder="https://github.com/..."
                  className="bg-neutral-950 border-neutral-700 text-white rounded-none"
                />
              </div>
              <div>
                <label className="text-neutral-500 font-mono text-sm mb-2 block">Live URL</label>
                <Input
                  name="live_url"
                  value={formData.live_url}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="bg-neutral-950 border-neutral-700 text-white rounded-none"
                />
              </div>
            </div>

            <div>
              <label className="text-neutral-500 font-mono text-sm mb-2 block">Code Snippet</label>
              <Textarea
                name="code_snippet"
                value={formData.code_snippet}
                onChange={handleChange}
                rows={5}
                placeholder="// Example code..."
                className="bg-neutral-950 border-neutral-700 text-white font-mono text-sm rounded-none resize-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_featured"
                checked={formData.is_featured}
                onChange={handleChange}
                className="w-4 h-4 bg-neutral-950 border-neutral-700 rounded text-red-500 focus:ring-red-500"
              />
              <label className="text-neutral-400 text-sm">Featured project</label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                onClick={handleCloseDialog}
                variant="outline"
                className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 rounded-none"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-red-600 hover:bg-red-700 text-white rounded-none"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Project
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-neutral-900 border-neutral-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Project</AlertDialogTitle>
            <AlertDialogDescription className="text-neutral-400">
              Are you sure you want to delete this project? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-neutral-800 border-neutral-700 text-white hover:bg-neutral-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProjectsManager;
