import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Terminal, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const Signup = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    fullName: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await signup(formData.email, formData.username, formData.password, formData.fullName);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Please try again.');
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

        {/* Signup Card */}
        <div className="bg-neutral-950 border border-neutral-800 overflow-hidden">
          {/* Terminal Header */}
          <div className="bg-neutral-900 px-4 py-3 flex items-center gap-2 border-b border-neutral-800">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-4 text-neutral-500 font-mono text-xs">user@neverstare ~ signup</span>
          </div>

          {/* Form */}
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <Terminal className="w-6 h-6 text-red-500" />
              <h1 className="text-2xl font-bold text-white">Create Account</h1>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-mono">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">$</span> username
                  </Label>
                  <Input
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className="bg-neutral-900 border-neutral-700 text-white font-mono focus:border-red-500 rounded-none"
                    placeholder="username"
                  />
                </div>
                <div>
                  <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                    <span className="text-red-500">$</span> full_name
                  </Label>
                  <Input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="bg-neutral-900 border-neutral-700 text-white font-mono focus:border-red-500 rounded-none"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  <span className="text-red-500">$</span> email
                </Label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="bg-neutral-900 border-neutral-700 text-white font-mono focus:border-red-500 rounded-none"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  <span className="text-red-500">$</span> password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="bg-neutral-900 border-neutral-700 text-white font-mono focus:border-red-500 rounded-none pr-10"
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

              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  <span className="text-red-500">$</span> confirm_password
                </Label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="bg-neutral-900 border-neutral-700 text-white font-mono focus:border-red-500 rounded-none"
                  placeholder="••••••••"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-mono py-3 rounded-none mt-6"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-neutral-500 text-sm">
                Already have an account?{' '}
                <Link to="/login" className="text-red-500 hover:text-red-400">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
