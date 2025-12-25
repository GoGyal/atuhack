import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Calendar,
  Clock,
  Search,
  Tag,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const BlogPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [tags, setTags] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const postsPerPage = 9;

  useEffect(() => {
    fetchPosts();
    fetchTags();
  }, [page, selectedTag, searchQuery]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/api/blog/posts?page=${page}&limit=${postsPerPage}`;
      if (selectedTag) url += `&tag=${selectedTag}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      
      const response = await axios.get(url);
      setPosts(response.data);
      
      // Get count
      let countUrl = `${API_URL}/api/blog/posts/count`;
      if (selectedTag) countUrl += `?tag=${selectedTag}`;
      if (searchQuery) countUrl += `${selectedTag ? '&' : '?'}search=${searchQuery}`;
      const countRes = await axios.get(countUrl);
      setTotalCount(countRes.data.count);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/blog/tags`);
      setTags(response.data);
    } catch (error) {
      console.error('Failed to fetch tags:', error);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const totalPages = Math.ceil(totalCount / postsPerPage);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPosts();
  };

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-12">
            <p className="text-red-500 font-mono text-sm tracking-wider uppercase mb-4">
              // Blog & Writeups
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Technical Articles
            </h1>
            <p className="text-neutral-500 max-w-2xl">
              Deep dives into malware analysis, reverse engineering, exploit development,
              and security research.
            </p>
            <div className="w-20 h-1 bg-red-600 mt-6" />
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <form onSubmit={handleSearch} className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="pl-10 bg-neutral-900 border-neutral-800 text-white font-mono rounded-none"
              />
            </form>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setSelectedTag(''); setPage(1); }}
                className={`px-3 py-2 font-mono text-sm border transition-colors ${
                  !selectedTag
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-transparent text-neutral-400 border-neutral-700 hover:border-neutral-500'
                }`}
              >
                All
              </button>
              {tags.slice(0, 5).map((tag) => (
                <button
                  key={tag.tag}
                  onClick={() => { setSelectedTag(tag.tag); setPage(1); }}
                  className={`px-3 py-2 font-mono text-sm border transition-colors ${
                    selectedTag === tag.tag
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-transparent text-neutral-400 border-neutral-700 hover:border-neutral-500'
                  }`}
                >
                  {tag.tag} ({tag.count})
                </button>
              ))}
            </div>
          </div>

          {/* Posts Grid */}
          {loading ? (
            <div className="text-center py-20 text-neutral-500 font-mono">
              Loading articles...
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 bg-neutral-900/50 border border-neutral-800">
              <p className="text-neutral-500 font-mono">No articles found</p>
              {(searchQuery || selectedTag) && (
                <Button
                  onClick={() => { setSearchQuery(''); setSelectedTag(''); setPage(1); }}
                  className="mt-4 bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="group bg-neutral-950 border border-neutral-800 hover:border-red-600/50 transition-all"
                  >
                    {post.featured_image && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-3 text-neutral-500 text-xs font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(post.published_at)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.read_time} min
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-red-500 transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-neutral-500 text-sm line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {post.tags?.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-neutral-900 text-neutral-400 font-mono text-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-12">
                  <Button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    variant="outline"
                    className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 rounded-none disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-neutral-400 font-mono text-sm">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    variant="outline"
                    className="bg-transparent border-neutral-700 text-white hover:bg-neutral-800 rounded-none disabled:opacity-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPage;
