import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaCheckCircle, FaHome, FaUser, FaEnvelope, FaPhone, FaCalendarAlt, FaDollarSign, FaMapMarkerAlt, FaArrowLeft, FaCopy, FaDownload, FaBell, FaVideo, FaCommentDots, FaHourglassHalf } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState('');

  // Fetch booking details
  const fetchBookingDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/bookings/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setBooking(data);
      } else {
        toast.error('Booking not found');
        navigate('/');
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      toast.error('Failed to load booking details');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  // Countdown for reservation expiry
  useEffect(() => {
    const timer = setInterval(() => {
      if (booking?.reservedUntil) {
        const end = new Date(booking.reservedUntil).getTime();
        const now = Date.now();
        const diff = end - now;
        if (diff <= 0) {
          setCountdown('Expired');
        } else {
          const hrs = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setCountdown(`${hrs}h ${mins}m ${secs}s`);
        }
      } else {
        setCountdown('');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [booking]);

  // Copy booking ID
  const copyBookingId = () => {
    navigator.clipboard.writeText(bookingId).then(() => {
      toast.success('Booking ID copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy booking ID');
    });
  };

  // Download booking confirmation
  const downloadConfirmation = () => {
    const content = `
BOOKING CONFIRMATION
====================

Booking ID: ${bookingId}
Property: ${booking?.property?.title}
Location: ${booking?.property?.location?.address}, ${booking?.property?.location?.city}
Status: ${booking?.status}
Booking Date: ${new Date(booking?.createdAt).toLocaleString()}
Monthly Rent: ₹${Number(booking?.property?.price || 0).toLocaleString()}
Security Deposit: ₹${Number(booking?.property?.deposit || 0).toLocaleString()}

Owner Contact:
Name: ${booking?.property?.owner?.name}
Email: ${booking?.property?.owner?.email}
Phone: ${booking?.property?.owner?.phone || 'Not provided'}

${booking?.reservedUntil ? `Reserved Until: ${new Date(booking.reservedUntil).toLocaleString()}` : ''}

Thank you for booking with us!
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-confirmation-${bookingId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Booking confirmation downloaded!');
  };

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    }
  }, [bookingId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-slate-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center space-y-6">
          <h1 className="text-2xl font-bold text-gray-900">Booking Not Found</h1>
          <p className="text-gray-600">The booking you're looking for doesn't exist.</p>
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <FaArrowLeft className="mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <FaArrowLeft className="mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaCheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
          <p className="text-xl text-gray-600">Your property reservation has been successfully created</p>
        </div>

        {/* Booking Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-white/20 overflow-hidden mb-8">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Booking Details</h2>
                <div className="flex items-center space-x-4">
                  <span className="text-blue-100">ID: {bookingId}</span>
                  <button
                    onClick={copyBookingId}
                    className="text-blue-100 hover:text-white transition-colors"
                    title="Copy Booking ID"
                  >
                    <FaCopy className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <button
                onClick={downloadConfirmation}
                className="flex items-center px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
              >
                <FaDownload className="mr-2" />
                Download
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            {/* Property Information */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <FaHome className="mr-3 text-blue-600" />
                Property Information
              </h3>
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">
                  {booking.property?.title}
                </h4>
                <div className="flex items-center text-gray-600 mb-4">
                  <FaMapMarkerAlt className="mr-2" />
                  <span>
                    {booking.property?.location?.address}, {booking.property?.location?.city}, {booking.property?.location?.state}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg">
                    <FaDollarSign className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <div className="text-lg font-semibold text-gray-900">
                      ₹{Number(booking.property?.price || 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Monthly Rent</div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <FaDollarSign className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-lg font-semibold text-gray-900">
                      ₹{Number(booking.property?.deposit || 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Security Deposit</div>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg">
                    <FaCalendarAlt className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-lg font-semibold text-gray-900">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-600">Booking Date</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Status */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Booking Status</h3>
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                      booking.status === 'Reserved' ? 'bg-yellow-100 text-yellow-800' :
                      booking.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {booking.status}
                    </span>
                    {booking.tokenStatus && (
                      <span className={`ml-3 px-4 py-2 rounded-full text-sm font-medium ${
                        booking.tokenStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                        booking.tokenStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        Token: {booking.tokenStatus}
                      </span>
                    )}
                  </div>
                </div>
                
                {booking.reservedUntil && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <FaHourglassHalf className="text-yellow-600 mr-3" />
                      <div>
                        <h4 className="font-medium text-yellow-800">Reservation Active</h4>
                        <p className="text-sm text-yellow-700">
                          Reserved until: {new Date(booking.reservedUntil).toLocaleString()}
                        </p>
                        {countdown && countdown !== 'Expired' && (
                          <p className="text-sm text-yellow-700 font-medium">
                            Time remaining: {countdown}
                          </p>
                        )}
                        {countdown === 'Expired' && (
                          <p className="text-sm text-red-700 font-medium">
                            Reservation has expired
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Owner Contact */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <FaUser className="mr-3 text-blue-600" />
                Owner Contact Information
              </h3>
              <div className="bg-blue-50 rounded-xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      {booking.property?.owner?.name || 'Property Owner'}
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-600">
                        <FaEnvelope className="mr-3 w-4" />
                        <span>{booking.property?.owner?.email}</span>
                      </div>
                      {booking.property?.owner?.phone && (
                        <div className="flex items-center text-gray-600">
                          <FaPhone className="mr-3 w-4" />
                          <span>{booking.property?.owner?.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <button className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <FaEnvelope className="mr-2" />
                      Send Message
                    </button>
                    <button className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                      <FaVideo className="mr-2" />
                      Schedule Virtual Visit
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">What's Next?</h3>
              <div className="space-y-4">
                <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <span className="text-blue-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Contact the Owner</h4>
                    <p className="text-gray-600 text-sm">
                      Reach out to discuss move-in details, documentation requirements, and any questions you may have.
                    </p>
                  </div>
                </div>
                <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <span className="text-blue-600 font-bold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Schedule a Property Visit</h4>
                    <p className="text-gray-600 text-sm">
                      Arrange a physical or virtual visit to inspect the property and finalize your decision.
                    </p>
                  </div>
                </div>
                <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <span className="text-blue-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Prepare Documentation</h4>
                    <p className="text-gray-600 text-sm">
                      Get your ID proof, income documents, and references ready for the rental agreement process.
                    </p>
                  </div>
                </div>
                <div className="flex items-start p-4 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <span className="text-blue-600 font-bold text-sm">4</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Complete Payment & Agreement</h4>
                    <p className="text-gray-600 text-sm">
                      Finalize the security deposit, first month's rent, and sign the rental agreement.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Important Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <div className="flex items-start">
                <FaBell className="text-yellow-600 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-yellow-800 mb-2">Important Notice</h4>
                  <p className="text-yellow-700 text-sm mb-3">
                    {booking.reservedUntil 
                      ? `Your reservation expires on ${new Date(booking.reservedUntil).toLocaleString()}. Please contact the owner soon to confirm your booking and proceed with the next steps.`
                      : 'Please contact the owner within 24 hours to confirm your booking and discuss the next steps in the rental process.'
                    }
                  </p>
                  <p className="text-yellow-700 text-sm">
                    Keep this booking confirmation safe for your records. You may need to reference the booking ID during future communications.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to={`/properties/${booking.property?._id}`}
            className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FaHome className="mr-2" />
            View Property
          </Link>
          <Link
            to="/"
            className="flex items-center justify-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <FaArrowLeft className="mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
