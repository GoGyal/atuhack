import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import {
  ArrowLeft,
  Save,
  Eye,
  Bold,
  Italic,
  List,
  ListOrdered,
  Code,
  Heading1,
  Heading2,
  Link as LinkIcon,
  Image,
  Quote,
  Minus
} from 'lucide-react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const lowlight = createLowlight(common);

const MenuButton = ({ onClick, active, disabled, children, title }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-2 rounded transition-colors ${
      active
        ? 'bg-red-600 text-white'
        : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {children}
  </button>
);

const BlogEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    category: '',
    tags: '',
    featured_image: '',
    status: 'draft'
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder: 'Start writing your post content here...',
      }),
      Link.configure({
        openOnClick: false,
      }),
      ImageExtension,
      CodeBlockLowlight.configure({
        lowlight,
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none min-h-[400px] p-4 focus:outline-none',
      },
    },
  });

  useEffect(() => {
    if (isEditing) {
      fetchPost();
    }
  }, [id]);

  const fetchPost = async () => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/api/blog/admin/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const post = response.data;
      setFormData({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        category: post.category || '',
        tags: post.tags?.join(', ') || '',
        featured_image: post.featured_image || '',
        status: post.status
      });
      if (editor && post.content) {
        editor.commands.setContent(post.content);
      }
    } catch (error) {
      console.error('Failed to fetch post:', error);
      setError('Failed to load post');
    }
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setFormData(prev => ({
      ...prev,
      title,
      slug: prev.slug || generateSlug(title)
    }));
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (status = formData.status) => {
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const token = getToken();
      const content = editor?.getHTML() || '';
      const payload = {
        ...formData,
        slug: formData.slug || generateSlug(formData.title),
        content,
        content_html: content,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        status
      };

      if (isEditing) {
        await axios.put(`${API_URL}/api/blog/admin/posts/${id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_URL}/api/blog/admin/posts`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      navigate('/admin/blog');
    } catch (error) {
      console.error('Failed to save post:', error);
      setError(error.response?.data?.detail || 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  const addLink = useCallback(() => {
    const url = window.prompt('Enter URL:');
    if (url && editor) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }, [editor]);

  const addImage = useCallback(() => {
    const url = window.prompt('Enter image URL:');
    if (url && editor) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/blog')}
            className="text-neutral-500 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {isEditing ? 'Edit Post' : 'New Post'}
            </h1>
            <p className="text-neutral-500 font-mono text-sm">
              {isEditing ? 'Update your blog post' : 'Create a new blog post'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => handleSave('draft')}
            disabled={saving}
            variant="outline"
            className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 font-mono rounded-none"
          >
            Save Draft
          </Button>
          <Button
            onClick={() => handleSave('published')}
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
          >
            <Eye className="w-4 h-4 mr-2" />
            {saving ? 'Publishing...' : 'Publish'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-mono">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
          <div>
            <Input
              value={formData.title}
              onChange={handleTitleChange}
              placeholder="Post title..."
              className="bg-neutral-900 border-neutral-800 text-white text-2xl font-semibold h-14 rounded-none focus:border-red-500"
            />
          </div>

          {/* Editor Toolbar */}
          <div className="bg-neutral-900 border border-neutral-800 p-2 flex flex-wrap items-center gap-1">
            <MenuButton
              onClick={() => editor?.chain().focus().toggleBold().run()}
              active={editor?.isActive('bold')}
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </MenuButton>
            <MenuButton
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              active={editor?.isActive('italic')}
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </MenuButton>
            <div className="w-px h-6 bg-neutral-700 mx-1" />
            <MenuButton
              onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
              active={editor?.isActive('heading', { level: 1 })}
              title="Heading 1"
            >
              <Heading1 className="w-4 h-4" />
            </MenuButton>
            <MenuButton
              onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor?.isActive('heading', { level: 2 })}
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </MenuButton>
            <div className="w-px h-6 bg-neutral-700 mx-1" />
            <MenuButton
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              active={editor?.isActive('bulletList')}
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </MenuButton>
            <MenuButton
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              active={editor?.isActive('orderedList')}
              title="Ordered List"
            >
              <ListOrdered className="w-4 h-4" />
            </MenuButton>
            <div className="w-px h-6 bg-neutral-700 mx-1" />
            <MenuButton
              onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
              active={editor?.isActive('codeBlock')}
              title="Code Block"
            >
              <Code className="w-4 h-4" />
            </MenuButton>
            <MenuButton
              onClick={() => editor?.chain().focus().toggleBlockquote().run()}
              active={editor?.isActive('blockquote')}
              title="Quote"
            >
              <Quote className="w-4 h-4" />
            </MenuButton>
            <MenuButton
              onClick={() => editor?.chain().focus().setHorizontalRule().run()}
              title="Horizontal Rule"
            >
              <Minus className="w-4 h-4" />
            </MenuButton>
            <div className="w-px h-6 bg-neutral-700 mx-1" />
            <MenuButton onClick={addLink} active={editor?.isActive('link')} title="Add Link">
              <LinkIcon className="w-4 h-4" />
            </MenuButton>
            <MenuButton onClick={addImage} title="Add Image">
              <Image className="w-4 h-4" />
            </MenuButton>
          </div>

          {/* Editor Content */}
          <div className="bg-neutral-900 border border-neutral-800 min-h-[500px]">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Post Settings */}
          <div className="bg-neutral-900 border border-neutral-800 p-4">
            <h3 className="text-white font-semibold mb-4">Post Settings</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  Slug
                </Label>
                <Input
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  placeholder="post-url-slug"
                  className="bg-neutral-950 border-neutral-700 text-white font-mono text-sm rounded-none"
                />
              </div>

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  Category
                </Label>
                <Input
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g., Malware Analysis"
                  className="bg-neutral-950 border-neutral-700 text-white font-mono text-sm rounded-none"
                />
              </div>

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  Tags (comma separated)
                </Label>
                <Input
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="malware, reverse-engineering"
                  className="bg-neutral-950 border-neutral-700 text-white font-mono text-sm rounded-none"
                />
              </div>

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  Featured Image URL
                </Label>
                <Input
                  name="featured_image"
                  value={formData.featured_image}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="bg-neutral-950 border-neutral-700 text-white font-mono text-sm rounded-none"
                />
              </div>

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  Status
                </Label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 text-white font-mono text-sm focus:border-red-500 outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>

          {/* Excerpt */}
          <div className="bg-neutral-900 border border-neutral-800 p-4">
            <h3 className="text-white font-semibold mb-4">Excerpt</h3>
            <Textarea
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              placeholder="Brief description of the post..."
              rows={4}
              className="bg-neutral-950 border-neutral-700 text-white font-mono text-sm rounded-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogEditor;
