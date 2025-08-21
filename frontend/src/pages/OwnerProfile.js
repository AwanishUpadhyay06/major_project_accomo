import React, { useState, useEffect } from 'react';
import ProfileLayout from '../components/ProfileLayout';
import { FaUser, FaEdit, FaSave, FaTimes, FaUpload, FaDownload, FaTrash, FaEye, FaCalendarAlt, FaHome, FaEnvelope, FaUsers, FaChartBar, FaCreditCard, FaHandshake, FaBell, FaCog, FaToggleOn, FaToggleOff, FaCheckCircle, FaTimesCircle, FaComments } from 'react-icons/fa';
import toast from 'react-hot-toast';

const OwnerProfile = () => {
  const [activeTab, setActiveTab] = useState('info');
  const [profileData, setProfileData] = useState(null);
  const [listings, setListings] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [visitRequests, setVisitRequests] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [interestedTenants, setInterestedTenants] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [payments, setPayments] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfileData();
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

  // Function to delete property
  const handleDeleteProperty = async (propertyId, propertyTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${propertyTitle}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/properties/${propertyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast.success('Property deleted successfully');
        // Refresh listings data
        fetchTabData('listings');
        // If analytics tab is active, refresh it too
        if (activeTab === 'analytics') {
          fetchTabData('analytics');
        }
      } else {
        toast.error('Failed to delete property');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      toast.error('Failed to delete property');
    }
  };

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

  const fetchTabData = async (tab) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let endpoint = '';
      
      switch (tab) {
        case 'listings':
          endpoint = '/api/owner-profile/listings';
          break;
        case 'bookings':
          // Fetch both booking and visit requests
          const [bookingRes, visitRes, enquiryRes] = await Promise.all([
            fetch('/api/owner-profile/booking-requests', { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch('/api/owner-profile/visit-requests', { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch('/api/owner-profile/enquiries', { headers: { 'Authorization': `Bearer ${token}` } })
          ]);
          
          if (bookingRes.ok) setBookingRequests(await bookingRes.json());
          if (visitRes.ok) setVisitRequests(await visitRes.json());
          if (enquiryRes.ok) setEnquiries(await enquiryRes.json());
          setLoading(false);
          return;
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
          case 'listings':
            setListings(data);
            break;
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
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Property Owner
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

  const renderListings = () => (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Property Listings</h2>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((property) => (
            <div key={property._id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
              {property.images?.[0] && (
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{property.title}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    property.isVisible 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {property.isVisible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-2">{property.location}</p>
                <p className="text-lg font-bold text-indigo-600 mb-3">₹{property.rent?.toLocaleString()}/month</p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                  <span>{property.analytics?.views || 0} views</span>
                  <span>{property.analytics?.enquiries || 0} enquiries</span>
                  <span>{property.analytics?.bookings || 0} bookings</span>
                </div>

                <div className="flex space-x-2">
                  <button className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors">
                    <FaEye className="h-4 w-4" />
                    <span>View</span>
                  </button>
                  <button className="flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors">
                    <FaEdit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteProperty(property._id, property.title)}
                    className="flex items-center justify-center px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                  >
                    <FaTrash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FaHome className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No properties listed yet</p>
          <p className="text-sm">Add your first property to get started</p>
        </div>
      )}
    </div>
  );

  const renderBookingsAndLeads = () => (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Bookings & Leads</h2>
      
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Booking Requests */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Requests</h3>
            {bookingRequests.length > 0 ? (
              <div className="space-y-4">
                {bookingRequests.map((booking) => (
                  <div key={booking._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                          {booking.tenant?.name?.charAt(0) || 'T'}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{booking.tenant?.name}</h4>
                          <p className="text-gray-600">{booking.property?.title}</p>
                          <p className="text-sm text-gray-500">
                            Requested: {new Date(booking.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {booking.status}
                        </span>
                        {booking.status === 'pending' && (
                          <>
                            <button className="flex items-center space-x-1 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors">
                              <FaCheckCircle className="h-4 w-4" />
                              <span>Accept</span>
                            </button>
                            <button className="flex items-center space-x-1 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">
                              <FaTimesCircle className="h-4 w-4" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                        <button className="flex items-center space-x-1 px-3 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition-colors">
                          <FaComments className="h-4 w-4" />
                          <span>Chat</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No booking requests</p>
            )}
          </div>

          {/* Visit Requests */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Visit Requests</h3>
            {visitRequests.length > 0 ? (
              <div className="space-y-4">
                {visitRequests.map((visit) => (
                  <div key={visit._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold">
                          {visit.tenant?.name?.charAt(0) || 'T'}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{visit.tenant?.name}</h4>
                          <p className="text-gray-600">{visit.property?.title}</p>
                          <p className="text-sm text-gray-500">
                            Visit: {new Date(visit.visitDate).toLocaleDateString()} at {visit.visitTimeSlot}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          visit.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          visit.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {visit.status}
                        </span>
                        {visit.status === 'pending' && (
                          <>
                            <button className="flex items-center space-x-1 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors">
                              <FaCheckCircle className="h-4 w-4" />
                              <span>Accept</span>
                            </button>
                            <button className="flex items-center space-x-1 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">
                              <FaTimesCircle className="h-4 w-4" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No visit requests</p>
            )}
          </div>

          {/* Enquiries */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Enquiries</h3>
            {enquiries.length > 0 ? (
              <div className="space-y-4">
                {enquiries.map((enquiry) => (
                  <div key={enquiry._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {enquiry.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{enquiry.user?.name}</h4>
                            <p className="text-sm text-gray-600">{enquiry.property?.title}</p>
                          </div>
                        </div>
                        <div className="ml-13">
                          <p className="font-medium text-gray-900 mb-1">{enquiry.subject}</p>
                          <p className="text-gray-600 text-sm mb-2">{enquiry.message}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(enquiry.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button className="flex items-center space-x-1 px-3 py-1 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition-colors">
                        <FaEnvelope className="h-4 w-4" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No enquiries</p>
            )}
          </div>
        </div>
      )}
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
      case 'listings':
        return renderListings();
      case 'bookings':
        return renderBookingsAndLeads();
      case 'analytics':
        return renderAnalytics();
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
