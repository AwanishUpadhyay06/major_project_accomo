import React, { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import ProfileLayout from '../components/ProfileLayout';
import { FaUser, FaEdit, FaSave, FaTimes, FaUpload, FaDownload, FaTrash, FaEye, FaCalendarAlt, FaHeart, FaEnvelope, FaStar, FaFileAlt, FaCreditCard, FaBell, FaCog, FaLock, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import toast from 'react-hot-toast';

const TenantProfile = () => {
  const [activeTab, setActiveTab] = useState('info');
  const [profileData, setProfileData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [visits, setVisits] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const { notifications: liveNotifications } = useSocket?.() || { notifications: [] };
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [replyInputs, setReplyInputs] = useState({});
  const [verificationState, setVerificationState] = useState({
    emailVerified: false,
    mobileVerified: false,
    idUploaded: false,
    selfieUploaded: false,
  });
  const [otpInputs, setOtpInputs] = useState({ email: '', mobile: '' });

  useEffect(() => {
    fetchProfileData();
  }, []);

  useEffect(() => {
    if (activeTab !== 'info') {
      fetchTabData(activeTab);
    }
  }, [activeTab]);

  // Sync real-time notifications into this page when on notifications tab
  useEffect(() => {
    if (activeTab === 'notifications' && Array.isArray(liveNotifications)) {
      setNotifications((prev) => {
        // Merge unique by _id, preferring newest first
        const map = new Map();
        [...liveNotifications, ...prev].forEach(n => map.set(n._id || `${n.type}-${n.createdAt}`, n));
        return Array.from(map.values());
      });
    }
  }, [activeTab, liveNotifications]);

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/tenant-profile/info', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
        setFormData(data);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
      toast.error('Failed to fetch profile data');
    }
  };

  const handleSendReply = async (enquiryId) => {
    const message = (replyInputs[enquiryId] || '').trim();
    if (!message) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/enquiries/${enquiryId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ message })
      });
      if (!res.ok) throw new Error('Failed to send reply');
      toast.success('Reply sent');
      setReplyInputs(prev => ({ ...prev, [enquiryId]: '' }));
      // Refresh enquiries tab if active
      if (activeTab === 'enquiries') {
        fetchTabData('enquiries');
      }
    } catch (e) {
      console.error('Reply error', e);
      toast.error('Failed to send reply');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch (e) {
      toast.error('Could not mark notifications as read');
    }
  };

  const fetchTabData = async (tab) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let endpoint = '';
      
      switch (tab) {
        case 'bookings':
          endpoint = '/api/tenant-profile/bookings';
          break;
        case 'visits':
          endpoint = '/api/tenant-profile/visits';
          break;
        case 'favorites':
          endpoint = '/api/tenant-profile/favorites';
          break;
        case 'enquiries':
          endpoint = '/api/enquiries/user';
          break;
        case 'reviews':
          endpoint = '/api/tenant-profile/reviews';
          break;
        case 'documents':
          endpoint = '/api/tenant-profile/documents';
          break;
        case 'payments':
          endpoint = '/api/tenant-profile/payments';
          break;
        case 'notifications':
          endpoint = '/api/notifications?limit=50';
          break;
        default:
          return;
      }

      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        switch (tab) {
          case 'bookings':
            setBookings(data);
            break;
          case 'visits':
            setVisits(data);
            break;
          case 'favorites':
            setFavorites(data);
            break;
          case 'enquiries':
            setEnquiries(Array.isArray(data) ? data : (data.items || []));
            break;
          case 'reviews':
            setReviews(data);
            break;
          case 'documents':
            setDocuments(data);
            break;
          case 'payments':
            setPayments(data);
            break;
          case 'notifications':
            setNotifications(data.items || []);
            break;
        }
      }
    } catch (error) {
      console.error(`Error fetching ${tab} data:`, error);
      toast.error(`Failed to fetch ${tab} data`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/tenant-profile/info', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
        setEditMode(false);
        toast.success('Profile updated successfully');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  const handleDocumentUpload = async (e) => {
    const files = e.target.files;
    const documentType = e.target.dataset.type;
    
    if (!files || files.length === 0) return;

    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('documents', file);
    });
    formData.append('documentType', documentType);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/tenant-profile/documents', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      if (response.ok) {
        toast.success('Documents uploaded successfully');
        fetchTabData('documents');
      } else {
        toast.error('Failed to upload documents');
      }
    } catch (error) {
      console.error('Error uploading documents:', error);
      toast.error('Failed to upload documents');
    }
  };

  const renderBasicInfo = () => (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Basic Information</h2>
        <button
          onClick={() => editMode ? handleUpdateProfile() : setEditMode(true)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            editMode 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {editMode ? <FaSave className="h-4 w-4" /> : <FaEdit className="h-4 w-4" />}
          <span>{editMode ? 'Save Changes' : 'Edit Profile'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          {editMode ? (
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">{profileData?.name || 'Not provided'}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          {editMode ? (
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">{profileData?.email || 'Not provided'}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
          {editMode ? (
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">{profileData?.phone || 'Not provided'}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
          {editMode ? (
            <input
              type="text"
              value={formData.occupation || ''}
              onChange={(e) => setFormData({...formData, occupation: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">{profileData?.occupation || 'Not provided'}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
          {editMode ? (
            <input
              type="date"
              value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">
              {profileData?.dateOfBirth ? new Date(profileData.dateOfBirth).toLocaleDateString() : 'Not provided'}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Tenant
          </span>
        </div>
      </div>

      {editMode && (
        <div className="mt-6 flex space-x-4">
          <button
            onClick={() => {
              setEditMode(false);
              setFormData(profileData);
            }}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <FaTimes className="h-4 w-4" />
            <span>Cancel</span>
          </button>
        </div>
      )}
    </div>
  );

  const renderVerification = () => {
    const level = (() => {
      const { emailVerified, mobileVerified, idUploaded, selfieUploaded } = verificationState;
      if (emailVerified && mobileVerified && idUploaded && selfieUploaded) return 'Trusted Tenant (preview)';
      if (idUploaded && selfieUploaded) return 'Identity Verified (preview)';
      if (emailVerified && mobileVerified) return 'Basic Verified (preview)';
      return 'Unverified';
    })();

    const sendEmailOtp = async () => {
      toast('Email OTP flow not wired yet');
    };
    const verifyEmailOtp = async () => {
      if (!otpInputs.email) return toast.error('Enter email OTP');
      // Demo: mark as verified locally
      setVerificationState((s) => ({ ...s, emailVerified: true }));
      setOtpInputs((s) => ({ ...s, email: '' }));
      toast.success('Email verified (demo)');
    };
    const sendMobileOtp = async () => {
      toast('Mobile OTP flow not wired yet');
    };
    const verifyMobileOtp = async () => {
      if (!otpInputs.mobile) return toast.error('Enter mobile OTP');
      setVerificationState((s) => ({ ...s, mobileVerified: true }));
      setOtpInputs((s) => ({ ...s, mobile: '' }));
      toast.success('Mobile verified (demo)');
    };

    const onSelectId = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const ok = /pdf|png|jpg|jpeg$/i.test(file.name) && file.size <= 5 * 1024 * 1024;
      if (!ok) return toast.error('ID must be PDF/JPG/PNG <= 5MB');
      setVerificationState((s) => ({ ...s, idUploaded: true }));
      toast.success('ID selected (demo)');
    };
    const onSelectSelfie = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const ok = /png|jpg|jpeg$/i.test(file.name) && file.size <= 3 * 1024 * 1024;
      if (!ok) return toast.error('Selfie must be JPG/PNG <= 3MB');
      setVerificationState((s) => ({ ...s, selfieUploaded: true }));
      toast.success('Selfie selected (demo)');
    };

    return (
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Verification</h2>
          <p className="text-sm text-gray-600 mt-1">Status: <span className="font-medium">{level}</span></p>
          <div className="mt-2 flex items-center space-x-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              verificationState.emailVerified && verificationState.mobileVerified ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              Basic
            </span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              verificationState.idUploaded && verificationState.selfieUploaded ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
            }`}>
              Identity
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-900">Email Verification</h3>
            <p className="text-sm text-gray-600 mb-3">OTP expires in 5 minutes</p>
            <div className="flex items-center space-x-2">
              <button onClick={sendEmailOtp} className="px-3 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm">Send OTP</button>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otpInputs.email}
                onChange={(e) => setOtpInputs((s) => ({ ...s, email: e.target.value }))}
                className="flex-1 px-3 py-2 border rounded"
              />
              <button onClick={verifyEmailOtp} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm">Verify</button>
            </div>
            {verificationState.emailVerified && <p className="mt-2 text-green-700 text-sm">Email verified</p>}
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-900">Mobile Verification</h3>
            <p className="text-sm text-gray-600 mb-3">OTP expires in 5 minutes</p>
            <div className="flex items-center space-x-2">
              <button onClick={sendMobileOtp} className="px-3 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm">Send OTP</button>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otpInputs.mobile}
                onChange={(e) => setOtpInputs((s) => ({ ...s, mobile: e.target.value }))}
                className="flex-1 px-3 py-2 border rounded"
              />
              <button onClick={verifyMobileOtp} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm">Verify</button>
            </div>
            {verificationState.mobileVerified && <p className="mt-2 text-green-700 text-sm">Mobile verified</p>}
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-900">Upload ID Document</h3>
            <p className="text-sm text-gray-600 mb-3">PDF/JPG/PNG up to 5MB</p>
            <label className="inline-flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white rounded cursor-pointer w-max">
              <FaUpload className="h-4 w-4" />
              <span>Select ID</span>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={onSelectId} className="hidden" />
            </label>
            {verificationState.idUploaded && <p className="mt-2 text-green-700 text-sm">ID selected</p>}
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold text-gray-900">Upload Selfie</h3>
            <p className="text-sm text-gray-600 mb-3">JPG/PNG up to 3MB</p>
            <label className="inline-flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white rounded cursor-pointer w-max">
              <FaUpload className="h-4 w-4" />
              <span>Select Selfie</span>
              <input type="file" accept=".jpg,.jpeg,.png" onChange={onSelectSelfie} className="hidden" />
            </label>
            {verificationState.selfieUploaded && <p className="mt-2 text-green-700 text-sm">Selfie selected</p>}
          </div>
        </div>
      </div>
    );
  };

  const renderEnquiries = () => (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Enquiries</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : enquiries.length > 0 ? (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{enq.subject}</h3>
                  <p className="text-sm text-gray-500">Property: {enq.property?.title || 'Property'}</p>
                  <p className="mt-2 text-gray-700 whitespace-pre-line">{enq.message}</p>
                </div>
                <a href={`/properties/${enq.property?._id}`} className="text-indigo-600 hover:underline">View</a>
              </div>
              {/* Replies Thread */}
              <div className="mt-4 space-y-2 bg-gray-50 rounded p-3">
                {(enq.replies || []).length === 0 && (
                  <p className="text-sm text-gray-500">No replies yet.</p>
                )}
                {(enq.replies || []).map((r, idx) => (
                  <div key={idx} className="text-sm">
                    <span className="font-medium text-gray-800 mr-2">{String(r.sender) === String(enq.user?._id) ? 'You' : 'Owner'}:</span>
                    <span className="text-gray-700">{r.message}</span>
                    <span className="ml-2 text-xs text-gray-500">{r.timestamp ? new Date(r.timestamp).toLocaleString() : ''}</span>
                  </div>
                ))}
              </div>
              {/* Reply Composer */}
              <div className="mt-3 flex items-start space-x-2">
                <textarea
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows={2}
                  placeholder="Write a reply..."
                  value={replyInputs[enq._id] || ''}
                  onChange={(e) => setReplyInputs(prev => ({ ...prev, [enq._id]: e.target.value }))}
                />
                <button
                  onClick={() => handleSendReply(enq._id)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                >
                  Send
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaEnvelope className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No enquiries found</p>
        </div>
      )}
    </div>
  );

  const renderNotifications = () => (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
        {notifications.length > 0 && (
          <button onClick={markAllNotificationsRead} className="text-sm text-indigo-600 hover:underline">Mark all as read</button>
        )}
      </div>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n._id} className={`border rounded-lg p-3 ${n.read ? 'bg-white' : 'bg-indigo-50'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{new Date(n.createdAt).toLocaleString()}</p>
                  <p className="font-medium text-gray-900">{n.title || n.type}</p>
                  <p className="text-gray-700">{n.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaBell className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No notifications yet</p>
        </div>
      )}
    </div>
  );

  const renderFavorites = () => (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Favorites</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((fav) => {
            const p = fav.property || {};
            return (
              <div key={fav._id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.title} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-gray-100" />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{p.title || 'Property'}</h3>
                    <button
                      onClick={async () => {
                        try {
                          const token = localStorage.getItem('token');
                          const res = await fetch(`/api/favorites/${p._id}`, {
                            method: 'DELETE',
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          if (!res.ok) throw new Error('Failed');
                          toast.success('Removed from favorites');
                          // Refresh favorites
                          setFavorites((prev) => prev.filter((f) => f._id !== fav._id));
                        } catch (err) {
                          toast.error('Could not remove favorite');
                        }
                      }}
                      className="ml-2 p-2 rounded-full hover:bg-red-50"
                      aria-label="Remove from favorites"
                    >
                      <FaHeart className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {p.location?.city || p.location?.address || 'Location'}, {p.location?.state || ''}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-primary-600 font-semibold">
                      {p.rent ? `₹${p.rent.toLocaleString()}/month` : p.price ? `₹${p.price.toLocaleString()}/month` : ''}
                    </span>
                    {typeof p.averageRating === 'number' && p.averageRating > 0 && (
                      <span className="text-xs text-gray-500">⭐ {p.averageRating} ({p.reviewCount || 0})</span>
                    )}
                  </div>
                  <div className="mt-4">
                    <a href={`/properties/${p._id}`} className="btn-primary w-full inline-block text-center">View Details</a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaHeart className="h-12 w-12 mx-auto mb-4 text-red-400 opacity-60" />
          <p>No favorites yet</p>
          <p className="text-sm">Tap the heart icon on any property to save it here</p>
        </div>
      )}
    </div>
  );

  const renderBookings = () => (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h2>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {booking.property?.images?.[0] && (
                    <img
                      src={booking.property.images[0]}
                      alt={booking.property.title}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-900">{booking.property?.title}</h3>
                    <p className="text-gray-600">{booking.property?.location}</p>
                    <p className="text-sm text-gray-500">
                      Booked on: {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {booking.status}
                  </span>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    ₹{booking.tokenAmount?.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaCalendarAlt className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No bookings found</p>
        </div>
      )}
    </div>
  );

  const renderDocuments = () => (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Documents</h2>
        <div className="flex space-x-2">
          {['id_proof', 'income_proof', 'employment_letter', 'bank_statement'].map((type) => (
            <label key={type} className="cursor-pointer">
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                data-type={type}
                onChange={handleDocumentUpload}
                className="hidden"
              />
              <div className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                <FaUpload className="h-4 w-4" />
                <span className="text-sm">{type.replace('_', ' ').toUpperCase()}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : documents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div key={doc._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <FaFileAlt className="h-8 w-8 text-indigo-600" />
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  doc.type === 'id_proof' ? 'bg-blue-100 text-blue-800' :
                  doc.type === 'income_proof' ? 'bg-green-100 text-green-800' :
                  doc.type === 'employment_letter' ? 'bg-purple-100 text-purple-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {doc.type.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">{doc.originalName}</h3>
              <p className="text-sm text-gray-500 mb-3">
                Uploaded: {new Date(doc.uploadDate).toLocaleDateString()}
              </p>
              <div className="flex space-x-2">
                <button className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors">
                  <FaEye className="h-4 w-4" />
                  <span>View</span>
                </button>
                <button className="flex items-center justify-center px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">
                  <FaTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaFileAlt className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No documents uploaded</p>
          <p className="text-sm">Upload your documents to complete your profile</p>
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return renderBasicInfo();
      case 'bookings':
      case 'activity':
        return renderBookings();
      case 'favorites':
        return renderFavorites();
      case 'documents':
        return renderDocuments();
      case 'verification':
        return renderVerification();
      case 'enquiries':
        return renderEnquiries();
      case 'notifications':
        return renderNotifications();
      default:
        return (
          <div className="p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-gray-600">This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <ProfileLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </ProfileLayout>
  );
};

export default TenantProfile;
