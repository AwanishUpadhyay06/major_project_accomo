import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useSocket } from '../contexts/SocketContext';

const OwnerVisitRequests = () => {
  const [properties, setProperties] = useState([]);
  const [visitRequests, setVisitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket?.() || {};

  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/properties/owner/my-properties', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProperties(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.warn('Failed to fetch properties', e);
    }
  };

  const fetchVisitRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const requests = await Promise.all(
        properties.map(async (p) => {
          const res = await fetch(`/api/bookings/property/${p._id}`, { headers });
          if (!res.ok) return [];
          const data = await res.json();
          return (data || []).filter(b => b.bookingType === 'visit');
        })
      );
      const flat = requests.flat().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      setVisitRequests(flat);
    } catch (err) {
      console.error('Failed to fetch visit requests', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);
  useEffect(() => {
    if (properties.length > 0) fetchVisitRequests();
    else setLoading(false);
  }, [properties]);

  // Mark related notifications as read on page open
  useEffect(() => {
    const markVisitNotificationsRead = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('/api/notifications?unread=true&limit=100', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        const toMark = items.filter((n) => n.type === 'visit_requested');
        await Promise.all(toMark.map((n) => fetch(`/api/notifications/${n._id}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        })));
      } catch (e) {
        // silent fail
      }
    };
    markVisitNotificationsRead();
  }, []);

  // Live updates via socket
  useEffect(() => {
    if (!socket) return;
    const onVisitCreated = () => fetchVisitRequests();
    const onBookingStatus = () => fetchVisitRequests();
    const onNotification = () => fetchVisitRequests();

    socket.on('visit:created', onVisitCreated);
    socket.on('booking:status-updated', onBookingStatus);
    socket.on('notification:new', onNotification);

    return () => {
      socket.off('visit:created', onVisitCreated);
      socket.off('booking:status-updated', onBookingStatus);
      socket.off('notification:new', onNotification);
    };
  }, [socket]);

  const respondToBooking = async (bookingId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        toast.success(`Booking ${status} successfully`);
        fetchVisitRequests();
      } else {
        toast.error('Failed to respond to booking');
      }
    } catch (error) {
      console.error('Error responding to booking:', error);
      toast.error('Failed to respond to booking');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">Visit Requests</h1>
          <div className="flex items-center space-x-3">
            <Link to="/owner-dashboard" className="px-4 py-2 text-sm rounded-lg bg-white/60 border hover:bg-white">Back to Dashboard</Link>
            <button onClick={fetchVisitRequests} className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">Refresh</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : visitRequests.length > 0 ? (
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
            <div className="divide-y">
              {visitRequests.map(v => (
                <div key={v._id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="pr-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-900">{v.property?.title || 'Property'}</span>
                        <span className="text-xs text-gray-500">{new Date(v.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">Tenant: {v.user?.name || v.user?.email || 'Tenant'}</div>
                      {v.visitDate && (
                        <div className="mt-2 text-sm text-gray-700">
                          <FaCalendarAlt className="inline mr-1" />
                          Visit: {new Date(v.visitDate).toLocaleDateString()} {v.visitTimeSlot ? `at ${v.visitTimeSlot}` : ''}
                        </div>
                      )}
                      {v.notes && <div className="mt-2 text-gray-700">Notes: {v.notes}</div>}
                      <div className="mt-3 flex items-center space-x-2">
                        {v.status === 'pending' ? (
                          <>
                            <button onClick={() => respondToBooking(v._id, 'confirmed')} className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center text-sm"><FaCheckCircle className="mr-1" /> Accept</button>
                            <button onClick={() => respondToBooking(v._id, 'cancelled')} className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center text-sm"><FaTimesCircle className="mr-1" /> Reject</button>
                          </>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{v.status}</span>
                        )}
                      </div>
                    </div>
                    {v.property?.images?.[0] && (
                      <img src={v.property.images[0]} alt={v.property.title} className="w-32 h-32 object-cover rounded-lg" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-gray-500">No visit requests</div>
        )}
      </div>
    </div>
  );
};

export default OwnerVisitRequests;
