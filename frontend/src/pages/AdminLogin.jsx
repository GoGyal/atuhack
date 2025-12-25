import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Shield, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsInit, setNeedsInit] = useState(false);
  const [initForm, setInitForm] = useState({
    email: '',
    username: '',
    fullName: '',
    password: '',
    confirmPassword: ''
  });
  const { adminLogin, initAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    checkAdminExists();
  }, []);

  const checkAdminExists = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users/admin/count`);
      if (response.data.admins === 0) {
        setNeedsInit(true);
      }
    } catch (err) {
      // If error, assume we need to init (no admins yet)
      setNeedsInit(true);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await adminLogin(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInit = async (e) => {
    e.preventDefault();
    setError('');

    if (initForm.password !== initForm.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await initAdmin(initForm.email, initForm.username, initForm.password, initForm.fullName);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create admin. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <Link to="/" className="inline-flex items-center gap-2 text-neutral-500 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-mono text-sm">Back to Home</span>
        </Link>

        {/* Admin Login Card */}
        <div className="bg-neutral-950 border border-red-900/50 overflow-hidden">
          {/* Terminal Header */}
          <div className="bg-red-950/30 px-4 py-3 flex items-center gap-2 border-b border-red-900/50">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-4 text-red-400 font-mono text-xs">root@neverstare ~ sudo login</span>
          </div>

          {/* Form */}
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-6 h-6 text-red-500" />
              <h1 className="text-2xl font-bold text-white">
                {needsInit ? 'Initialize Admin' : 'Admin Login'}
              </h1>
            </div>

            {needsInit && (
              <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/50 text-yellow-500 text-sm font-mono">
                No admin account exists. Create the first admin account.
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-mono">
                {error}
              </div>
            )}

            {needsInit ? (
              <form onSubmit={handleInit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                      <span className="text-red-500">#</span> username
                    </Label>
                    <Input
                      value={initForm.username}
                      onChange={(e) => setInitForm({ ...initForm, username: e.target.value })}
                      required
                      className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none"
                      placeholder="admin"
                    />
                  </div>
                  <div>
                    <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                      <span className="text-red-500">#</span> full_name
                    </Label>
                    <Input
                      value={initForm.fullName}
                      onChange={(e) => setInitForm({ ...initForm, fullName: e.target.value })}
                      className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none"
                      placeholder="Admin User"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">#</span> email
                  </Label>
                  <Input
                    type="email"
                    value={initForm.email}
                    onChange={(e) => setInitForm({ ...initForm, email: e.target.value })}
                    required
                    className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none"
                    placeholder="admin@neverstare.dev"
                  />
                </div>

                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">#</span> password
                  </Label>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={initForm.password}
                    onChange={(e) => setInitForm({ ...initForm, password: e.target.value })}
                    required
                    className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">#</span> confirm_password
                  </Label>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={initForm.confirmPassword}
                    onChange={(e) => setInitForm({ ...initForm, confirmPassword: e.target.value })}
                    required
                    className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none"
                    placeholder="••••••••"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-mono py-3 rounded-none mt-6"
                >
                  {loading ? 'Creating Admin...' : 'Create Admin Account'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">#</span> email
                  </Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none"
                    placeholder="admin@neverstare.dev"
                  />
                </div>

                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">#</span> password
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="bg-neutral-900 border-red-900/50 text-white font-mono focus:border-red-500 rounded-none pr-10"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-mono py-3 rounded-none mt-6"
                >
                  {loading ? 'Authenticating...' : 'Admin Login'}
                </Button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-neutral-800 text-center">
              <Link to="/login" className="text-neutral-600 hover:text-neutral-400 text-xs font-mono">
                User Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
