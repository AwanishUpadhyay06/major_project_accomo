import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaFilter, FaMapMarkerAlt, FaDollarSign, FaBed, FaWifi, FaSnowflake, FaCouch, FaUsers, FaCog, FaBell, FaQuestionCircle, FaTicketAlt, FaCommentDots, FaCalendarAlt, FaClipboardList, FaEye, FaHourglassHalf, FaCheckCircle, FaTimesCircle, FaEnvelope, FaPhone } from 'react-icons/fa';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import PropertyCard from '../components/PropertyCard';
import Settings from '../components/Settings';
import toast from 'react-hot-toast';

const TenantDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { socket, isConnected, notifications: liveNotifications = [], markNotificationRead } = useSocket();
  const { user } = useAuth();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const unreadCount = Array.isArray(liveNotifications) ? liveNotifications.filter(n => !n.read).length : 0;
  
  // Booking management states
  const [showBookingsSection, setShowBookingsSection] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // Handle socket connection state (log only)
  useEffect(() => {
    if (socket) {
      console.log('Socket connection status:', isConnected ? 'Connected' : 'Disconnected');
    }
  }, [socket, isConnected]);

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    propertyType: '',
    bedrooms: '',
    location: '',
    bachelorsAllowed: '',
    wifi: false,
    ac: false,
    furnished: ''
  });

  // Fetch properties
  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/properties', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProperties(data);
        setFilteredProperties(data);
      } else {
        toast.error('Failed to fetch properties');
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast.error('Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...properties];

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(property =>
        property.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        property.location.city.toLowerCase().includes(filters.search.toLowerCase()) ||
        property.location.address.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    // Price range
    if (filters.minPrice) {
      filtered = filtered.filter(property => property.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(property => property.price <= Number(filters.maxPrice));
    }

    // Property type
    if (filters.propertyType) {
      filtered = filtered.filter(property => property.propertyType === filters.propertyType);
    }

    // Bedrooms
    if (filters.bedrooms) {
      filtered = filtered.filter(property => property.bedrooms >= Number(filters.bedrooms));
    }

    // Location
    if (filters.location) {
      filtered = filtered.filter(property =>
        property.location.city.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Bachelors allowed
    if (filters.bachelorsAllowed !== '') {
      filtered = filtered.filter(property => 
        property.bachelorsAllowed === (filters.bachelorsAllowed === 'true')
      );
    }

    // WiFi
    if (filters.wifi) {
      filtered = filtered.filter(property => property.features.includes('WiFi'));
    }

    // AC
    if (filters.ac) {
      filtered = filtered.filter(property => property.features.includes('AC'));
    }

    // Furnished
    if (filters.furnished) {
      filtered = filtered.filter(property => property.furnishingStatus === filters.furnished);
    }

    setFilteredProperties(filtered);
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      search: '',
      minPrice: '',
      maxPrice: '',
      propertyType: '',
      bedrooms: '',
      location: '',
      bachelorsAllowed: '',
      wifi: false,
      ac: false,
      furnished: ''
    });
    setFilteredProperties(properties);
  };

  // Real-time updates
  useEffect(() => {
    if (socket) {
      socket.on('new-property', (newProperty) => {
        setProperties(prev => [newProperty, ...prev]);
        setFilteredProperties(prev => [newProperty, ...prev]);
        toast.success('New property available!', {
          icon: '🏠',
          duration: 4000
        });
      });

      return () => {
        socket.off('new-property');
      };
    }
  }, [socket]);

  // Apply filters when filters change
  useEffect(() => {
    applyFilters();
  }, [filters, properties]);

  // Fetch user bookings
  const fetchBookings = async () => {
    if (!user?.id) return;
    try {
      setBookingsLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/bookings/user/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      } else {
        toast.error('Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to fetch bookings');
    } finally {
      setBookingsLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchProperties();
    if (user?.id) {
      fetchBookings();
    }
  }, [user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 mx-auto"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-600 border-t-transparent absolute top-0 left-1/2 transform -translate-x-1/2"></div>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">
              Finding Perfect Properties
            </h3>
            <p className="text-slate-600">Loading amazing rental options for you...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">

      {/* Modern Header */}
      <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 shadow-xl border-b border-blue-100/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent leading-tight">
                Find Your Perfect Home
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl leading-relaxed">
                Browse our curated collection of verified rental properties with modern amenities
              </p>
            </div>
            <div className="mt-6 sm:mt-0">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <span className="inline-flex items-center px-4 py-2 rounded-2xl text-sm font-bold bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 shadow-lg border border-green-200">
                  <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full mr-3 animate-pulse shadow-sm"></div>
                  Real-time Updates
                </span>
                
                {/* Notifications Bell */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <button
                      onClick={() => setShowNotifDropdown((s) => !s)}
                      className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg relative"
                      title="Notifications"
                      aria-label="Notifications"
                    >
                      <FaBell className="h-5 w-5" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-bold leading-none text-white bg-red-600 rounded-full">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    {showNotifDropdown && (
                      <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-auto bg-white rounded-xl shadow-xl border border-gray-100 z-50">
                        <div className="p-3 border-b font-semibold text-slate-800">Notifications</div>
                        <div className="divide-y">
                          {(liveNotifications || []).slice(0, 20).map((n) => (
                            <div key={n._id} className={`p-3 ${n.read ? 'bg-white' : 'bg-blue-50'}`}>
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="text-xs text-gray-500">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}</div>
                                  <div className="text-sm font-medium text-slate-900">{n.title || n.type}</div>
                                  <div className="text-sm text-slate-700">{n.message}</div>
                                </div>
                                {!n.read && (
                                  <button
                                    className="text-xs text-blue-600 hover:underline ml-2"
                                    onClick={() => markNotificationRead(n._id)}
                                  >
                                    Mark read
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                          {(liveNotifications || []).length === 0 && (
                            <div className="p-4 text-center text-sm text-gray-500">No notifications</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bookings Button */}
                  <button
                    onClick={() => setShowBookingsSection(!showBookingsSection)}
                    className={`p-3 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg ${
                      showBookingsSection 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                    title="My Bookings"
                  >
                    <FaClipboardList className="h-5 w-5" />
                  </button>

                  {/* Settings Button */}
                <button
                  onClick={() => setShowSettings(true)}
                  className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg"
                  title="Account Settings"
                >
                  <FaCog className="h-5 w-5" />
                </button>
                </div>
                
                <div className="text-right">
                  <p className="text-sm text-slate-500">Welcome back,</p>
                  <p className="font-bold text-slate-900">{user?.name || 'Tenant'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Bookings Management Section */}
        {showBookingsSection && (
          <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8 mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">
                My Bookings
              </h2>
              <button
                onClick={fetchBookings}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                disabled={bookingsLoading}
              >
                {bookingsLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {bookingsLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : bookings.length > 0 ? (
              <div className="grid gap-6">
                {bookings.map((booking) => (
                  <div key={booking._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {booking.property?.title || 'Property Booking'}
                            </h3>
                            <div className="flex items-center text-gray-600 mb-2">
                              <FaMapMarkerAlt className="mr-2 h-4 w-4" />
                              <span className="text-sm">
                                {booking.property?.location?.city}, {booking.property?.location?.state}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'Reserved' ? 'bg-yellow-100 text-yellow-800' :
                              booking.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                              booking.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {booking.status}
                            </span>
                            {booking.tokenStatus && (
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                booking.tokenStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                                booking.tokenStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                Token: {booking.tokenStatus}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div className="text-center p-3 bg-gray-50 rounded-xl">
                            <FaDollarSign className="h-5 w-5 text-green-600 mx-auto mb-1" />
                            <div className="text-sm font-medium text-gray-900">
                              ₹{Number(booking.property?.price || 0).toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-600">Monthly Rent</div>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-xl">
                            <FaCalendarAlt className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                            <div className="text-sm font-medium text-gray-900">
                              {new Date(booking.createdAt).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-gray-600">Booking Date</div>
                          </div>
                          {booking.reservedUntil && (
                            <div className="text-center p-3 bg-gray-50 rounded-xl">
                              <FaHourglassHalf className="h-5 w-5 text-orange-600 mx-auto mb-1" />
                              <div className="text-sm font-medium text-gray-900">
                                {new Date(booking.reservedUntil).toLocaleDateString()}
                              </div>
                              <div className="text-xs text-gray-600">Reserved Until</div>
                            </div>
                          )}
                          {booking.visitDate && (
                            <div className="text-center p-3 bg-gray-50 rounded-xl">
                              <FaEye className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                              <div className="text-sm font-medium text-gray-900">
                                {new Date(booking.visitDate).toLocaleDateString()}
                              </div>
                              <div className="text-xs text-gray-600">Visit Date</div>
                            </div>
                          )}
                        </div>

                        {/* Owner Contact */}
                        {booking.property?.owner && (
                          <div className="bg-blue-50 rounded-xl p-4 mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">Owner Contact</h4>
                            <div className="flex flex-wrap gap-4 text-sm">
                              <div className="flex items-center">
                                <FaEnvelope className="mr-2 text-gray-400" />
                                <span>{booking.property.owner.email}</span>
                              </div>
                              {booking.property.owner.phone && (
                                <div className="flex items-center">
                                  <FaPhone className="mr-2 text-gray-400" />
                                  <span>{booking.property.owner.phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col space-y-2 lg:ml-6">
                        <Link
                          to={`/properties/${booking.property?._id}`}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
                        >
                          View Property
                        </Link>
                        {booking.status === 'Reserved' && (
                          <div className="text-center">
                            <div className="text-xs text-orange-600 font-medium mb-1">
                              Reservation Active
                            </div>
                            {booking.reservedUntil && (
                              <div className="text-xs text-gray-600">
                                Expires: {new Date(booking.reservedUntil).toLocaleString()}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-to-r from-slate-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FaClipboardList className="h-12 w-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent mb-4">
                  No Bookings Yet
                </h3>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  You haven't made any property bookings yet. Start exploring properties to find your perfect home!
                </p>
                <button
                  onClick={() => setShowBookingsSection(false)}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Browse Properties
                </button>
              </div>
            )}
          </div>
        )}

        {/* Modern Search and Filter Bar */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8 mb-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
            {/* Enhanced Search */}
            <div className="flex-1 max-w-2xl">
              <div className="relative group">
                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                <input
                  type="text"
                  placeholder="Search by title, city, or address..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all duration-300 text-slate-900 placeholder-slate-500 font-medium shadow-sm"
                />
              </div>
            </div>

            {/* Modern Filter Controls */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`group flex items-center px-6 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                  showFilters 
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-blue-500/25' 
                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                <FaFilter className={`mr-2 transition-transform duration-300 ${
                  showFilters ? 'rotate-12' : 'group-hover:rotate-12'
                }`} />
                Filters
              </button>
              <button
                onClick={clearFilters}
                className="px-6 py-3 text-slate-600 hover:text-slate-900 font-medium hover:bg-slate-100 rounded-2xl transition-all duration-300"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Modern Advanced Filters */}
          {showFilters && (
            <div className="mt-8 pt-8 border-t border-slate-200/60">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Price Range */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaDollarSign className="mr-2 text-green-500" />
                    Price Range
                  </label>
                  <div className="flex space-x-3">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-green-500/20 focus:border-green-500 focus:bg-white transition-all duration-300 text-slate-900 placeholder-slate-500 font-medium shadow-sm"
                    />
                    <input
                      type="number"
                      placeholder=""
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-green-500/20 focus:border-green-500 focus:bg-white transition-all duration-300 text-slate-900 placeholder-slate-500 font-medium shadow-sm"
                    />
                  </div>
                </div>

                {/* Property Type */}
                <div className="space-y-4">
                  <label className="flex items-center text-sm font-bold text-slate-700">
                    <FaMapMarkerAlt className="mr-2 text-blue-500" />
                    Property Type
                  </label>
                  <select
                    value={filters.propertyType}
                    onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-slate-900 font-medium shadow-sm cursor-pointer"
                  >
                    <option value="">All Types</option>
                    <option value="1BHK">1BHK</option>
                    <option value="2BHK">2BHK</option>
                    <option value="3BHK">3BHK</option>
                    <option value="Studio">Studio</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Villa">Villa</option>
                  </select>
                </div>

                {/* Bedrooms */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaBed className="mr-2 text-purple-500" />
                    Min Bedrooms
                  </label>
                  <select
                    value={filters.bedrooms}
                    onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 focus:bg-white transition-all duration-300 text-slate-900 font-medium shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                {/* Location */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaMapMarkerAlt className="mr-2 text-orange-500" />
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="City name..."
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white transition-all duration-300 text-slate-900 placeholder-slate-500 font-medium shadow-sm"
                  />
                </div>
              </div>

              {/* Additional Modern Filters */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Bachelors Allowed */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaUsers className="mr-2 text-indigo-500" />
                    Bachelors Allowed
                  </label>
                  <select
                    value={filters.bachelorsAllowed}
                    onChange={(e) => handleFilterChange('bachelorsAllowed', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-all duration-300 text-slate-900 font-medium shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="">Any</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>

                {/* Furnishing Status */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaCouch className="mr-2 text-pink-500" />
                    Furnishing
                  </label>
                  <select
                    value={filters.furnished}
                    onChange={(e) => handleFilterChange('furnished', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 focus:bg-white transition-all duration-300 text-slate-900 font-medium shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="">Any</option>
                    <option value="None">Unfurnished</option>
                    <option value="Half">Half Furnished</option>
                    <option value="Fully">Fully Furnished</option>
                  </select>
                </div>

                {/* Modern WiFi Checkbox */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaWifi className="mr-2 text-cyan-500" />
                    Amenities
                  </label>
                  <div className="flex items-center p-4 bg-slate-50/50 border border-slate-200 rounded-xl hover:bg-white transition-all duration-300 shadow-sm">
                    <input
                      type="checkbox"
                      id="wifi"
                      checked={filters.wifi}
                      onChange={(e) => handleFilterChange('wifi', e.target.checked)}
                      className="h-5 w-5 text-cyan-600 focus:ring-4 focus:ring-cyan-500/20 border-slate-300 rounded-lg transition-all duration-300"
                    />
                    <label htmlFor="wifi" className="ml-3 flex items-center text-sm font-medium text-slate-700 cursor-pointer">
                      <FaWifi className="mr-2 text-cyan-500" />
                      WiFi Available
                    </label>
                  </div>
                </div>

                {/* Modern AC Checkbox */}
                <div className="space-y-3">
                  <label className="flex items-center text-sm font-bold text-slate-700 mb-3">
                    <FaSnowflake className="mr-2 text-blue-500" />
                    Climate Control
                  </label>
                  <div className="flex items-center p-4 bg-slate-50/50 border border-slate-200 rounded-xl hover:bg-white transition-all duration-300 shadow-sm">
                    <input
                      type="checkbox"
                      id="ac"
                      checked={filters.ac}
                      onChange={(e) => handleFilterChange('ac', e.target.checked)}
                      className="h-5 w-5 text-blue-600 focus:ring-4 focus:ring-blue-500/20 border-slate-300 rounded-lg transition-all duration-300"
                    />
                    <label htmlFor="ac" className="ml-3 flex items-center text-sm font-medium text-slate-700 cursor-pointer">
                      <FaSnowflake className="mr-2 text-blue-500" />
                      Air Conditioning
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modern Results Count */}
        <div className="mb-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <p className="text-lg font-semibold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">
              Showing <span className="font-bold text-blue-600">{filteredProperties.length}</span> properties
              {(filters.search || Object.values(filters).some(v => v !== '' && v !== false)) && (
                <span className="ml-2 text-slate-500">
                  (filtered from <span className="font-bold text-slate-700">{properties.length}</span> total)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Modern Properties Grid */}
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProperties.map((property) => (
              <div key={property._id} className="transform hover:scale-105 transition-all duration-300">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-12 shadow-2xl border border-white/20 max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-r from-slate-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaSearch className="h-12 w-12 text-slate-400" />
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent mb-4">
                No Properties Found
              </h3>
              <p className="text-slate-600 mb-8 leading-relaxed">
                We couldn't find any properties matching your criteria. Try adjusting your search filters to discover more options.
              </p>
              {(filters.search || Object.values(filters).some(v => v !== '' && v !== false)) && (
                <button
                  onClick={clearFilters}
                  className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center space-x-3 mx-auto"
                >
                  <span>Clear All Filters</span>
                  <FaFilter className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <Settings 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
};

export default TenantDashboard;
