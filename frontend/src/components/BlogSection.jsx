import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { blogData as mockBlogData } from '../data/mock';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const BlogSection = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/blog/posts?limit=4`);
      if (response.data && response.data.length > 0) {
        setPosts(response.data);
      } else {
        setPosts(mockBlogData);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
      setPosts(mockBlogData);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <section id="blog" className="py-24 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12">
          <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
            // Blog & Writeups
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Technical Articles
          </h2>
          <div className="w-20 h-1 bg-red-600" />
        </div>

        {/* Blog Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {posts.map((post, index) => (
            <article
              key={post.id}
              className={`group bg-neutral-950 border border-neutral-800 hover:border-red-600/50 transition-all duration-300 ${
                index === 0 ? 'md:col-span-2' : ''
              }`}
            >
              <div className="p-6 md:p-8">
                {/* Meta */}
                <div className="flex items-center gap-4 mb-4 text-neutral-500 text-sm font-mono">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(post.published_at || post.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {post.read_time || post.readTime} min read
                  </span>
                </div>

                {/* Title */}
                <h3
                  className={`font-semibold text-white mb-3 group-hover:text-red-500 transition-colors ${
                    index === 0 ? 'text-2xl md:text-3xl' : 'text-xl'
                  }`}
                >
                  {post.title}
                </h3>

                {/* Excerpt */}
                <p className="text-neutral-500 leading-relaxed mb-4">
                  {post.excerpt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {post.tags.map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="px-2 py-1 bg-neutral-900 text-neutral-400 font-mono text-xs border border-neutral-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* Read More */}
                <button className="flex items-center gap-2 text-red-500 font-mono text-sm group/link hover:gap-3 transition-all">
                  Read Article
                  <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* View All Link */}
        <div className="mt-12 text-center">
          <Link to="/blog">
            <Button
              variant="outline"
              className="bg-transparent border border-neutral-700 text-white font-mono px-8 py-3 rounded-none hover:bg-neutral-900 hover:border-neutral-600 transition-all"
            >
              View All Articles
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
