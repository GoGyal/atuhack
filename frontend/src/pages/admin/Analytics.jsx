import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import {
  Eye,
  Users,
  Clock,
  TrendingUp,
  Monitor,
  Smartphone,
  Tablet,
  Globe
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const COLORS = ['#dc2626', '#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6'];

const Analytics = () => {
  const { getToken } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(30);
  const [realtime, setRealtime] = useState({ active_users: 0, page_views_30m: 0 });

  useEffect(() => {
    fetchAnalytics();
    fetchRealtime();
    const interval = setInterval(fetchRealtime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = getToken();
      const response = await axios.get(
        `${API_URL}/api/analytics/admin/dashboard?days=${timeRange}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRealtime = async () => {
    try {
      const token = getToken();
      const response = await axios.get(
        `${API_URL}/api/analytics/admin/realtime`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRealtime(response.data);
    } catch (error) {
      console.error('Failed to fetch realtime:', error);
    }
  };

  const getDeviceIcon = (type) => {
    switch (type) {
      case 'mobile': return <Smartphone className="w-4 h-4" />;
      case 'tablet': return <Tablet className="w-4 h-4" />;
      default: return <Monitor className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-neutral-500 font-mono">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-neutral-500 font-mono text-sm mt-1">
            Website traffic and performance metrics
          </p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(Number(e.target.value))}
          className="px-4 py-2 bg-neutral-900 border border-neutral-800 text-white font-mono text-sm focus:border-red-500 outline-none"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
          <option value={365}>Last year</option>
        </select>
      </div>

      {/* Realtime Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-green-500/10 border border-green-500/30 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-500 text-xs font-mono">LIVE</span>
          </div>
          <p className="text-3xl font-bold text-white font-mono">{realtime.active_users}</p>
          <p className="text-neutral-500 text-xs mt-1">Active Users</p>
        </div>
        <div className="bg-neutral-900/50 border border-neutral-800 p-4">
          <Clock className="w-5 h-5 text-neutral-500 mb-2" />
          <p className="text-3xl font-bold text-white font-mono">{realtime.page_views_30m}</p>
          <p className="text-neutral-500 text-xs mt-1">Views (30 min)</p>
        </div>
        <div className="bg-neutral-900/50 border border-neutral-800 p-4">
          <Eye className="w-5 h-5 text-neutral-500 mb-2" />
          <p className="text-3xl font-bold text-white font-mono">
            {data?.summary?.total_views?.toLocaleString() || 0}
          </p>
          <p className="text-neutral-500 text-xs mt-1">Total Views</p>
        </div>
        <div className="bg-neutral-900/50 border border-neutral-800 p-4">
          <Users className="w-5 h-5 text-neutral-500 mb-2" />
          <p className="text-3xl font-bold text-white font-mono">
            {data?.summary?.unique_visitors?.toLocaleString() || 0}
          </p>
          <p className="text-neutral-500 text-xs mt-1">Unique Visitors</p>
        </div>
      </div>

      {/* Traffic Chart */}
      <div className="bg-neutral-900/50 border border-neutral-800 p-6">
        <h3 className="text-white font-semibold mb-4">Traffic Over Time</h3>
        <div className="h-80">
          {data?.views_over_time?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.views_over_time}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis
                  dataKey="date"
                  stroke="#525252"
                  fontSize={11}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getMonth() + 1}/${date.getDate()}`;
                  }}
                />
                <YAxis stroke="#525252" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    border: '1px solid #262626',
                    borderRadius: '0',
                    color: '#fff',
                    fontFamily: 'monospace'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="#dc2626"
                  strokeWidth={2}
                  dot={false}
                  name="Page Views"
                />
                <Line
                  type="monotone"
                  dataKey="visitors"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={false}
                  name="Unique Visitors"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-neutral-500 font-mono">
              No traffic data available
            </div>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Device Breakdown */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6">
          <h3 className="text-white font-semibold mb-4">Device Breakdown</h3>
          <div className="h-64">
            {data?.device_breakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.device_breakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    nameKey="device_type"
                    label={({ device_type, percentage }) => `${device_type} ${percentage}%`}
                  >
                    {data.device_breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      border: '1px solid #262626',
                      borderRadius: '0',
                      color: '#fff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-500 font-mono">
                No device data
              </div>
            )}
          </div>
          {data?.device_breakdown?.length > 0 && (
            <div className="mt-4 space-y-2">
              {data.device_breakdown.map((device, index) => (
                <div key={device.device_type} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-neutral-400 text-sm capitalize flex items-center gap-2">
                      {getDeviceIcon(device.device_type)}
                      {device.device_type}
                    </span>
                  </div>
                  <span className="text-white font-mono text-sm">{device.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Browser Breakdown */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6">
          <h3 className="text-white font-semibold mb-4">Browser Usage</h3>
          <div className="h-64">
            {data?.browser_breakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.browser_breakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis type="number" stroke="#525252" fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="browser"
                    stroke="#525252"
                    fontSize={11}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      border: '1px solid #262626',
                      borderRadius: '0',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="count" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-neutral-500 font-mono">
                No browser data
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Content */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6">
          <h3 className="text-white font-semibold mb-4">Top Pages</h3>
          <div className="space-y-3">
            {data?.top_pages?.length > 0 ? (
              data.top_pages.map((page, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b border-neutral-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-600 font-mono text-sm w-6">{index + 1}.</span>
                    <span className="text-neutral-300 text-sm truncate max-w-[200px] font-mono">
                      {page.page_path}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-mono text-sm">{page.views}</p>
                    <p className="text-neutral-600 text-xs">{page.unique_visitors} visitors</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-neutral-500 font-mono text-sm py-8 text-center">
                No page data
              </div>
            )}
          </div>
        </div>

        {/* Top Posts */}
        <div className="bg-neutral-900/50 border border-neutral-800 p-6">
          <h3 className="text-white font-semibold mb-4">Top Blog Posts</h3>
          <div className="space-y-3">
            {data?.top_posts?.length > 0 ? (
              data.top_posts.map((post, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b border-neutral-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-600 font-mono text-sm w-6">{index + 1}.</span>
                    <span className="text-neutral-300 text-sm truncate max-w-[200px]">
                      {post.title}
                    </span>
                  </div>
                  <span className="text-white font-mono text-sm">{post.views} views</span>
                </div>
              ))
            ) : (
              <div className="text-neutral-500 font-mono text-sm py-8 text-center">
                No post data
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
