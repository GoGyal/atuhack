import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { useAuth } from '../contexts/AuthContext';
import {
  Calendar,
  Clock,
  Eye,
  ArrowLeft,
  Share2,
  Twitter,
  Linkedin,
  Copy,
  MessageSquare,
  Send
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const BlogPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, getToken, user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/blog/posts/${slug}`);
      setPost(response.data);
      fetchComments(response.data.id);
    } catch (error) {
      console.error('Failed to fetch post:', error);
      navigate('/blog');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (postId) => {
    try {
      const response = await axios.get(`${API_URL}/api/blog/posts/${postId}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !isAuthenticated) return;

    setSubmittingComment(true);
    try {
      const token = getToken();
      const response = await axios.post(
        `${API_URL}/api/blog/posts/${post.id}/comments`,
        { content: newComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments([response.data, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to submit comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const shareUrl = window.location.href;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="pt-24 flex items-center justify-center h-96">
          <p className="text-neutral-500 font-mono">Loading article...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="pt-24 flex items-center justify-center h-96">
          <p className="text-neutral-500 font-mono">Article not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Link */}
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-neutral-500 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Back to Blog</span>
          </Link>

          {/* Header */}
          <header className="mb-12">
            {post.category && (
              <span className="inline-block px-3 py-1 bg-red-600/10 text-red-500 font-mono text-sm mb-4">
                {post.category}
              </span>
            )}
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-neutral-500 text-sm font-mono">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {formatDate(post.published_at)}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {post.read_time} min read
              </span>
              <span className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                {post.views} views
              </span>
            </div>

            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/blog?tag=${tag}`}
                    className="px-3 py-1 bg-neutral-900 text-neutral-400 font-mono text-xs hover:bg-neutral-800 transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </header>

          {/* Featured Image */}
          {post.featured_image && (
            <div className="mb-12 -mx-4 sm:mx-0">
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full aspect-video object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div
            className="prose prose-invert prose-lg max-w-none mb-16
              prose-headings:font-bold prose-headings:text-white
              prose-p:text-neutral-300 prose-p:leading-relaxed
              prose-a:text-red-500 prose-a:no-underline hover:prose-a:underline
              prose-code:text-red-400 prose-code:bg-neutral-900 prose-code:px-1 prose-code:py-0.5
              prose-pre:bg-neutral-900 prose-pre:border prose-pre:border-neutral-800
              prose-blockquote:border-red-500 prose-blockquote:text-neutral-400
              prose-strong:text-white
              prose-ul:text-neutral-300 prose-ol:text-neutral-300"
            dangerouslySetInnerHTML={{ __html: post.content_html || post.content }}
          />

          {/* Share */}
          <div className="border-t border-b border-neutral-800 py-6 mb-12">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500 font-mono text-sm">Share this article</span>
              <div className="flex items-center gap-3">
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-neutral-900 text-neutral-400 hover:text-white transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-neutral-900 text-neutral-400 hover:text-white transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <button
                  onClick={copyToClipboard}
                  className="p-2 bg-neutral-900 text-neutral-400 hover:text-white transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <section>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Comments ({comments.length})
            </h2>

            {/* Comment Form */}
            {isAuthenticated ? (
              <form onSubmit={handleSubmitComment} className="mb-8">
                <Textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  rows={3}
                  className="bg-neutral-900 border-neutral-800 text-white rounded-none resize-none mb-3"
                />
                <Button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className="bg-red-600 hover:bg-red-700 text-white font-mono rounded-none"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </Button>
              </form>
            ) : (
              <div className="bg-neutral-900/50 border border-neutral-800 p-6 mb-8 text-center">
                <p className="text-neutral-500 mb-4">Sign in to leave a comment</p>
                <Link
                  to="/login"
                  className="inline-block px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-sm transition-colors"
                >
                  Sign In
                </Link>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-6">
              {comments.length === 0 ? (
                <p className="text-neutral-500 text-center py-8 font-mono">No comments yet. Be the first!</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="bg-neutral-900/50 border border-neutral-800 p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-neutral-800 flex items-center justify-center text-white font-bold text-sm">
                        {comment.user_name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm">{comment.user_name}</p>
                        <p className="text-neutral-600 text-xs">
                          {formatDate(comment.created_at)}
                        </p>
                      </div>
                    </div>
                    <p className="text-neutral-300 text-sm leading-relaxed">{comment.content}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPostPage;
