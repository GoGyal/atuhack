import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import {
  Mail,
  MailOpen,
  Reply,
  Archive,
  Trash2,
  ChevronLeft,
  Clock,
  User
} from 'lucide-react';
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

const ContactInbox = () => {
  const { getToken } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [counts, setCounts] = useState({ total: 0, new: 0, read: 0, replied: 0 });

  useEffect(() => {
    fetchContacts();
    fetchCounts();
  }, [statusFilter]);

  const fetchContacts = async () => {
    try {
      const token = getToken();
      let url = `${API_URL}/api/contact/admin?limit=50`;
      if (statusFilter) {
        url += `&status_filter=${statusFilter}`;
      }
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(response.data);
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCounts = async () => {
    try {
      const token = getToken();
      const response = await axios.get(`${API_URL}/api/contact/admin/count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCounts(response.data);
    } catch (error) {
      console.error('Failed to fetch counts:', error);
    }
  };

  const handleSelectContact = async (contact) => {
    setSelectedContact(contact);
    // Mark as read if new
    if (contact.status === 'new') {
      try {
        const token = getToken();
        await axios.get(`${API_URL}/api/contact/admin/${contact.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Update local state
        setContacts(contacts.map(c =>
          c.id === contact.id ? { ...c, status: 'read' } : c
        ));
        fetchCounts();
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  const handleUpdateStatus = async (contactId, status) => {
    try {
      const token = getToken();
      await axios.put(`${API_URL}/api/contact/admin/${contactId}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(contacts.map(c =>
        c.id === contactId ? { ...c, status } : c
      ));
      if (selectedContact?.id === contactId) {
        setSelectedContact({ ...selectedContact, status });
      }
      fetchCounts();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const token = getToken();
      await axios.delete(`${API_URL}/api/contact/admin/${deleteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(contacts.filter(c => c.id !== deleteId));
      if (selectedContact?.id === deleteId) {
        setSelectedContact(null);
      }
      setDeleteId(null);
      fetchCounts();
    } catch (error) {
      console.error('Failed to delete contact:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'bg-red-500/20 text-red-500';
      case 'read': return 'bg-blue-500/20 text-blue-500';
      case 'replied': return 'bg-green-500/20 text-green-500';
      case 'archived': return 'bg-neutral-500/20 text-neutral-500';
      default: return 'bg-neutral-500/20 text-neutral-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Messages</h1>
        <p className="text-neutral-500 font-mono text-sm mt-1">
          Contact form submissions
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total', value: counts.total, filter: '' },
          { label: 'New', value: counts.new, filter: 'new' },
          { label: 'Read', value: counts.read, filter: 'read' },
          { label: 'Replied', value: counts.replied, filter: 'replied' }
        ].map((stat) => (
          <button
            key={stat.label}
            onClick={() => setStatusFilter(stat.filter)}
            className={`p-4 border transition-colors text-left ${
              statusFilter === stat.filter
                ? 'bg-red-600/10 border-red-600/50'
                : 'bg-neutral-900/50 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <p className="text-2xl font-bold text-white font-mono">{stat.value}</p>
            <p className="text-neutral-500 text-xs mt-1">{stat.label}</p>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Messages List */}
        <div className="lg:col-span-1 bg-neutral-900/50 border border-neutral-800 overflow-hidden">
          <div className="p-4 border-b border-neutral-800">
            <h3 className="text-white font-semibold">Inbox</h3>
          </div>
          <div className="max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-neutral-500 font-mono">
                Loading...
              </div>
            ) : contacts.length === 0 ? (
              <div className="p-8 text-center">
                <Mail className="w-12 h-12 text-neutral-700 mx-auto mb-4" />
                <p className="text-neutral-500 font-mono text-sm">No messages yet</p>
              </div>
            ) : (
              contacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => handleSelectContact(contact)}
                  className={`w-full p-4 text-left border-b border-neutral-800 hover:bg-neutral-800/50 transition-colors ${
                    selectedContact?.id === contact.id ? 'bg-neutral-800/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 ${contact.status === 'new' ? 'text-red-500' : 'text-neutral-500'}`}>
                      {contact.status === 'new' ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-medium truncate">{contact.name}</span>
                        {contact.status === 'new' && (
                          <span className="w-2 h-2 bg-red-500 rounded-full" />
                        )}
                      </div>
                      <p className="text-neutral-400 text-sm truncate">{contact.subject}</p>
                      <p className="text-neutral-600 text-xs mt-1">
                        {new Date(contact.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2 bg-neutral-900/50 border border-neutral-800">
          {selectedContact ? (
            <div>
              {/* Header */}
              <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSelectedContact(null)}
                    className="lg:hidden text-neutral-500 hover:text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h3 className="text-white font-semibold">{selectedContact.subject}</h3>
                    <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-mono ${getStatusColor(selectedContact.status)}`}>
                      {selectedContact.status}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleUpdateStatus(selectedContact.id, 'replied')}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-green-500"
                    title="Mark as Replied"
                  >
                    <Reply className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => handleUpdateStatus(selectedContact.id, 'archived')}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-yellow-500"
                    title="Archive"
                  >
                    <Archive className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setDeleteId(selectedContact.id)}
                    variant="ghost"
                    size="icon"
                    className="text-neutral-500 hover:text-red-500"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Sender Info */}
              <div className="p-4 border-b border-neutral-800 bg-neutral-950/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-neutral-800 flex items-center justify-center text-white font-bold text-lg">
                    {selectedContact.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-medium">{selectedContact.name}</p>
                    <a
                      href={`mailto:${selectedContact.email}`}
                      className="text-red-500 hover:text-red-400 text-sm"
                    >
                      {selectedContact.email}
                    </a>
                  </div>
                  <div className="ml-auto text-right">
                    <div className="flex items-center gap-1 text-neutral-500 text-sm">
                      <Clock className="w-4 h-4" />
                      {new Date(selectedContact.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Message Content */}
              <div className="p-6">
                <p className="text-neutral-300 whitespace-pre-wrap leading-relaxed">
                  {selectedContact.message}
                </p>
              </div>

              {/* Reply Button */}
              <div className="p-4 border-t border-neutral-800">
                <a
                  href={`mailto:${selectedContact.email}?subject=Re: ${selectedContact.subject}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-sm transition-colors"
                >
                  <Reply className="w-4 h-4" />
                  Reply via Email
                </a>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center">
                <Mail className="w-16 h-16 text-neutral-700 mx-auto mb-4" />
                <p className="text-neutral-500 font-mono">Select a message to view</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-neutral-900 border-neutral-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Message</AlertDialogTitle>
            <AlertDialogDescription className="text-neutral-400">
              Are you sure you want to delete this message? This action cannot be undone.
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

export default ContactInbox;
