import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import {
  User,
  Mail,
  Calendar,
  Edit,
  Save,
  X,
  Shield,
  Heart,
  MessageSquare,
  CheckCircle
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, getToken, checkAuth, isAdmin } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    avatar_url: ''
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [isAuthenticated]);

  const fetchProfile = async () => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
      setFormData({
        full_name: response.data.full_name || '',
        bio: response.data.bio || '',
        avatar_url: response.data.avatar_url || ''
      });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const token = getToken();
      await axios.put(`${API_URL}/api/users/profile`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile({ ...profile, ...formData });
      setEditing(false);
      setMessage('Profile updated successfully!');
      checkAuth(); // Refresh auth context
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
      setMessage('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="pt-24 flex items-center justify-center h-96">
          <p className="text-neutral-500 font-mono">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
              // Profile
            </p>
            <h1 className="text-3xl font-bold text-white">My Account</h1>
          </div>

          {message && (
            <div className={`mb-6 p-4 border flex items-center gap-2 ${
              message.includes('success')
                ? 'bg-green-500/10 border-green-500/50 text-green-500'
                : 'bg-red-500/10 border-red-500/50 text-red-500'
            }`}>
              <CheckCircle className="w-4 h-4" />
              <span className="font-mono text-sm">{message}</span>
            </div>
          )}

          {/* Profile Card */}
          <div className="bg-neutral-900/50 border border-neutral-800">
            {/* Profile Header */}
            <div className="p-6 border-b border-neutral-800">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.username}
                      className="w-20 h-20 object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-red-600 flex items-center justify-center text-white text-2xl font-bold">
                      {profile?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-white">{profile?.username}</h2>
                      {profile?.role === 'admin' && (
                        <span className="px-2 py-0.5 bg-red-500/20 text-red-500 text-xs font-mono flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-neutral-500">{profile?.full_name || 'No name set'}</p>
                    <div className="flex items-center gap-4 mt-2 text-neutral-600 text-sm">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {profile?.email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Joined {formatDate(profile?.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                {!editing && (
                  <Button
                    onClick={() => setEditing(true)}
                    variant="outline"
                    className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 rounded-none"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                )}
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-6">
              {editing ? (
                <div className="space-y-6">
                  <div>
                    <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                      Full Name
                    </Label>
                    <Input
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      className="bg-neutral-950 border-neutral-700 text-white rounded-none"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                      Avatar URL
                    </Label>
                    <Input
                      name="avatar_url"
                      value={formData.avatar_url}
                      onChange={handleChange}
                      className="bg-neutral-950 border-neutral-700 text-white rounded-none"
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </div>

                  <div>
                    <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                      Bio
                    </Label>
                    <Textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      rows={4}
                      className="bg-neutral-950 border-neutral-700 text-white rounded-none resize-none"
                      placeholder="Tell us about yourself..."
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-red-600 hover:bg-red-700 text-white rounded-none"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      onClick={() => {
                        setEditing(false);
                        setFormData({
                          full_name: profile?.full_name || '',
                          bio: profile?.bio || '',
                          avatar_url: profile?.avatar_url || ''
                        });
                      }}
                      variant="outline"
                      className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 rounded-none"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {profile?.bio ? (
                    <div>
                      <h3 className="text-neutral-500 font-mono text-sm mb-2">Bio</h3>
                      <p className="text-neutral-300 leading-relaxed">{profile.bio}</p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-neutral-600 mb-4">No bio yet. Add one to tell others about yourself.</p>
                      <Button
                        onClick={() => setEditing(true)}
                        className="bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
                      >
                        Add Bio
                      </Button>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-neutral-800">
                    <div className="bg-neutral-950 border border-neutral-800 p-4">
                      <div className="flex items-center gap-2 text-neutral-500 mb-2">
                        <Heart className="w-4 h-4" />
                        <span className="font-mono text-sm">Favorites</span>
                      </div>
                      <p className="text-2xl font-bold text-white">{profile?.favorites?.length || 0}</p>
                    </div>
                    <div className="bg-neutral-950 border border-neutral-800 p-4">
                      <div className="flex items-center gap-2 text-neutral-500 mb-2">
                        <MessageSquare className="w-4 h-4" />
                        <span className="font-mono text-sm">Comments</span>
                      </div>
                      <p className="text-2xl font-bold text-white">-</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Admin Link */}
          {isAdmin() && (
            <div className="mt-6">
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-sm transition-colors"
              >
                <Shield className="w-4 h-4" />
                Go to Admin Dashboard
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProfilePage;
