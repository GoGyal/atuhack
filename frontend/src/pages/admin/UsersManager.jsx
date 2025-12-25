import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
  Users,
  Search,
  Shield,
  User,
  MoreVertical,
  Ban,
  CheckCircle,
  Trash2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const UsersManager = () => {
  const { getToken, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [counts, setCounts] = useState({ total: 0, users: 0, admins: 0 });

  useEffect(() => {
    fetchUsers();
    fetchCounts();
  }, [roleFilter]);

  const fetchUsers = async () => {
    try {
      const token = getToken();
      let url = `${API_URL}/api/users/admin?limit=100`;
      if (roleFilter) {
        url += `&role=${roleFilter}`;
      }
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCounts = async () => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/api/users/admin/count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCounts(response.data);
    } catch (error) {
      console.error('Failed to fetch counts:', error);
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    try {
      const token = getToken();
      await axios.put(`${API_URL}/api/users/admin/${userId}`, {
        is_active: !currentStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(users.map(u =>
        u.id === userId ? { ...u, is_active: !currentStatus } : u
      ));
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    try {
      const token = getToken();
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await axios.put(`${API_URL}/api/users/admin/${userId}`, {
        role: newRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(users.map(u =>
        u.id === userId ? { ...u, role: newRole } : u
      ));
      fetchCounts();
    } catch (error) {
      console.error('Failed to update user role:', error);
      alert(error.response?.data?.detail || 'Failed to update role');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const token = getToken();
      await axios.delete(`${API_URL}/api/users/admin/${deleteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(users.filter(u => u.id !== deleteId));
      setDeleteId(null);
      fetchCounts();
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert(error.response?.data?.detail || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-neutral-500 font-mono text-sm mt-1">
          Manage user accounts and permissions
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Users', value: counts.total, filter: '', icon: Users },
          { label: 'Regular Users', value: counts.users, filter: 'user', icon: User },
          { label: 'Admins', value: counts.admins, filter: 'admin', icon: Shield }
        ].map((stat) => (
          <button
            key={stat.label}
            onClick={() => setRoleFilter(stat.filter)}
            className={`p-4 border transition-colors text-left ${
              roleFilter === stat.filter
                ? 'bg-red-600/10 border-red-600/50'
                : 'bg-neutral-900/50 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <stat.icon className="w-5 h-5 text-neutral-500 mb-2" />
            <p className="text-2xl font-bold text-white font-mono">{stat.value}</p>
            <p className="text-neutral-500 text-xs mt-1">{stat.label}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
        <Input
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-neutral-900 border-neutral-800 text-white font-mono rounded-none"
        />
      </div>

      {/* Users List */}
      {loading ? (
        <div className="text-center py-12 text-neutral-500 font-mono">
          Loading users...
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-12 bg-neutral-900/50 border border-neutral-800">
          <Users className="w-12 h-12 text-neutral-700 mx-auto mb-4" />
          <p className="text-neutral-500 font-mono">No users found</p>
        </div>
      ) : (
        <div className="bg-neutral-900/50 border border-neutral-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-800">
                <th className="text-left p-4 text-neutral-500 font-mono text-sm">User</th>
                <th className="text-left p-4 text-neutral-500 font-mono text-sm">Role</th>
                <th className="text-left p-4 text-neutral-500 font-mono text-sm">Status</th>
                <th className="text-left p-4 text-neutral-500 font-mono text-sm">Joined</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-neutral-800 last:border-0 hover:bg-neutral-800/30">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-neutral-800 flex items-center justify-center text-white font-bold">
                        {user.username[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-medium">{user.username}</p>
                        <p className="text-neutral-500 text-sm">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-mono ${
                      user.role === 'admin'
                        ? 'bg-red-500/20 text-red-500'
                        : 'bg-neutral-500/20 text-neutral-400'
                    }`}>
                      {user.role === 'admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-mono ${
                      user.is_active
                        ? 'bg-green-500/20 text-green-500'
                        : 'bg-red-500/20 text-red-500'
                    }`}>
                      {user.is_active ? <CheckCircle className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                      {user.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4 text-neutral-500 text-sm font-mono">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    {user.id !== currentUser?.id && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-neutral-500 hover:text-white">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-neutral-900 border-neutral-800">
                          <DropdownMenuItem
                            onClick={() => handleToggleActive(user.id, user.is_active)}
                            className="text-neutral-300 focus:text-white focus:bg-neutral-800 cursor-pointer"
                          >
                            {user.is_active ? (
                              <><Ban className="w-4 h-4 mr-2" /> Disable</>                            ) : (
                              <><CheckCircle className="w-4 h-4 mr-2" /> Enable</>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleRole(user.id, user.role)}
                            className="text-neutral-300 focus:text-white focus:bg-neutral-800 cursor-pointer"
                          >
                            <Shield className="w-4 h-4 mr-2" />
                            {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setDeleteId(user.id)}
                            className="text-red-500 focus:text-red-400 focus:bg-red-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-neutral-900 border-neutral-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete User</AlertDialogTitle>
            <AlertDialogDescription className="text-neutral-400">
              Are you sure you want to delete this user? This will also delete all their comments. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-neutral-800 border-neutral-700 text-white hover:bg-neutral-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UsersManager;
