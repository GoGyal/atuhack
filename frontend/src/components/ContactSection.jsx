import React, { useState } from 'react';
import { Send, Mail, MapPin, Github, Twitter, Linkedin, Terminal, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { profileData } from '../data/mock';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await axios.post(`${API_URL}/api/contact`, formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12">
          <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
            // Get In Touch
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Contact Me
          </h2>
          <div className="w-20 h-1 bg-red-600" />
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <p className="text-neutral-400 text-lg leading-relaxed">
              Have a security project, need a malware analysis, or want to discuss
              vulnerability research? I'm always interested in challenging problems.
            </p>

            <div className="space-y-4">
              <a
                href={`mailto:${profileData.email}`}
                className="flex items-center gap-4 p-4 bg-neutral-900/50 border border-neutral-800 hover:border-red-600/50 transition-all group"
              >
                <div className="p-3 bg-red-600/10 text-red-500">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-neutral-500 text-sm">Email</p>
                  <p className="text-white group-hover:text-red-500 transition-colors">
                    {profileData.email}
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-4 p-4 bg-neutral-900/50 border border-neutral-800">
                <div className="p-3 bg-red-600/10 text-red-500">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-neutral-500 text-sm">Location</p>
                  <p className="text-white">{profileData.location}</p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div>
              <p className="text-neutral-500 text-sm mb-4 font-mono">// Connect</p>
              <div className="flex gap-4">
                <a
                  href={profileData.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
                >
                  <Github className="w-5 h-5" />
                </a>
                <a
                  href={profileData.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
                >
                  <Twitter className="w-5 h-5" />
                </a>
                <a
                  href={profileData.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 transition-all"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* PGP Key Notice */}
            <div className="p-4 bg-neutral-900/30 border border-neutral-800">
              <p className="text-neutral-500 text-sm font-mono">
                <span className="text-red-500">$</span> For sensitive communications,
                use my PGP key available on Keybase.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-neutral-900/30 border border-neutral-800 p-6 md:p-8">
            {/* Terminal Header */}
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-neutral-800">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="ml-4 text-neutral-500 font-mono text-sm">
                contact@neverstare
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-mono">
                  {error}
                </div>
              )}

              {submitted && (
                <div className="p-3 bg-green-500/10 border border-green-500/50 text-green-500 text-sm font-mono flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Message sent successfully!
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-neutral-500 text-sm font-mono mb-2 block">
                    <span className="text-red-500">$</span> name
                  </label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="bg-neutral-950 border-neutral-700 text-white font-mono focus:border-red-500 focus:ring-red-500/20 rounded-none"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="text-neutral-500 text-sm font-mono mb-2 block">
                    <span className="text-red-500">$</span> email
                  </label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="bg-neutral-950 border-neutral-700 text-white font-mono focus:border-red-500 focus:ring-red-500/20 rounded-none"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-500 text-sm font-mono mb-2 block">
                  <span className="text-red-500">$</span> subject
                </label>
                <Input
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="bg-neutral-950 border-neutral-700 text-white font-mono focus:border-red-500 focus:ring-red-500/20 rounded-none"
                  placeholder="What's this about?"
                />
              </div>

              <div>
                <label className="text-neutral-500 text-sm font-mono mb-2 block">
                  <span className="text-red-500">$</span> message
                </label>
                <Textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="bg-neutral-950 border-neutral-700 text-white font-mono focus:border-red-500 focus:ring-red-500/20 rounded-none resize-none"
                  placeholder="Your message..."
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-mono py-3 rounded-none border border-red-600 hover:border-red-700 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Terminal className="w-4 h-4 animate-pulse" />
                    Sending...
                  </span>
                ) : submitted ? (
                  <span className="flex items-center justify-center gap-2">
                    Message Sent!
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    Send Message
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
