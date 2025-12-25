import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Terminal, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please try again.');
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

        {/* Login Card */}
        <div className="bg-neutral-950 border border-neutral-800 overflow-hidden">
          {/* Terminal Header */}
          <div className="bg-neutral-900 px-4 py-3 flex items-center gap-2 border-b border-neutral-800">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-4 text-neutral-500 font-mono text-xs">user@neverstare ~ login</span>
          </div>

          {/* Form */}
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <Terminal className="w-6 h-6 text-red-500" />
              <h1 className="text-2xl font-bold text-white">Sign In</h1>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-mono">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-neutral-500 font-mono text-sm mb-2 block">
                  <span className="text-red-500">$</span> email
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-mono py-3 rounded-none mt-6"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-neutral-500 text-sm">
                Don't have an account?{' '}
                <Link to="/signup" className="text-red-500 hover:text-red-400">
                  Sign Up
                </Link>
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-800 text-center">
              <Link to="/admin/login" className="text-neutral-600 hover:text-neutral-400 text-xs font-mono">
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
