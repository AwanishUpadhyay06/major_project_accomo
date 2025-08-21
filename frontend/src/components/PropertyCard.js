import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaBed, FaBath, FaRulerCombined, FaStar, FaWifi, FaSnowflake, FaCouch, FaUsers, FaHeart } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const PropertyCard = ({ property }) => {

  const { user } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  const {
    _id,
    title,
    price,
    location,
    propertyType,
    bedrooms,
    bathrooms,
    area,
    images,
    features = [],
    bachelorsAllowed = false,
    furnishingStatus = 'None',
    averageRating = 0,
    reviewCount = 0
  } = property;

  // Check if property is already favorited (tenant only)
  useEffect(() => {
    const checkFavorite = async () => {
      try {
        if (!user || user.role !== 'tenant') return;
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch(`/api/favorites/check/${_id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setIsFavorited(!!data?.favorited);
        }
      } catch (err) {
        // silent fail
      }
    };
    if (_id) checkFavorite();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_id, user?.role]);

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please log in as a tenant to favorite properties');
      return;
    }
    if (user.role !== 'tenant') {
      toast('Favorites are only available for tenants');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Authentication required');
      return;
    }
    try {
      setFavLoading(true);
      const method = isFavorited ? 'DELETE' : 'POST';
      const res = await fetch(`/api/favorites/${_id}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Request failed');
      setIsFavorited((prev) => !prev);
      toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
    } catch (err) {
      toast.error('Could not update favorites');
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <div className="card-hover overflow-hidden">

      {/* Property Image */}
      <div className="relative h-48 bg-secondary-200">
        {images && images.length > 0 ? (
          <img
            src={images[0]}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-secondary-400">
            <FaBed className="h-12 w-12" />
          </div>
        )}
        
        {/* Favorite Toggle (Tenant Only) */}
        {user?.role === 'tenant' && (
          <button
            onClick={toggleFavorite}
            disabled={favLoading}
            aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            className={`absolute top-2 left-2 rounded-full p-2 shadow bg-white/90 hover:bg-white ${favLoading ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <FaHeart className={`h-4 w-4 ${isFavorited ? 'text-red-500' : 'text-gray-400'}`} />
          </button>
        )}

        {/* Rating Badge */}
        {averageRating > 0 && (
          <div className="absolute top-2 right-2 bg-white bg-opacity-90 rounded-full px-2 py-1 flex items-center space-x-1">
            <FaStar className="h-3 w-3 text-yellow-500" />
            <span className="text-xs font-medium text-secondary-900">
              {averageRating}
            </span>
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-secondary-900 line-clamp-1">
            {title}
          </h3>
          <span className="text-lg font-bold text-primary-600">
            ₹{price.toLocaleString()}/month
          </span>
        </div>

        {/* Location */}
        <div className="flex items-center text-secondary-600 mb-3">
          <FaMapMarkerAlt className="h-4 w-4 mr-1" />
          <span className="text-sm">
            {location.city}, {location.state}
          </span>
        </div>

        {/* Property Type */}
        <div className="mb-3">
          <span className="inline-block bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded">
            {propertyType}
          </span>
        </div>

        {/* Property Features */}
        <div className="flex items-center justify-between text-secondary-600 text-sm mb-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <FaBed className="h-4 w-4 mr-1" />
              <span>{bedrooms} beds</span>
            </div>
            <div className="flex items-center">
              <FaBath className="h-4 w-4 mr-1" />
              <span>{bathrooms} baths</span>
            </div>
            <div className="flex items-center">
              <FaRulerCombined className="h-4 w-4 mr-1" />
              <span>{area} sq ft</span>
            </div>
          </div>
        </div>

        {/* Key Facilities */}
        <div className="flex items-center space-x-2 mb-3">
          {features.includes('WiFi') && (
            <div className="flex items-center text-green-600 text-xs">
              <FaWifi className="h-3 w-3 mr-1" />
              <span>WiFi</span>
            </div>
          )}
          {features.includes('AC') && (
            <div className="flex items-center text-blue-600 text-xs">
              <FaSnowflake className="h-3 w-3 mr-1" />
              <span>AC</span>
            </div>
          )}
          {furnishingStatus !== 'None' && (
            <div className="flex items-center text-purple-600 text-xs">
              <FaCouch className="h-3 w-3 mr-1" />
              <span>{furnishingStatus} Furnished</span>
            </div>
          )}
        </div>

        {/* Bachelors Allowed Tag */}
        {bachelorsAllowed && (
          <div className="mb-3">
            <span className="inline-flex items-center bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
              <FaUsers className="h-3 w-3 mr-1" />
              Bachelors Allowed
            </span>
          </div>
        )}

        {/* Reviews */}
        {reviewCount > 0 && (
          <div className="text-sm text-secondary-500 mb-4">
            {reviewCount} review{reviewCount !== 1 ? 's' : ''}
          </div>
        )}



        {/* View Details Button */}
        <Link
          to={`/properties/${_id}`}
          className="btn-primary w-full text-center"
        >
          View Details
        </Link>
      </div>


    </div>
  );
};

export default PropertyCard; 