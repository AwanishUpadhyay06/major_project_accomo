import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AuthDebugger = () => {
  const { user } = useAuth();
  const [debugInfo, setDebugInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const testAuth = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      console.log('=== AUTH DEBUG TEST ===');
      console.log('Token from localStorage:', token ? 'EXISTS' : 'MISSING');
      console.log('User from context:', user);
      
      if (!token) {
        setDebugInfo({
          error: 'No authentication token found',
          solution: 'Please log in again'
        });
        return;
      }

      // Test the debug endpoint
      const response = await fetch('/api/properties/debug/auth', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (response.ok) {
        setDebugInfo({
          status: 'SUCCESS',
          user: data.user,
          isOwner: data.isOwner,
          message: data.message
        });
      } else {
        setDebugInfo({
          status: 'ERROR',
          error: data.message,
          debug: data.debug || null
        });
      }
    } catch (error) {
      console.error('Auth test error:', error);
      setDebugInfo({
        status: 'ERROR',
        error: 'Network error: ' + error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold text-yellow-800 mb-2">🔍 Authentication Debugger</h3>
      
      <div className="mb-3">
        <p className="text-sm text-yellow-700">
          <strong>Current User:</strong> {user ? `${user.name} (${user.role})` : 'Not logged in'}
        </p>
        <p className="text-sm text-yellow-700">
          <strong>Token Status:</strong> {localStorage.getItem('token') ? '✅ Present' : '❌ Missing'}
        </p>
      </div>

      <button
        onClick={testAuth}
        disabled={loading}
        className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Authentication'}
      </button>

      {debugInfo && (
        <div className="mt-4 p-3 bg-white rounded border">
          <h4 className="font-semibold mb-2">Debug Results:</h4>
          <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
          
          {debugInfo.status === 'ERROR' && (
            <div className="mt-2 p-2 bg-red-100 text-red-700 rounded">
              <strong>Issue:</strong> {debugInfo.error}
              {debugInfo.error.includes('No token') && (
                <p className="mt-1 text-sm">
                  <strong>Solution:</strong> Please log out and log back in to refresh your authentication token.
                </p>
              )}
              {debugInfo.error.includes('permission') && (
                <p className="mt-1 text-sm">
                  <strong>Solution:</strong> Your account role needs to be set to 'owner'. Contact support or check the database.
                </p>
              )}
            </div>
          )}
          
          {debugInfo.status === 'SUCCESS' && !debugInfo.isOwner && (
            <div className="mt-2 p-2 bg-orange-100 text-orange-700 rounded">
              <strong>Issue:</strong> Your account role is '{debugInfo.user.role}' but needs to be 'owner' to add properties.
              <p className="mt-1 text-sm">
                <strong>Solution:</strong> Contact support to update your account role to 'owner'.
              </p>
            </div>
          )}
          
          {debugInfo.status === 'SUCCESS' && debugInfo.isOwner && (
            <div className="mt-2 p-2 bg-green-100 text-green-700 rounded">
              <strong>✅ Authentication is working correctly!</strong> You should be able to add properties.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AuthDebugger;
