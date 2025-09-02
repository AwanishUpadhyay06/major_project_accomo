import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaReply, FaBell } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useSocket } from '../contexts/SocketContext';

const OwnerEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyInputs, setReplyInputs] = useState({});
  const { socket, notifications: liveNotifications = [], refreshNotifications } = useSocket?.() || {};

  const fetchOwnerEnquiries = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/enquiries/owner', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEnquiries(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.warn('Failed to fetch owner enquiries', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnerEnquiries();
  }, []);

  // Mark related notifications as read on page open
  useEffect(() => {
    const markEnquiryNotificationsRead = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('/api/notifications?unread=true&limit=100', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        const toMark = items.filter((n) => n.type === 'enquiry_created');
        await Promise.all(toMark.map((n) => fetch(`/api/notifications/${n._id}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        })));
        // Refresh context notifications so dashboard badges update instantly
        if (typeof refreshNotifications === 'function') {
          refreshNotifications();
        }
      } catch (e) {
        // silent fail
      }
    };
    markEnquiryNotificationsRead();
  }, []);

  // Optional: live refresh when enquiry or notifications relevant events arrive
  useEffect(() => {
    if (!socket) return;
    const onEnquiryCreated = () => fetchOwnerEnquiries();
    const onEnquiryReplied = () => fetchOwnerEnquiries();
    const onNotification = () => fetchOwnerEnquiries();

    socket.on('enquiry:created', onEnquiryCreated);
    socket.on('enquiry:replied', onEnquiryReplied);
    socket.on('notification:new', onNotification);

    return () => {
      socket.off('enquiry:created', onEnquiryCreated);
      socket.off('enquiry:replied', onEnquiryReplied);
      socket.off('notification:new', onNotification);
    };
  }, [socket]);

  const replyToEnquiry = async (enquiryId) => {
    const message = (replyInputs[enquiryId] || '').trim();
    if (!message) return;
    try {
      console.log('[OwnerEnquiries] replyToEnquiry', { enquiryId, messageLength: message.length });
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Not authenticated. Please log in again.');
        return;
      }
      const res = await fetch(`/api/enquiries/${enquiryId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message })
      });
      if (!res.ok) {
        let errMsg = `Failed to send reply (status ${res.status})`;
        try {
          const data = await res.json();
          if (data?.message) errMsg = data.message;
          if (data?.errors) {
            const details = data.errors.map(e => e.msg || e.message).join(', ');
            errMsg = `${errMsg}: ${details}`;
          }
        } catch (_) { /* ignore parse errors */ }
        if (res.status === 404) {
          toast.error('Enquiry not found. Refreshing list…');
          fetchOwnerEnquiries();
        }
        throw new Error(errMsg);
      }
      toast.success('Reply sent');
      setReplyInputs(prev => ({ ...prev, [enquiryId]: '' }));
      fetchOwnerEnquiries();
    } catch (e) {
      console.warn('Reply error:', e);
      toast.error(e.message || 'Failed to send reply');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FaEnvelope className="text-indigo-600" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">Owner Enquiries</h1>
          </div>
          <div className="flex items-center space-x-3">
            <Link to="/owner-dashboard" className="px-4 py-2 text-sm rounded-lg bg-white/60 border hover:bg-white">Back to Dashboard</Link>
            <Link to="/owner-enquiries" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">Refresh</Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : enquiries.length > 0 ? (
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
            <div className="divide-y">
              {enquiries.map((enq) => (
                <div key={enq._id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="pr-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-slate-500">{enq.createdAt ? new Date(enq.createdAt).toLocaleString() : ''}</span>
                      </div>
                      <div className="mt-1 text-slate-900 font-medium">
                        From: {enq.user?.name || enq.user?.email || 'Tenant'}
                      </div>
                      <div className="text-slate-700 mt-1">{enq.message}</div>
                      {/* Replies */}
                      <div className="mt-4 space-y-2 bg-gray-50 rounded p-3">
                        {(enq.replies || []).length === 0 && (
                          <p className="text-sm text-gray-500">No replies yet.</p>
                        )}
                        {(enq.replies || []).map((r, idx) => (
                          <div key={idx} className="text-sm">
                            <span className="font-medium text-gray-800 mr-2">{String(r.sender) === String(enq.user?._id) ? 'Tenant' : 'You'}:</span>
                            <span className="text-gray-700">{r.message}</span>
                            <span className="ml-2 text-xs text-gray-500">{r.timestamp ? new Date(r.timestamp).toLocaleString() : ''}</span>
                          </div>
                        ))}
                      </div>
                      {/* Reply */}
                      <div className="mt-3 flex items-start space-x-2">
                        <textarea
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          rows={2}
                          placeholder="Write a reply..."
                          value={replyInputs[enq._id] || ''}
                          onChange={(e) => setReplyInputs(prev => ({ ...prev, [enq._id]: e.target.value }))}
                        />
                        <button
                          onClick={() => replyToEnquiry(enq._id)}
                          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                        >
                          <FaReply className="mr-2" /> Send
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-gray-500">
            <FaEnvelope className="h-10 w-10 mx-auto mb-4 opacity-50" />
            <p>No enquiries yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerEnquiries;
