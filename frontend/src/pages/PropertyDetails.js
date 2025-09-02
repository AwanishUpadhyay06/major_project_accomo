import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaBed, FaBath, FaRulerCombined, FaStar, FaWifi, FaSnowflake, FaCouch, FaUsers, FaDumbbell, FaCar, FaShieldAlt, FaSwimmingPool, FaChild, FaSeedling, FaArrowUp, FaBolt, FaArrowLeft, FaHeart, FaRegHeart, FaShare, FaCalendarAlt, FaEnvelope, FaUpload, FaHistory, FaCreditCard, FaFileContract, FaBell, FaPhone, FaUser, FaCopy, FaVideo, FaQuestionCircle, FaHourglassHalf, FaMoneyBillWave, FaMap } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const PropertyDetails = () => {
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // New state for enhanced features
  const [isFavorite, setIsFavorite] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showVirtualVisitModal, setShowVirtualVisitModal] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [bookingHistory, setBookingHistory] = useState([]);
  const [ownerInfo, setOwnerInfo] = useState(null);
  // Token reservation UI state
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [activeBooking, setActiveBooking] = useState(null);
  const [countdown, setCountdown] = useState('');
  const [showBookingSuccessModal, setShowBookingSuccessModal] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);
  
  // Form states
  const [visitData, setVisitData] = useState({ date: '', timeSlot: '', notes: '' });
  const [virtualVisitData, setVirtualVisitData] = useState({ date: '', timeSlot: '', platform: 'Google Meet', notes: '' });
  const [enquiryData, setEnquiryData] = useState({ subject: '', message: '' });
  const [applicationFiles, setApplicationFiles] = useState([]);
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);
  
  const { id } = useParams();
  const { user } = useAuth();

  // Fetch property details
  const fetchPropertyDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/properties/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProperty(data);
        setReviews(data.reviews || []);
        setOwnerInfo(data.owner);
        
        // Check if property is favorited
        if (user) {
          checkFavoriteStatus();
          fetchBookingHistory();
          // Try to locate an active reservation for this property by this user
          try {
            const token = localStorage.getItem('token');
            const resp = await fetch(`/api/bookings/user/${user.id}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (resp.ok) {
              const list = await resp.json();
              const b = list.find(x => x.property?._id === id && x.status === 'Reserved');
              if (b) setActiveBooking(b);
            }
          } catch (e) {
            // ignore
          }
        }
      } else {
        toast.error('Failed to fetch property details');
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      toast.error('Failed to fetch property details');
    } finally {
      setLoading(false);
    }
  };

  // Countdown for reservation expiry
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeBooking?.reservedUntil) {
        const end = new Date(activeBooking.reservedUntil).getTime();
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
  }, [activeBooking]);

  const handleBookNow = () => {
    if (!user) {
      toast.error('Please login as tenant');
      return;
    }
    if (user.role !== 'tenant') {
      toast.error('Only tenants can book');
      return;
    }
    setShowTokenModal(true);
  };

  const startBooking = async () => {
    if (!property) return;
    try {
      setBookingInProgress(true);
      const token = localStorage.getItem('token');
      const r = await fetch('/api/bookings/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ property: id })
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.message || 'Failed to create booking');
      }
      const data = await r.json();
      
      // Store booking success data and show success modal
      setBookingSuccessData({
        bookingId: data._id || data.id,
        propertyTitle: property.title,
        propertyPrice: property.price,
        deposit: property.deposit,
        ownerName: ownerInfo?.name || property.owner?.name || 'Property Owner',
        ownerEmail: ownerInfo?.email || property.owner?.email,
        ownerPhone: ownerInfo?.phone || property.owner?.phone,
        reservedUntil: data.reservedUntil,
        tokenStatus: data.tokenStatus,
        status: data.status
      });
      
      setShowTokenModal(false);
      setShowBookingSuccessModal(true);
      fetchPropertyDetails();
    } catch (err) {
      toast.error(err.message || 'Booking failed');
    } finally {
      setBookingInProgress(false);
    }
  };

  // Token modal acts as booking confirmation modal now

  // Schedule virtual visit
  const handleScheduleVirtualVisit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/bookings/visit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          property: id,
          visitDate: virtualVisitData.date,
          visitTimeSlot: virtualVisitData.timeSlot,
          notes: `[Virtual (${virtualVisitData.platform})] ${virtualVisitData.notes || ''}`.trim(),
          visitType: 'virtual'
        })
      });
      if (response.ok) {
        toast.success('Virtual visit scheduled successfully!');
        setShowVirtualVisitModal(false);
        setVirtualVisitData({ date: '', timeSlot: '', platform: 'Google Meet', notes: '' });
        fetchBookingHistory();
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to schedule virtual visit');
      }
    } catch (error) {
      console.error('Error scheduling virtual visit:', error);
      toast.error('Failed to schedule virtual visit');
    }
  };

  // Check if property is favorited
  const checkFavoriteStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/favorites/check/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.isFavorite);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  // Toggle favorite status
  const toggleFavorite = async () => {
    try {
      const token = localStorage.getItem('token');
      const method = isFavorite ? 'DELETE' : 'POST';
      const response = await fetch(`/api/favorites/${id}`, {
        method,
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        setIsFavorite(!isFavorite);
        toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
      } else {
        toast.error('Failed to update favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorites');
    }
  };

  // Fetch booking history
  const fetchBookingHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/bookings/user/${user.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const propertyBookings = data.filter(booking => booking.property._id === id);
        setBookingHistory(propertyBookings);
      }
    } catch (error) {
      console.error('Error fetching booking history:', error);
    }
  };

  // Schedule visit
  const handleScheduleVisit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/bookings/visit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          property: id,
          visitDate: visitData.date,
          visitTimeSlot: visitData.timeSlot,
          notes: visitData.notes
        })
      });
      
      if (response.ok) {
        toast.success('Visit scheduled successfully!');
        setShowVisitModal(false);
        setVisitData({ date: '', timeSlot: '', notes: '' });
        fetchBookingHistory();
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to schedule visit');
      }
    } catch (error) {
      console.error('Error scheduling visit:', error);
      toast.error('Failed to schedule visit');
    }
  };

  // Send enquiry
  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    try {
      // Basic client-side validation to match backend rules
      const subject = (enquiryData.subject || '').trim();
      const message = (enquiryData.message || '').trim();
      if (subject.length < 5) {
        toast.error('Subject must be at least 5 characters');
        return;
      }
      if (message.length < 20) {
        toast.error('Message must be at least 20 characters');
        return;
      }

      const token = localStorage.getItem('token');
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          property: id,
          subject,
          message
        })
      });
      
      if (response.ok) {
        toast.success('Enquiry sent successfully!');
        setShowEnquiryModal(false);
        setEnquiryData({ subject: '', message: '' });
      } else {
        const error = await response.json().catch(() => ({}));
        // Show first validation error if present, else fallback message
        if (Array.isArray(error.errors) && error.errors.length > 0) {
          const first = error.errors[0];
          toast.error(first.msg || first.message || 'Failed to send enquiry');
        } else {
          toast.error(error.message || 'Failed to send enquiry');
        }
      }
    } catch (error) {
      console.error('Error sending enquiry:', error);
      toast.error('Failed to send enquiry');
    }
  };

  // Share listing
  const handleShareListing = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Link copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  // Show location on map
  const handleShowLocationOnMap = () => {
    setShowLocationModal(true);
  };

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          property: id,
          rating: reviewData.rating,
          comment: reviewData.comment
        })
      });

      if (response.ok) {
        const newReview = await response.json();
        setReviews(prev => [newReview, ...prev]);
        setShowReviewForm(false);
        setReviewData({ rating: 5, comment: '' });
        toast.success('Review submitted successfully!');
        
        // Update property rating
        setProperty(prev => ({
          ...prev,
          averageRating: ((prev.averageRating * prev.reviewCount + reviewData.rating) / (prev.reviewCount + 1)).toFixed(1),
          reviewCount: prev.reviewCount + 1
        }));
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Check if user has already reviewed this property
  const hasUserReviewed = reviews.some(review => review.tenant?._id === user?._id);

  // Initial fetch
  useEffect(() => {
    fetchPropertyDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h1>
          <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <FaArrowLeft className="mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <FaArrowLeft className="mr-2" />
            Back to Properties
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden mb-8">
              {property.images && property.images.length > 0 ? (
                <div className="relative">
                  <div className="aspect-w-16 aspect-h-9">
                    <img
                      src={property.images[currentImageIndex]}
                      alt={property.title}
                      className="w-full h-96 object-cover"
                    />
                  </div>
                  
                  {/* Image Navigation */}
                  {property.images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex(prev => prev === 0 ? property.images.length - 1 : prev - 1)}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                      >
                        ‹
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex(prev => prev === property.images.length - 1 ? 0 : prev + 1)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                      >
                        ›
                      </button>
                    </>
                  )}
                  
                  {/* Image Thumbnails */}
                  {property.images.length > 1 && (
                    <div className="p-4 bg-gray-50">
                      <div className="flex space-x-2 overflow-x-auto">
                        {property.images.map((image, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                              index === currentImageIndex ? 'border-primary-500' : 'border-gray-300'
                            }`}
                          >
                            <img
                              src={image}
                              alt={`${property.title} ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <FaBed className="h-16 w-16 mx-auto mb-4" />
                    <p>No images available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Property Information */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center text-gray-600 mb-4">
                    <FaMapMarkerAlt className="mr-2" />
                    <span>{property.location.address}, {property.location.city}, {property.location.state}</span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="flex items-center">
                      <FaBed className="mr-1" />
                      {property.bedrooms} bedrooms
                    </span>
                    <span className="flex items-center">
                      <FaBath className="mr-1" />
                      {property.bathrooms} bathrooms
                    </span>
                    <span className="flex items-center">
                      <FaRulerCombined className="mr-1" />
                      {property.area} sq ft
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary-600">
                    ₹{property.price.toLocaleString()}
                  </div>
                  <div className="text-gray-600">per month</div>
                  {user && user.role === 'tenant' && (
                    <button
                      onClick={handleBookNow}
                      className="mt-3 inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <FaMoneyBillWave className="mr-2" />
                      Book Now
                    </button>
                  )}
                </div>
              </div>

              {/* Property Type and Status */}
              <div className="flex items-center space-x-4 mb-6">
                <span className="inline-block bg-primary-100 text-primary-800 text-sm font-medium px-3 py-1 rounded-full">
                  {property.propertyType}
                </span>
                <span className={`inline-block text-sm font-medium px-3 py-1 rounded-full ${
                  property.availability === 'Available' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {property.availability}
                </span>
                {property.bachelorsAllowed && (
                  <span className="inline-flex items-center bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                    <FaUsers className="mr-1" />
                    Bachelors Allowed
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700 leading-relaxed">{property.description}</p>
              </div>

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Features</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.features.map((feature) => (
                      <div key={feature} className="flex items-center text-sm text-gray-700">
                        {feature === 'WiFi' && <FaWifi className="mr-2 text-green-600" />}
                        {feature === 'AC' && <FaSnowflake className="mr-2 text-blue-600" />}
                        {feature === 'Furnished' && <FaCouch className="mr-2 text-purple-600" />}
                        {feature === 'Unfurnished' && <FaCouch className="mr-2 text-gray-600" />}
                        {feature === 'Heating' && <FaSnowflake className="mr-2 text-red-600" />}
                        {feature === 'Balcony' && <FaSeedling className="mr-2 text-green-600" />}
                        {feature === 'Garden' && <FaSeedling className="mr-2 text-green-600" />}
                        {feature === 'Terrace' && <FaSeedling className="mr-2 text-green-600" />}
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Facilities */}
              {property.facilities && property.facilities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Facilities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.facilities.map((facility) => (
                      <div key={facility} className="flex items-center text-sm text-gray-700">
                        {facility === 'Gym' && <FaDumbbell className="mr-2 text-red-600" />}
                        {facility === 'Parking' && <FaCar className="mr-2 text-blue-600" />}
                        {facility === 'Security' && <FaShieldAlt className="mr-2 text-green-600" />}
                        {facility === 'Swimming Pool' && <FaSwimmingPool className="mr-2 text-blue-600" />}
                        {facility === 'Playground' && <FaChild className="mr-2 text-yellow-600" />}
                        {facility === 'Garden' && <FaSeedling className="mr-2 text-green-600" />}
                        {facility === 'Lift' && <FaArrowUp className="mr-2 text-gray-600" />}
                        {facility === 'Power Backup' && <FaBolt className="mr-2 text-yellow-600" />}
                        <span>{facility}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Furnishing Status */}
              {property.furnishingStatus && property.furnishingStatus !== 'None' && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Furnishing</h3>
                  <div className="flex items-center text-sm text-gray-700">
                    <FaCouch className="mr-2 text-purple-600" />
                    <span>{property.furnishingStatus} Furnished</span>
                  </div>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Reviews</h3>
                {user && user.role === 'tenant' && !hasUserReviewed ? (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Write a Review
                  </button>
                ) : null}
              </div>

              {/* Review Form */}
              {showReviewForm && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <form onSubmit={handleSubmitReview}>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                      <div className="flex items-center space-x-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewData(prev => ({ ...prev, rating: star }))}
                            className={`text-2xl ${star <= reviewData.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
                      <textarea
                        required
                        value={reviewData.comment}
                        onChange={(e) => setReviewData(prev => ({ ...prev, comment: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        placeholder="Share your experience with this property..."
                      />
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                      >
                        {submittingReview ? 'Submitting...' : 'Submit Review'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowReviewForm(false)}
                        className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Reviews List */}
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-600">
                              {review.tenant?.name?.charAt(0) || 'U'}
                            </span>
                          </div>
                          <span className="ml-2 font-medium text-gray-900">
                            {review.tenant?.name || 'Anonymous'}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <FaStar
                                key={star}
                                className={`h-4 w-4 ${star <= review.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FaStar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No reviews yet. Be the first to review this property!</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Reservation Status */}
            {activeBooking && (
              <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
                  <FaHourglassHalf className="mr-2 text-yellow-600" /> Reservation Status
                </h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex justify-between"><span>Status:</span><span className="font-medium">{activeBooking.status}</span></div>
                  <div className="flex justify-between"><span>Token:</span><span className="font-medium">{activeBooking.tokenStatus}</span></div>
                  {activeBooking.reservedUntil && (
                    <div className="flex justify-between"><span>Reserved Until:</span><span className="font-medium">{new Date(activeBooking.reservedUntil).toLocaleString()}</span></div>
                  )}
                  {countdown && (
                    <div className="flex justify-between"><span>Expires In:</span><span className="font-semibold text-red-600">{countdown}</span></div>
                  )}
                </div>
              </div>
            )}

            {/* Owner/Agent Contact Information */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <FaUser className="text-primary-600" />
                </div>
                <div className="ml-3">
                  <p className="font-medium text-gray-900">{ownerInfo?.name || property.owner?.name || 'Owner'}</p>
                  <p className="text-sm text-gray-600 capitalize">{ownerInfo?.role || 'Owner'}</p>
                </div>
              </div>
              <div className="space-y-3">
                {(ownerInfo?.email || property.owner?.email) && (
                  <div className="flex items-center text-sm text-gray-600">
                    <FaEnvelope className="mr-2 text-gray-400" />
                    <span>{ownerInfo?.email || property.owner?.email}</span>
                  </div>
                )}
                {(ownerInfo?.phone || property.owner?.phone) && (
                  <div className="flex items-center text-sm text-gray-600">
                    <FaPhone className="mr-2 text-gray-400" />
                    <span>{ownerInfo?.phone || property.owner?.phone}</span>
                  </div>
                )}
              </div>
            </div>
            {/* Rent Price Breakdown */}
            {(typeof property.price === 'number' || typeof property.maintenance === 'number' || typeof property.deposit === 'number') && (
              <div className="bg-white rounded-lg shadow-sm border p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaCreditCard className="mr-2 text-primary-600" />
                  Rent Price Breakdown
                </h3>
                {(() => {
                  const price = Number(property.price) || 0;
                  const maintenance = Number(property.maintenance) || 0;
                  const deposit = Number(property.deposit) || 0;
                  const monthlyDue = price + maintenance;
                  const totalMoveIn = deposit + monthlyDue;
                  const money = (n) => `₹${Number(n).toLocaleString()}`;
                  return (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Base Rent:</span>
                        <span className="font-medium">{money(price)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Maintenance:</span>
                        <span className="font-medium">{money(maintenance)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Security Deposit:</span>
                        <span className="font-medium">{money(deposit)}</span>
                      </div>
                      <div className="border-t pt-3 flex justify-between">
                        <span className="text-gray-600">Monthly Due:</span>
                        <span className="font-semibold">{money(monthlyDue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Move-in Cost:</span>
                        <span className="font-semibold">{money(totalMoveIn)}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Lease Terms */}
            {(property.leaseTerms && (property.leaseTerms.minimumDuration || property.leaseTerms.renewalTerms)) && (
              <div className="bg-white rounded-lg shadow-sm border p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaFileContract className="mr-2 text-primary-600" />
                  Lease Terms
                </h3>
                <div className="space-y-3">
                  {property.leaseTerms.minimumDuration && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Minimum Duration:</span>
                      <span className="font-medium">{property.leaseTerms.minimumDuration}</span>
                    </div>
                  )}
                  {property.leaseTerms.renewalTerms && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Renewal Terms:</span>
                      <span className="font-medium">{property.leaseTerms.renewalTerms}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Property FAQ */}
            {Array.isArray(property.faq) && property.faq.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaQuestionCircle className="mr-2 text-primary-600" />
                  Property FAQ
                </h3>
                <div className="divide-y divide-gray-200">
                  {property.faq.map((item, idx) => (
                    <div key={idx} className="py-3">
                      <button
                        type="button"
                        className="w-full flex items-center justify-between text-left"
                        onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
                      >
                        <span className="font-medium text-gray-900">{item.question}</span>
                        <span className="text-gray-400">{faqOpenIndex === idx ? '−' : '+'}</span>
                      </button>
                      {faqOpenIndex === idx && (
                        <p className="mt-2 text-sm text-gray-700 whitespace-pre-line">{item.answer}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {user && user.role === 'tenant' && (
              <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={toggleFavorite}
                      className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                        isFavorite 
                          ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {isFavorite ? <FaHeart className="mr-2" /> : <FaRegHeart className="mr-2" />}
                      {isFavorite ? 'Favorited' : 'Add to Favorites'}
                    </button>
                    <button
                      onClick={handleShareListing}
                      className="flex items-center px-4 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <FaShare className="mr-2" />
                      Share
                    </button>
                  </div>
                  
                  <button
                    onClick={() => setShowVisitModal(true)}
                    className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <FaCalendarAlt className="mr-2" />
                    Schedule a Visit
                  </button>
                  
                  <button
                    onClick={() => setShowVirtualVisitModal(true)}
                    className="w-full flex items-center justify-center px-4 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                  >
                    <FaVideo className="mr-2" />
                    Schedule a Virtual Visit
                  </button>

                  <button
                    onClick={() => setShowEnquiryModal(true)}
                    className="w-full flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <FaEnvelope className="mr-1" />
                    Enquiry
                  </button>
                  
                  <button
                    onClick={handleShowLocationOnMap}
                    className="w-full flex items-center justify-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    <FaMap className="mr-2" />
                    Location in Map
                  </button>
                </div>
              </div>
            )}

            {/* Property Summary */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Property Type:</span>
                  <span className="font-medium">{property.propertyType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Bedrooms:</span>
                  <span className="font-medium">{property.bedrooms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Bathrooms:</span>
                  <span className="font-medium">{property.bathrooms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Area:</span>
                  <span className="font-medium">{property.area} sq ft</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Furnishing:</span>
                  <span className="font-medium">{property.furnishingStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Bachelors Allowed:</span>
                  <span className="font-medium">{property.bachelorsAllowed ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rating:</span>
                  <span className="font-medium flex items-center">
                    <FaStar className="h-4 w-4 text-yellow-400 mr-1" />
                    {property.averageRating || 0} ({property.reviewCount || 0})
                  </span>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>

      {/* Visit Scheduling Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule a Visit</h3>
            <form onSubmit={handleScheduleVisit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Visit Date</label>
                <input
                  type="date"
                  value={visitData.date}
                  onChange={(e) => setVisitData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot</label>
                <select
                  value={visitData.timeSlot}
                  onChange={(e) => setVisitData(prev => ({ ...prev, timeSlot: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select time slot</option>
                  <option value="9:00 AM - 10:00 AM">9:00 AM - 10:00 AM</option>
                  <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                  <option value="2:00 PM - 3:00 PM">2:00 PM - 3:00 PM</option>
                  <option value="3:00 PM - 4:00 PM">3:00 PM - 4:00 PM</option>
                  <option value="4:00 PM - 5:00 PM">4:00 PM - 5:00 PM</option>
                  <option value="5:00 PM - 6:00 PM">5:00 PM - 6:00 PM</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  value={visitData.notes}
                  onChange={(e) => setVisitData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows="3"
                  placeholder="Any specific requirements or questions..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowVisitModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Schedule Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      {showEnquiryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Send Enquiry</h3>
            <form onSubmit={handleSendEnquiry}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  value={enquiryData.subject}
                  onChange={(e) => setEnquiryData(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., Interested in viewing the property"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  value={enquiryData.message}
                  onChange={(e) => setEnquiryData(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows="4"
                  placeholder="Your message to the owner..."
                  required
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowEnquiryModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Send Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {/* Virtual Visit Modal */}
      {showVirtualVisitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule a Virtual Visit</h3>
            <form onSubmit={handleScheduleVirtualVisit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
                <select
                  value={virtualVisitData.platform}
                  onChange={(e) => setVirtualVisitData(prev => ({ ...prev, platform: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="Microsoft Teams">Microsoft Teams</option>
                  <option value="WhatsApp Video">WhatsApp Video</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={virtualVisitData.date}
                  onChange={(e) => setVirtualVisitData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot</label>
                <select
                  value={virtualVisitData.timeSlot}
                  onChange={(e) => setVirtualVisitData(prev => ({ ...prev, timeSlot: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="">Select time slot</option>
                  <option value="9:00 AM - 10:00 AM">9:00 AM - 10:00 AM</option>
                  <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                  <option value="2:00 PM - 3:00 PM">2:00 PM - 3:00 PM</option>
                  <option value="3:00 PM - 4:00 PM">3:00 PM - 4:00 PM</option>
                  <option value="4:00 PM - 5:00 PM">4:00 PM - 5:00 PM</option>
                  <option value="5:00 PM - 6:00 PM">5:00 PM - 6:00 PM</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  value={virtualVisitData.notes}
                  onChange={(e) => setVirtualVisitData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows="3"
                  placeholder="Any specific requirements or questions..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowVirtualVisitModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                >
                  Schedule Virtual Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Modal (rent + deposit) */}
      {showTokenModal && property && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Booking</h3>
            <p className="text-sm text-gray-700 mb-4">Your booking includes first month rent plus the security deposit.</p>
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="flex justify-between text-sm text-gray-700">
                <span>Monthly Rent:</span>
                <span className="font-medium">₹{Number(property.price || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-700 mt-1">
                <span>Security Deposit:</span>
                <span className="font-medium">₹{Number(property.deposit || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-700 mt-2 border-t pt-2">
                <span>Total (due at booking):</span>
                <span className="font-semibold text-green-700">₹{(Number(property.price || 0) + Number(property.deposit || 0)).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowTokenModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={startBooking}
                disabled={bookingInProgress}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {bookingInProgress ? 'Processing...' : 'Book Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking History Modal */}
      {bookingHistory.length > 0 && (
        <div className="mt-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FaHistory className="mr-2" />
              Your Booking History
            </h3>
            <div className="space-y-3">
              {bookingHistory.map((booking) => (
                <div key={booking._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium capitalize">{booking.bookingType}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  {booking.visitDate && (
                    <p className="text-sm text-gray-600">
                      Visit Date: {new Date(booking.visitDate).toLocaleDateString()}
                    </p>
                  )}
                  {booking.visitTimeSlot && (
                    <p className="text-sm text-gray-600">Time: {booking.visitTimeSlot}</p>
                  )}
                  <p className="text-sm text-gray-600">
                    Booked: {new Date(booking.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <FaMapMarkerAlt className="mr-2 text-red-600" />
                Property Location
              </h3>
              <button
                onClick={() => setShowLocationModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
            
            {/* Property Address */}
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">{property.title}</h4>
              <div className="flex items-center text-gray-600">
                <FaMapMarkerAlt className="mr-2" />
                <span>{property.location.address}, {property.location.city}, {property.location.state}</span>
              </div>
            </div>

            {/* Map Container */}
            <div className="mb-4">
              <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center relative overflow-hidden">
                {/* Embedded Google Maps */}
                <iframe
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src={`https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=${encodeURIComponent(
                    `${property.location.address}, ${property.location.city}, ${property.location.state}`
                  )}`}
                  allowFullScreen
                  className="rounded-lg"
                  title="Property Location"
                ></iframe>
                
                {/* Fallback for when Google Maps API is not available */}
                <div className="absolute inset-0 bg-gray-100 flex flex-col items-center justify-center text-gray-600">
                  <FaMapMarkerAlt className="text-4xl mb-4 text-red-600" />
                  <h4 className="text-lg font-medium mb-2">Property Location</h4>
                  <p className="text-center px-4">
                    {property.location.address}<br />
                    {property.location.city}, {property.location.state}
                  </p>
                  <div className="mt-4 space-y-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${property.location.address}, ${property.location.city}, ${property.location.state}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <FaMap className="mr-2" />
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Location Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h5 className="font-medium text-blue-900 mb-2">Nearby Landmarks</h5>
                <div className="space-y-1 text-sm text-blue-800">
                  <p>• Metro Station: 0.5 km</p>
                  <p>• Shopping Mall: 1.2 km</p>
                  <p>• Hospital: 2.0 km</p>
                  <p>• School: 0.8 km</p>
                </div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h5 className="font-medium text-green-900 mb-2">Transportation</h5>
                <div className="space-y-1 text-sm text-green-800">
                  <p>• Bus Stop: 200m</p>
                  <p>• Auto Stand: 300m</p>
                  <p>• Taxi Service: Available</p>
                  <p>• Parking: Available</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                  `${property.location.address}, ${property.location.city}, ${property.location.state}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-center"
              >
                Get Directions
              </a>
              <button
                onClick={() => setShowLocationModal(false)}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Success Modal */}
      {showBookingSuccessModal && bookingSuccessData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* Success Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
              <p className="text-gray-600">Your property reservation has been successfully created</p>
            </div>

            {/* Booking Details */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Property:</span>
                  <span className="font-medium text-right">{bookingSuccessData.propertyTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Booking ID:</span>
                  <span className="font-medium">{bookingSuccessData.bookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className="font-medium capitalize text-green-600">{bookingSuccessData.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly Rent:</span>
                  <span className="font-medium">₹{Number(bookingSuccessData.propertyPrice || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Security Deposit:</span>
                  <span className="font-medium">₹{Number(bookingSuccessData.deposit || 0).toLocaleString()}</span>
                </div>
                {bookingSuccessData.reservedUntil && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Reserved Until:</span>
                    <span className="font-medium text-orange-600">
                      {new Date(bookingSuccessData.reservedUntil).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Owner Contact Info */}
            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FaUser className="mr-2 text-blue-600" />
                Owner Contact Information
              </h3>
              <div className="space-y-2">
                <div className="flex items-center">
                  <FaUser className="mr-3 text-gray-400 w-4" />
                  <span className="font-medium">{bookingSuccessData.ownerName}</span>
                </div>
                {bookingSuccessData.ownerEmail && (
                  <div className="flex items-center">
                    <FaEnvelope className="mr-3 text-gray-400 w-4" />
                    <span>{bookingSuccessData.ownerEmail}</span>
                  </div>
                )}
                {bookingSuccessData.ownerPhone && (
                  <div className="flex items-center">
                    <FaPhone className="mr-3 text-gray-400 w-4" />
                    <span>{bookingSuccessData.ownerPhone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Next Steps */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">What's Next?</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Contact the Owner</h4>
                    <p className="text-sm text-gray-600">Reach out to discuss move-in details, documentation, and any questions you may have.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Schedule a Visit</h4>
                    <p className="text-sm text-gray-600">Arrange a physical or virtual visit to finalize your decision and inspect the property.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Prepare Documentation</h4>
                    <p className="text-sm text-gray-600">Get your ID proof, income documents, and references ready for the rental agreement.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold text-sm">4</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Complete Payment</h4>
                    <p className="text-sm text-gray-600">Finalize the security deposit and first month's rent as per the agreement.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              <button
                onClick={() => {
                  setShowBookingSuccessModal(false);
                  setShowEnquiryModal(true);
                }}
                className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FaEnvelope className="mr-2" />
                Contact Owner
              </button>
              <button
                onClick={() => {
                  setShowBookingSuccessModal(false);
                  setShowVisitModal(true);
                }}
                className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FaCalendarAlt className="mr-2" />
                Schedule Visit
              </button>
            </div>

            {/* Important Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <FaBell className="text-yellow-600 mr-3 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-yellow-800 mb-1">Important Notice</h4>
                  <p className="text-sm text-yellow-700">
                    {bookingSuccessData.reservedUntil 
                      ? `Your reservation expires on ${new Date(bookingSuccessData.reservedUntil).toLocaleString()}. Please contact the owner soon to confirm your booking.`
                      : 'Please contact the owner within 24 hours to confirm your booking and discuss next steps.'
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to={`/booking-confirmation/${bookingSuccessData.bookingId}`}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
                onClick={() => setShowBookingSuccessModal(false)}
              >
                View Full Details
              </Link>
              <button
                onClick={() => setShowBookingSuccessModal(false)}
                className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetails;
