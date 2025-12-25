import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  X,
  Save,
  Zap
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
import { Slider } from '../../components/ui/slider';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const SkillsManager = () => {
  const { getToken } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    skills: []
  });

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/skills`);
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch skills:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (category = null) => {
    if (category) {
      setFormData({
        name: category.name,
        skills: category.skills.map(s => ({ ...s }))
      });
      setEditingCategory(category);
    } else {
      setFormData({
        name: '',
        skills: [{ name: '', level: 80 }]
      });
      setEditingCategory({});
    }
  };

  const handleCloseDialog = () => {
    setEditingCategory(null);
    setFormData({ name: '', skills: [] });
  };

  const handleAddSkill = () => {
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, { name: '', level: 80 }]
    }));
  };

  const handleRemoveSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const handleSkillChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.map((skill, i) =>
        i === index ? { ...skill, [field]: value } : skill
      )
    }));
  };

  const handleSave = async () => {
    try {
      const token = getToken();
      const payload = {
        name: formData.name,
        skills: formData.skills.filter(s => s.name.trim())
      };

      if (editingCategory?.id) {
        await axios.put(`${API_URL}/api/skills/admin/${editingCategory.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_URL}/api/skills/admin`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      fetchSkills();
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save skill category:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const token = getToken();
      await axios.delete(`${API_URL}/api/skills/admin/${deleteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(categories.filter(c => c.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete skill category:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Skills</h1>
          <p className="text-neutral-500 font-mono text-sm mt-1">
            Manage your skill categories and proficiency levels
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Skills List */}
      {loading ? (
        <div className="text-center py-12 text-neutral-500 font-mono">
          Loading skills...
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-12 bg-neutral-900/50 border border-neutral-800">
          <Zap className="w-12 h-12 text-neutral-700 mx-auto mb-4" />
          <p className="text-neutral-500 font-mono">No skill categories yet</p>
          <Button
            onClick={() => handleOpenDialog()}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
          >
            Add First Category
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-neutral-900/50 border border-neutral-800 p-6 hover:border-neutral-700 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-neutral-600 cursor-move">
                    <GripVertical className="w-5 h-5" />
                  </div>
                  <h3 className="text-white font-semibold text-lg">{category.name}</h3>
                  <span className="text-neutral-500 text-sm font-mono">
                    {category.skills.length} skills
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleOpenDialog(category)}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-white"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setDeleteId(category.id)}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Skills Bars */}
              <div className="space-y-3">
                {category.skills.map((skill, index) => (
                  <div key={index}>
                    <div className="flex justify-between mb-1">
                      <span className="text-neutral-300 text-sm font-mono">{skill.name}</span>
                      <span className="text-red-500 text-sm font-mono">{skill.level}%</span>
                    </div>
                    <div className="h-2 bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-700 to-red-500"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={!!editingCategory} onOpenChange={handleCloseDialog}>
        <DialogContent className="bg-neutral-900 border-neutral-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingCategory?.id ? 'Edit Category' : 'New Skill Category'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <div>
              <label className="text-neutral-500 font-mono text-sm mb-2 block">Category Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Reverse Engineering"
                className="bg-neutral-950 border-neutral-700 text-white rounded-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-neutral-500 font-mono text-sm">Skills</label>
                <Button
                  onClick={handleAddSkill}
                  size="sm"
                  variant="outline"
                  className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 rounded-none"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Skill
                </Button>
              </div>

              <div className="space-y-4">
                {formData.skills.map((skill, index) => (
                  <div key={index} className="bg-neutral-950 border border-neutral-800 p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <Input
                          value={skill.name}
                          onChange={(e) => handleSkillChange(index, 'name', e.target.value)}
                          placeholder="Skill name"
                          className="bg-neutral-900 border-neutral-700 text-white rounded-none mb-3"
                        />
                        <div className="flex items-center gap-4">
                          <span className="text-neutral-500 text-sm w-16">Level:</span>
                          <Slider
                            value={[skill.level]}
                            onValueChange={(value) => handleSkillChange(index, 'level', value[0])}
                            max={100}
                            min={0}
                            step={5}
                            className="flex-1"
                          />
                          <span className="text-red-500 font-mono text-sm w-12">{skill.level}%</span>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleRemoveSkill(index)}
                        variant="ghost"
                        size="icon"
                        className="text-neutral-500 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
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
                Save Category
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-neutral-900 border-neutral-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Category</AlertDialogTitle>
            <AlertDialogDescription className="text-neutral-400">
              Are you sure you want to delete this skill category? This action cannot be undone.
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

export default SkillsManager;
