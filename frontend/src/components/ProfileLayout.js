import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FaUser, FaEdit, FaCog, FaBell, FaSignOutAlt, FaHome, FaHeart, FaCalendarAlt, FaEnvelope, FaStar, FaFileAlt, FaCreditCard, FaChartBar, FaUsers, FaHandshake, FaClipboardList } from 'react-icons/fa';

const ProfileLayout = ({ children, activeTab, onTabChange }) => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem('token');
      const endpoint = user.role === 'tenant' ? '/api/tenant-profile/info' : '/api/owner-profile/info';
      
      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tenantTabs = [
    { id: 'info', label: 'Basic Info', icon: FaUser },
    { id: 'favorites', label: 'My Favorites', icon: FaHeart },
    { id: 'enquiries', label: 'My Enquiries', icon: FaEnvelope },
    { id: 'reviews', label: 'My Reviews', icon: FaStar },
    { id: 'documents', label: 'My Documents', icon: FaFileAlt },
    { id: 'verification', label: 'Verification', icon: FaClipboardList },
    { id: 'payments', label: 'Payments', icon: FaCreditCard },
    { id: 'agreements', label: 'Rental Agreements', icon: FaHandshake },
    // Removed: My Activity, My Bookings, Notifications, Settings
  ];

  const ownerTabs = [
    { id: 'info', label: 'Basic Info', icon: FaUser },
    { id: 'tenants', label: 'Tenant Info', icon: FaUsers },
    { id: 'messaging', label: 'Messaging', icon: FaEnvelope },
    { id: 'verification', label: 'Property Verification', icon: FaClipboardList },
    { id: 'analytics', label: 'Analytics', icon: FaChartBar },
    { id: 'payments', label: 'Payments', icon: FaCreditCard },
    { id: 'agreements', label: 'Rental Agreements', icon: FaHandshake },
    // Removed: Notifications, Settings
  ];

  const tabs = user.role === 'tenant' ? tenantTabs : ownerTabs;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {profileData?.name?.charAt(0) || user.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
                  {profileData?.name || user.name}
                </h1>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.role === 'owner' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.role === 'owner' ? 'Property Owner' : 'Tenant'}
                  </span>
                  <span className="text-gray-600">{profileData?.email || user.email}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                <FaEdit className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                <FaBell className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="p-6 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-white/20">
                <h2 className="text-lg font-semibold text-gray-900">Profile Menu</h2>
              </div>
              <nav className="p-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => onTabChange(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg transform scale-105'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-indigo-600'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${activeTab === tab.id ? 'text-white' : 'text-gray-500'}`} />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileLayout;
