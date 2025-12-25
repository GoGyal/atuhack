import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import {
  Eye,
  Users,
  FileText,
  FolderKanban,
  Mail,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Overview = () => {
  const { getToken } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentContacts, setRecentContacts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = getToken();
      const headers = { Authorization: `Bearer ${token}` };

      const [analyticsRes, contactsRes] = await Promise.all([
        axios.get(`${API_URL}/api/analytics/admin/dashboard?days=30`, { headers }),
        axios.get(`${API_URL}/api/contact/admin?limit=5`, { headers })
      ]);

      setStats(analyticsRes.data);
      setRecentContacts(contactsRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Total Views',
      value: stats?.summary?.total_views || 0,
      icon: Eye,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10'
    },
    {
      label: 'Unique Visitors',
      value: stats?.summary?.unique_visitors || 0,
      icon: Users,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10'
    },
    {
      label: 'Blog Posts',
      value: stats?.summary?.total_posts || 0,
      icon: FileText,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10'
    },
    {
      label: 'Projects',
      value: stats?.summary?.total_projects || 0,
      icon: FolderKanban,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10'
    },
    {
      label: 'New Messages',
      value: stats?.summary?.new_contacts || 0,
      icon: Mail,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10'
    },
    {
      label: 'Comments',
      value: stats?.summary?.total_comments || 0,
      icon: MessageSquare,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-500/10'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-neutral-500 font-mono">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-neutral-500 font-mono text-sm mt-1">Last 30 days statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-neutral-900/50 border border-neutral-800 p-4 hover:border-neutral-700 transition-colors"
          >
            <div className={`w-10 h-10 ${stat.bgColor} ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-white font-mono">{stat.value.toLocaleString()}</p>
            <p className="text-neutral-500 text-xs mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Traffic Chart */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6">
          <h3 className="text-white font-semibold mb-4">Traffic Overview</h3>
          <div className="h-64">
            {stats?.views_over_time?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.views_over_time}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis
                    dataKey="date"
                    stroke="#525252"
                    fontSize={10}
                    tickFormatter={(value) => value.slice(5)}
                  />
                  <YAxis stroke="#525252" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      border: '1px solid #262626',
                      borderRadius: '0',
                      color: '#fff'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="views"
                    stroke="#dc2626"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="visitors"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-500 font-mono text-sm">
                No traffic data yet
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500" />
              <span className="text-neutral-500 text-xs">Views</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500" />
              <span className="text-neutral-500 text-xs">Visitors</span>
            </div>
          </div>
        </div>

        {/* Top Pages */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6">
          <h3 className="text-white font-semibold mb-4">Top Pages</h3>
          <div className="space-y-3">
            {stats?.top_pages?.length > 0 ? (
              stats.top_pages.slice(0, 5).map((page, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b border-neutral-800 last:border-0"
                >
                  <span className="text-neutral-400 text-sm truncate max-w-[60%] font-mono">
                    {page.page_path}
                  </span>
                  <span className="text-white font-mono text-sm">{page.views} views</span>
                </div>
              ))
            ) : (
              <div className="text-neutral-500 font-mono text-sm py-8 text-center">
                No page data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Messages */}
      <div className="bg-neutral-900/50 border border-neutral-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Recent Messages</h3>
          <Link
            to="/admin/contacts"
            className="text-red-500 hover:text-red-400 text-sm font-mono flex items-center gap-1"
          >
            View All <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="space-y-3">
          {recentContacts.length > 0 ? (
            recentContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-start gap-4 py-3 border-b border-neutral-800 last:border-0"
              >
                <div className="w-10 h-10 bg-neutral-800 flex items-center justify-center text-white font-bold">
                  {contact.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium">{contact.name}</p>
                    {contact.status === 'new' && (
                      <span className="px-2 py-0.5 bg-red-500/20 text-red-500 text-xs font-mono">New</span>
                    )}
                  </div>
                  <p className="text-neutral-500 text-sm truncate">{contact.subject}</p>
                  <p className="text-neutral-600 text-xs mt-1">{contact.email}</p>
                </div>
                <span className="text-neutral-600 text-xs font-mono">
                  {new Date(contact.created_at).toLocaleDateString()}
                </span>
              </div>
            ))
          ) : (
            <div className="text-neutral-500 font-mono text-sm py-8 text-center">
              No messages yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;
