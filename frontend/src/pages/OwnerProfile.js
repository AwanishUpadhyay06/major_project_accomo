import React, { useState, useEffect } from 'react';
import ProfileLayout from '../components/ProfileLayout';
import { FaUser, FaEdit, FaSave, FaTimes, FaUpload, FaDownload, FaEye, FaCalendarAlt, FaHome, FaEnvelope, FaUsers, FaChartBar, FaCreditCard, FaHandshake, FaBell, FaCog, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import toast from 'react-hot-toast';

const OwnerProfile = () => {
  const [activeTab, setActiveTab] = useState('info');
  const [profileData, setProfileData] = useState(null);
  const [interestedTenants, setInterestedTenants] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [payments, setPayments] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [verification, setVerification] = useState({ status: 'pending' });
  const [uploading, setUploading] = useState({ ownership: false, id: false });

  useEffect(() => {
    fetchProfileData();
    fetchVerification();
  }, []);

  useEffect(() => {
    if (activeTab !== 'info') {
      fetchTabData(activeTab);
    }
  }, [activeTab]);

  // Function to refresh current tab data
  const refreshCurrentTabData = () => {
    if (activeTab !== 'info') {
      fetchTabData(activeTab);
    }
  };

  // Listings section removed as per request

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/owner-profile/info', {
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

  const fetchVerification = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/owner-profile/verification', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setVerification(data);
      }
    } catch (e) {
      console.error('Error fetching verification:', e);
    }
  };

  const fetchTabData = async (tab) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let endpoint = '';
      
      switch (tab) {
        case 'tenants':
          endpoint = '/api/owner-profile/interested-tenants';
          break;
        case 'analytics':
          endpoint = '/api/owner-profile/analytics';
          break;
        case 'payments':
          endpoint = '/api/owner-profile/payments';
          break;
        case 'agreements':
          endpoint = '/api/owner-profile/agreements';
          break;
        case 'notifications':
          endpoint = '/api/owner-profile/notifications';
          break;
        case 'verification':
          await fetchVerification();
          setLoading(false);
          return;
        default:
          setLoading(false);
          return;
      }

      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        switch (tab) {
          case 'tenants':
            setInterestedTenants(data);
            break;
          case 'analytics':
            setAnalytics(data);
            break;
          case 'payments':
            setPayments(data);
            break;
          case 'agreements':
            setAgreements(data);
            break;
          case 'notifications':
            setNotifications(data);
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

  const onUpload = async (type, file) => {
    if (!file) return;
    // Client-side validation
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type)) {
      toast.error('Invalid file type. Allowed: PDF, JPG, PNG');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large. Max 5MB');
      return;
    }
    try {
      setUploading((u) => ({ ...u, [type]: true }));
      const token = localStorage.getItem('token');
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`/api/owner-profile/verification/${type}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form
      });
      if (res.ok) {
        toast.success('Uploaded successfully');
        await fetchVerification();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Rejected – Please Reupload');
      }
    } catch (e) {
      console.error('Upload error:', e);
      toast.error('Upload failed');
    } finally {
      setUploading((u) => ({ ...u, [type]: false }));
    }
  };

  const onDeleteDoc = async (type) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/owner-profile/verification/${type}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Deleted');
        await fetchVerification();
      } else {
        toast.error('Delete failed');
      }
    } catch (e) {
      console.error('Delete error:', e);
      toast.error('Delete failed');
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/owner-profile/info', {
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
          {editMode ? (
            <input
              type="text"
              value={formData.businessName || ''}
              onChange={(e) => setFormData({...formData, businessName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">{profileData?.businessName || 'Not provided'}</p>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Business License</label>
          {editMode ? (
            <input
              type="text"
              value={formData.businessLicense || ''}
              onChange={(e) => setFormData({...formData, businessLicense: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          ) : (
            <p className="text-gray-900 font-medium">{profileData?.businessLicense || 'Not provided'}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Property Owner
            </span>
            {verification?.status === 'verified' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Verified Owner ✅
              </span>
            )}
          </div>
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

  
  const renderVerification = () => (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Property Verification</h2>
        <p className="text-sm text-gray-600 mt-1">Upload required documents to verify your ownership.</p>
        <div className="mt-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            verification?.status === 'verified' ? 'bg-green-100 text-green-800' :
            verification?.status === 'rejected' ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
            Status: {verification?.status || 'pending'}
          </span>
          {verification?.reason && (
            <span className="ml-2 text-xs text-red-700">Reason: {verification.reason}</span>
          )}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Step 1: Proof of Ownership</h3>
        {verification?.ownershipDoc ? (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              <p className="font-medium">{verification.ownershipDoc.originalName}</p>
              <p className="text-gray-500 text-xs">Uploaded: {new Date(verification.ownershipDoc.uploadedAt).toLocaleString()}</p>
            </div>
            <button
              onClick={() => onDeleteDoc('ownership')}
              disabled={uploading.ownership}
              className="inline-flex items-center px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-60"
            >
              <FaTimes className="h-4 w-4 mr-2" /> Remove
            </button>
          </div>
        ) : (
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png"
            onChange={(e) => e.target.files && onUpload('ownership', e.target.files[0])}
            className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Step 2: Government ID</h3>
        {verification?.idDoc ? (
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              <p className="font-medium">{verification.idDoc.originalName}</p>
              <p className="text-gray-500 text-xs">Uploaded: {new Date(verification.idDoc.uploadedAt).toLocaleString()}</p>
            </div>
            <button
              onClick={() => onDeleteDoc('id')}
              disabled={uploading.id}
              className="inline-flex items-center px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-60"
            >
              <FaTimes className="h-4 w-4 mr-2" /> Remove
            </button>
          </div>
        ) : (
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png"
            onChange={(e) => e.target.files && onUpload('id', e.target.files[0])}
            className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        )}
      </div>

      <p className="mt-4 text-xs text-gray-500">Allowed file types: PDF, JPG, PNG. Maximum size: 5MB.</p>
    </div>
  );
  
  const renderAnalytics = () => (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
        <button
          onClick={() => fetchTabData('analytics')}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Refresh</span>
        </button>
      </div>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : analytics ? (
        <div className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Total Properties</p>
                  <p className="text-3xl font-bold">{analytics.totalProperties}</p>
                </div>
                <FaHome className="h-8 w-8 text-blue-200" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Total Views</p>
                  <p className="text-3xl font-bold">{analytics.totalViews}</p>
                </div>
                <FaEye className="h-8 w-8 text-green-200" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Total Bookings</p>
                  <p className="text-3xl font-bold">{analytics.totalBookings}</p>
                </div>
                <FaCalendarAlt className="h-8 w-8 text-purple-200" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">Conversion Rate</p>
                  <p className="text-3xl font-bold">{analytics.conversionRate}%</p>
                </div>
                <FaChartBar className="h-8 w-8 text-orange-200" />
              </div>
            </div>
          </div>

          {/* Additional Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm">Total Enquiries</p>
                  <p className="text-3xl font-bold">{analytics.totalEnquiries || 0}</p>
                </div>
                <FaEnvelope className="h-8 w-8 text-indigo-200" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-pink-100 text-sm">Total Favorites</p>
                  <p className="text-3xl font-bold">{analytics.totalFavorites || 0}</p>
                </div>
                <FaUsers className="h-8 w-8 text-pink-200" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">Average Rating</p>
                  <p className="text-3xl font-bold">{analytics.averageRating || 0}</p>
                </div>
                <FaChartBar className="h-8 w-8 text-yellow-200" />
              </div>
            </div>
          </div>

          {/* Revenue Summary */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-green-800">Total Revenue</h3>
                <p className="text-green-600">Total token amount received from bookings</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-green-800">
                  ₹{analytics.totalRevenue?.toLocaleString() || 0}
                </p>
                <p className="text-sm text-green-600">Token Amount</p>
              </div>
            </div>
          </div>

          {/* Property-wise Analytics */}
          {analytics.propertyAnalytics && analytics.propertyAnalytics.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Property Performance</h3>
                <p className="text-sm text-gray-600">Individual property analytics and metrics</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enquiries</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bookings</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Favorites</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {analytics.propertyAnalytics.map((property, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{property.property.title}</div>
                            <div className="text-sm text-gray-500">{property.property.location.city}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{property.views}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{property.enquiries}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{property.bookings}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{property.favorites}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{property.revenue?.toLocaleString() || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaChartBar className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No analytics data available</p>
        </div>
      )}
    </div>
  );
  

  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return renderBasicInfo();
      case 'analytics':
        return renderAnalytics();
      case 'verification':
        return renderVerification();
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

export default OwnerProfile;
