import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import SocketTester from './components/debug/SocketTester';
import SupportRoutes from './routes/supportRoutes';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TenantDashboard from './pages/TenantDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import PropertyDetails from './pages/PropertyDetails';
import AddProperty from './pages/AddProperty';
import EditProperty from './pages/EditProperty';
import Profile from './pages/Profile';
import TenantProfile from './pages/TenantProfile';
import OwnerProfile from './pages/OwnerProfile';
import OwnerEnquiries from './pages/OwnerEnquiries';
import OwnerVisitRequests from './pages/OwnerVisitRequests';
import BookingConfirmation from './pages/BookingConfirmation';

// Layout component that includes Navbar, Content, and Footer
const AppLayout = () => (
  <div className="min-h-screen bg-secondary-50 flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  const { user } = useAuth();

  const router = createBrowserRouter([
    {
      element: <AppLayout />,
      children: [
        {
          path: "/",
          element: <Home />,
        },
        {
          path: "/login",
          element: user ? <Navigate to="/" replace /> : <Login />,
        },
        {
          path: "/register",
          element: user ? <Navigate to="/" replace /> : <Register />,
        },
        {
          path: "/properties/:id",
          element: <PropertyDetails />,
        },
        {
          path: "/booking-confirmation/:bookingId",
          element: (
            <ProtectedRoute allowedRoles={['tenant']}>
              <BookingConfirmation />
            </ProtectedRoute>
          ),
        },
        {
          path: "/tenant-dashboard",
          element: (
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboard />
            </ProtectedRoute>
          ),
        },
        {
          path: "/owner-dashboard",
          element: (
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerDashboard />
            </ProtectedRoute>
          ),
        },
        {
          path: "/owner-enquiries",
          element: (
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerEnquiries />
            </ProtectedRoute>
          ),
        },
        {
          path: "/owner-visit-requests",
          element: (
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerVisitRequests />
            </ProtectedRoute>
          ),
        },
        {
          path: "/add-property",
          element: (
            <ProtectedRoute allowedRoles={['owner']}>
              <AddProperty />
            </ProtectedRoute>
          ),
        },
        {
          path: "/edit-property/:id",
          element: (
            <ProtectedRoute allowedRoles={['owner']}>
              <EditProperty />
            </ProtectedRoute>
          ),
        },
        {
          path: "/profile",
          element: (
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          ),
        },
        {
          path: "/tenant-profile",
          element: (
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantProfile />
            </ProtectedRoute>
          ),
        },
        {
          path: "/owner-profile",
          element: (
            <ProtectedRoute allowedRoles={['owner']}>
              <OwnerProfile />
            </ProtectedRoute>
          ),
        },
        {
          path: "/support/*",
          element: (
            <ProtectedRoute allowedRoles={['admin', 'staff', 'owner', 'tenant']}>
              <SupportRoutes />
            </ProtectedRoute>
          ),
        },
        {
          path: "*",
          element: <Navigate to="/" replace />,
        }
      ]
    }
  ], {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    },
  });

  return <RouterProvider router={router} />;
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <AppContent />
        {/* SocketTester hidden per request */}
      </SocketProvider>
    </AuthProvider>
  );
}

export default App; 