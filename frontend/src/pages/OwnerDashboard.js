import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye, FaStar, FaUsers, FaMapMarkerAlt, FaRupeeSign, FaBed, FaBath, FaRulerCombined, FaWifi, FaSnowflake, FaCouch, FaChartBar, FaToggleOn, FaToggleOff, FaCalendarAlt, FaComments, FaFileContract, FaCheckCircle, FaTimesCircle, FaClock, FaHeart, FaEnvelope, FaHome, FaCog } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import Settings from '../components/Settings';
import toast from 'react-hot-toast';
import { useSocket } from '../contexts/SocketContext';

const OwnerDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    deposit: '',
    maintenance: '',
    location: { address: '', city: '', state: '', zipCode: '' },
    propertyType: '',
    area: '',
    bedrooms: '',
    bathrooms: '',
    features: [],
    facilities: [],
    bachelorsAllowed: false,
    furnishingStatus: 'None',
    availabilityDate: '',
    isVisible: true,
    images: [],
    leaseTerms: { minimumDuration: '', renewalTerms: '' },
    faq: []
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { user } = useAuth();
  const { socket, notifications: liveNotifications = [] } = useSocket();

  // --- Edit Modal State and Handlers ---
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editErrors, setEditErrors] = useState({});

  // --- Enhanced Dashboard State ---
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [interestedUsers, setInterestedUsers] = useState([]);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [ownerEnquiries, setOwnerEnquiries] = useState([]);
  const [replyInputs, setReplyInputs] = useState({});
  const [propertyAnalytics, setPropertyAnalytics] = useState(null);
  const [enquiryUnread, setEnquiryUnread] = useState(0);
  const [visitUnread, setVisitUnread] = useState(0);
  const [ownerBookings, setOwnerBookings] = useState([]);
  const [bookingUnread, setBookingUnread] = useState(0);
  const [showTenantInfoModal, setShowTenantInfoModal] = useState(false);
  const [selectedTenantBookings, setSelectedTenantBookings] = useState([]);

  // Live socket updates for bookings
  useEffect(() => {
    try {
      if (!socket) return;
      const onBookingCreated = () => {
        console.log('[OwnerDashboard] booking:created event received');
        if (selectedProperty) {
          fetchPropertyAnalytics(selectedProperty._id);
        } else {
          fetchProperties();
        }
        fetchOwnerBookings();
      };
      const onNotification = (n) => {
        console.log('[OwnerDashboard] notification:new', n?.type);
        if (!n || !n.type) return;
        if (n.type === 'enquiry_created') setEnquiryUnread((c) => c + 1);
        if (n.type === 'visit_requested') setVisitUnread((c) => c + 1);
        if (n.type === 'booking_requested') {
          setBookingUnread((c) => c + 1);
          fetchOwnerBookings(); // Refresh bookings when notification received
        }
      };
      const onEnquiryCreated = () => {
        console.log('[OwnerDashboard] enquiry:created');
        setEnquiryUnread((c) => c + 1);
      };
      const onVisitCreated = () => {
        console.log('[OwnerDashboard] visit:created');
        setVisitUnread((c) => c + 1);
      };

      socket.on('booking:created', onBookingCreated);
      socket.on('notification:new', onNotification);
      socket.on('enquiry:created', onEnquiryCreated);
      socket.on('visit:created', onVisitCreated);

      return () => {
        socket.off('booking:created', onBookingCreated);
        socket.off('notification:new', onNotification);
        socket.off('enquiry:created', onEnquiryCreated);
        socket.off('visit:created', onVisitCreated);
      };
    } catch {}
  }, [socket, selectedProperty]);

  // Fetch unread counters from notifications API
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('/api/notifications?unread=true&limit=100', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        setEnquiryUnread(items.filter((n) => n.type === 'enquiry_created').length);
        setVisitUnread(items.filter((n) => n.type === 'visit_requested').length);
        setBookingUnread(items.filter((n) => n.type === 'booking_requested').length);
      } catch {}
    };

    fetchUnread();

    const onFocus = () => fetchUnread();
    const onVisibility = () => { if (document.visibilityState === 'visible') fetchUnread(); };
    const intervalId = setInterval(fetchUnread, 10000); // poll every 10s as a safety net
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(intervalId);
    };
  }, []);

  // Derive unread counters from live notifications in context as a fallback/real-time source
  useEffect(() => {
    try {
      if (!Array.isArray(liveNotifications)) return;
      setEnquiryUnread(liveNotifications.filter((n) => !n.read && n.type === 'enquiry_created').length);
      setVisitUnread(liveNotifications.filter((n) => !n.read && n.type === 'visit_requested').length);
      setBookingUnread(liveNotifications.filter((n) => !n.read && n.type === 'booking_requested').length);
    } catch {}
  }, [liveNotifications]);

  // Helper: currency formatting for hint display
  const formatCurrency = (v) => {
    const n = Number(v);
    if (isNaN(n)) return '';
    return n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  };

  const handleOpenEditModal = (property) => {
    setEditFormData(JSON.parse(JSON.stringify({
      ...property,
      price: property.price || '',
      deposit: property.deposit ?? '',
      maintenance: property.maintenance ?? '',
      area: property.area || '',
      bedrooms: property.bedrooms || '',
      bathrooms: property.bathrooms || '',
      bachelorsAllowed: !!property.bachelorsAllowed,
      images: property.images || [],
      features: property.features || [],
      facilities: property.facilities || [],
      location: property.location || { address: '', city: '', state: '', zipCode: '' },
      furnishingStatus: property.furnishingStatus || 'None',
      leaseTerms: property.leaseTerms || { minimumDuration: '', renewalTerms: '' },
      faq: Array.isArray(property.faq) ? property.faq : []
    })));
    setShowEditModal(true);
  };

  const handleEditInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setEditFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setEditFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleEditFeatureToggle = (feature) => {
    setEditFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleEditFacilityToggle = (facility) => {
    setEditFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }));
  };

  // FAQ handlers (Edit form)
  const addEditFaqRow = () => {
    setEditFormData(prev => ({ ...prev, faq: [...(prev.faq || []), { question: '', answer: '' }] }));
  };

  const removeEditFaqRow = (idx) => {
    setEditFormData(prev => ({ ...prev, faq: (prev.faq || []).filter((_, i) => i !== idx) }));
  };

  const updateEditFaqRow = (idx, key, value) => {
    setEditFormData(prev => ({
      ...prev,
      faq: (prev.faq || []).map((item, i) => i === idx ? { ...item, [key]: value } : item)
    }));
  };

  // Reorder FAQ (Edit form)
  const moveEditFaqRow = (idx, direction) => {
    setEditFormData(prev => {
      const arr = [...(prev.faq || [])];
      const newIdx = idx + (direction === 'up' ? -1 : 1);
      if (newIdx < 0 || newIdx >= arr.length) return prev;
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return { ...prev, faq: arr };
    });
  };

  const handleEditImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) {
      toast.error('Please select at least 1 image');
      return;
    }
    if ((editFormData.images.length + files.length) > 6) {
      toast.error('Maximum 6 images allowed. Please remove some images first.');
      e.target.value = '';
      return;
    }
    const validFiles = [];
    const maxSize = 5 * 1024 * 1024;
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not a valid image file`);
        e.target.value = '';
        return;
      }
      if (file.size > maxSize) {
        toast.error(`${file.name} is too large. Maximum size is 5MB per image.`);
        e.target.value = '';
        return;
      }
      validFiles.push(file);
    }
    const imagePromises = validFiles.map((file, index) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
      });
    });
    Promise.all(imagePromises)
      .then(images => {
        setEditFormData(prev => ({ ...prev, images: [...prev.images, ...images] }));
        toast.success(`${images.length} image(s) uploaded successfully`);
      })
      .catch(() => {
        toast.error('Error processing images. Please try again.');
        e.target.value = '';
      });
  };

  const handleRemoveEditImage = (idx) => {
    setEditFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found. Please log in again.');
        return;
      }
      // Validation (same as add)
      const validationErrors = [];
      const fieldErrors = {};
      if (!editFormData.title || editFormData.title.trim().length < 5) { validationErrors.push('Title must be at least 5 characters long'); fieldErrors.title = 'At least 5 characters'; }
      if (!editFormData.description || editFormData.description.trim().length < 20) { validationErrors.push('Description must be at least 20 characters long'); fieldErrors.description = 'At least 20 characters'; }
      if (!editFormData.price || isNaN(Number(editFormData.price))) { validationErrors.push('Price must be a valid number'); fieldErrors.price = 'Enter a valid number'; }
      if (!editFormData.location?.address?.trim()) { validationErrors.push('Address is required'); fieldErrors['location.address'] = 'Required'; }
      if (!editFormData.location?.city?.trim()) { validationErrors.push('City is required'); fieldErrors['location.city'] = 'Required'; }
      if (!editFormData.location?.state?.trim()) { validationErrors.push('State is required'); fieldErrors['location.state'] = 'Required'; }
      if (!['1BHK', '2BHK', '3BHK', 'Studio', 'Penthouse', 'Villa'].includes(editFormData.propertyType)) { validationErrors.push('Property type must be selected'); fieldErrors.propertyType = 'Select one'; }
      if (!editFormData.area || isNaN(Number(editFormData.area))) { validationErrors.push('Area must be a valid number'); fieldErrors.area = 'Enter a valid number'; }
      if (!editFormData.bedrooms || isNaN(Number(editFormData.bedrooms))) { validationErrors.push('Bedrooms must be a valid number'); fieldErrors.bedrooms = 'Enter a valid number'; }
      if (!editFormData.bathrooms || isNaN(Number(editFormData.bathrooms))) { validationErrors.push('Bathrooms must be a valid number'); fieldErrors.bathrooms = 'Enter a valid number'; }
      if (!['None', 'Half', 'Fully'].includes(editFormData.furnishingStatus)) { validationErrors.push('Furnishing status must be selected'); fieldErrors.furnishingStatus = 'Select one'; }
      if (!editFormData.images || !Array.isArray(editFormData.images)) { validationErrors.push('Images must be provided as an array'); fieldErrors.images = 'Provide 1-6 images'; }
      else if (editFormData.images.length < 1) { validationErrors.push('At least 1 image is required'); fieldErrors.images = 'At least 1 image'; }
      else if (editFormData.images.length > 6) { validationErrors.push('Maximum 6 images allowed'); fieldErrors.images = 'Maximum 6 images'; }
      // Pricing additions
      if (editFormData.maintenance !== '' && (isNaN(Number(editFormData.maintenance)) || Number(editFormData.maintenance) < 0)) {
        validationErrors.push('Maintenance must be a non-negative number');
        fieldErrors.maintenance = 'Enter a non-negative number';
      }
      if (editFormData.deposit !== '' && (isNaN(Number(editFormData.deposit)) || Number(editFormData.deposit) < 0)) {
        validationErrors.push('Security deposit must be a non-negative number');
        fieldErrors.deposit = 'Enter a non-negative number';
      }
      // Lease terms (optional but validate if present)
      if ((editFormData.leaseTerms?.minimumDuration || '').trim() && (editFormData.leaseTerms.minimumDuration.trim().length < 3)) {
        validationErrors.push('Minimum lease duration is too short');
        fieldErrors['leaseTerms.minimumDuration'] = 'Too short';
      }
      if ((editFormData.leaseTerms?.renewalTerms || '').trim() && (editFormData.leaseTerms.renewalTerms.trim().length < 3)) {
        validationErrors.push('Renewal terms are too short');
        fieldErrors['leaseTerms.renewalTerms'] = 'Too short';
      }
      // FAQ completeness: if either field is filled, require both
      if (Array.isArray(editFormData.faq)) {
        const anyIncomplete = editFormData.faq.some(f => (f.question?.trim() && !f.answer?.trim()) || (!f.question?.trim() && f.answer?.trim()));
        if (anyIncomplete) {
          validationErrors.push('Each FAQ item needs both a question and an answer');
          fieldErrors.faq = 'Fill both question and answer';
        }
      }
      // FAQ length cap
      if (Array.isArray(editFormData.faq) && editFormData.faq.length > 10) {
        validationErrors.push('You can add up to 10 FAQ items');
      }
      if (validationErrors.length > 0) {
        setEditErrors(fieldErrors);
        toast.error(`Please fix the highlighted fields`);
        return;
      }
      setEditErrors({});
      // Sanitize
      const sanitized = {
        ...editFormData,
        price: Number(editFormData.price),
        maintenance: editFormData.maintenance === '' ? 0 : Number(editFormData.maintenance),
        deposit: editFormData.deposit === '' ? undefined : Number(editFormData.deposit),
        area: Number(editFormData.area),
        bedrooms: Number(editFormData.bedrooms),
        bathrooms: Number(editFormData.bathrooms),
        bachelorsAllowed: Boolean(editFormData.bachelorsAllowed),
        leaseTerms: {
          minimumDuration: (editFormData.leaseTerms?.minimumDuration || '').trim(),
          renewalTerms: (editFormData.leaseTerms?.renewalTerms || '').trim()
        },
        faq: (Array.isArray(editFormData.faq) ? editFormData.faq : [])
          .map(f => ({
            question: (f.question || '').trim(),
            answer: (f.answer || '').trim()
          }))
          .filter(f => f.question && f.answer)
      };
      const response = await fetch(`/api/properties/${editFormData._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(sanitized)
      });
      if (response.ok) {
        const result = await response.json();
        toast.success('Property updated successfully!');
        setShowEditModal(false);
        setEditFormData(null);
        // Update property in UI
        setProperties(prev => prev.map(p => p._id === result.property._id ? result.property : p));
      } else {
        const error = await response.json();
        if (response.status === 400 && error.errors) {
          const validationMessages = error.errors.map(err => err.msg || err.message).join(', ');
          toast.error(`Validation Error: ${validationMessages}`);
        } else {
          toast.error(error.message || `Failed to update property (Status: ${response.status})`);
        }
      }
    } catch (error) {
      toast.error('Network error: Failed to update property');
    } finally {
      setEditSubmitting(false);
    }
  };

  // Fetch owner's properties
  const fetchProperties = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/properties/owner/my-properties', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProperties(data);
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

  // Handle form input changes
  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  // Handle feature/facility toggles
  const handleFeatureToggle = (feature) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleFacilityToggle = (facility) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }));
  };

  // FAQ handlers (Add form)
  const addFaqRow = () => {
    setFormData(prev => ({ ...prev, faq: [...prev.faq, { question: '', answer: '' }] }));
  };

  const removeFaqRow = (idx) => {
    setFormData(prev => ({ ...prev, faq: prev.faq.filter((_, i) => i !== idx) }));
  };

  const updateFaqRow = (idx, key, value) => {
    setFormData(prev => ({
      ...prev,
      faq: prev.faq.map((item, i) => i === idx ? { ...item, [key]: value } : item)
    }));
  };

  // Reorder FAQ (Add form)
  const moveFaqRow = (idx, direction) => {
    setFormData(prev => {
      const arr = [...prev.faq];
      const newIdx = idx + (direction === 'up' ? -1 : 1);
      if (newIdx < 0 || newIdx >= arr.length) return prev;
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return { ...prev, faq: arr };
    });
  };

  // Handle image upload with validation
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file count
    if (files.length === 0) {
      toast.error('Please select at least 1 image');
      return;
    }
    
    if (files.length > 6) {
      toast.error('Maximum 6 images allowed. Please select fewer images.');
      e.target.value = ''; // Clear the input
      return;
    }
    
    // Validate file types and sizes
    const validFiles = [];
    const maxSize = 5 * 1024 * 1024; // 5MB per image
    
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not a valid image file`);
        e.target.value = '';
        return;
      }
      
      if (file.size > maxSize) {
        toast.error(`${file.name} is too large. Maximum size is 5MB per image.`);
        e.target.value = '';
        return;
      }
      
      validFiles.push(file);
    }
    
    console.log(`Processing ${validFiles.length} valid images...`);
    
    // Process images with error handling
    const imagePromises = validFiles.map((file, index) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          console.log(`Image ${index + 1} processed successfully`);
          resolve(e.target.result);
        };
        reader.onerror = (error) => {
          console.error(`Error processing image ${index + 1}:`, error);
          reject(error);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(imagePromises)
      .then(images => {
        console.log(`Successfully processed ${images.length} images`);
        setFormData(prev => ({ ...prev, images }));
        toast.success(`${images.length} image(s) uploaded successfully`);
      })
      .catch(error => {
        console.error('Error processing images:', error);
        toast.error('Error processing images. Please try again.');
        e.target.value = ''; // Clear the input on error
      });
  };

  // Submit property form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Clear previous inline errors
    setErrors({});

    try {
      const token = localStorage.getItem('token');
      
      // Debug logging
      console.log('=== PROPERTY CREATION DEBUG ===');
      console.log('Token exists:', !!token);
      console.log('Token length:', token ? token.length : 0);
      console.log('User from context:', user);
      console.log('Form data:', formData);
      
      if (!token) {
        toast.error('Authentication token not found. Please log in again.');
        return;
      }
      
      // Validate form data before sending
      const fieldErrors = {};
      const validationErrors = [];
      
      if (!formData.title || formData.title.trim().length < 5) {
        validationErrors.push('Title must be at least 5 characters long');
        fieldErrors.title = 'At least 5 characters';
      }
      if (!formData.description || formData.description.trim().length < 20) {
        validationErrors.push('Description must be at least 20 characters long');
        fieldErrors.description = 'At least 20 characters';
      }
      if (!formData.price || isNaN(Number(formData.price))) {
        validationErrors.push('Price must be a valid number');
        fieldErrors.price = 'Enter a valid number';
      }
      if (!formData.location?.address?.trim()) {
        validationErrors.push('Address is required');
        fieldErrors['location.address'] = 'Required';
      }
      if (!formData.location?.city?.trim()) {
        validationErrors.push('City is required');
        fieldErrors['location.city'] = 'Required';
      }
      if (!formData.location?.state?.trim()) {
        validationErrors.push('State is required');
        fieldErrors['location.state'] = 'Required';
      }
      if (!['1BHK', '2BHK', '3BHK', 'Studio', 'Penthouse', 'Villa'].includes(formData.propertyType)) {
        validationErrors.push('Property type must be selected');
        fieldErrors.propertyType = 'Select one';
      }
      if (!formData.area || isNaN(Number(formData.area))) {
        validationErrors.push('Area must be a valid number');
        fieldErrors.area = 'Enter a valid number';
      }
      if (!formData.bedrooms || isNaN(Number(formData.bedrooms))) {
        validationErrors.push('Bedrooms must be a valid number');
        fieldErrors.bedrooms = 'Enter a valid number';
      }
      if (!formData.bathrooms || isNaN(Number(formData.bathrooms))) {
        validationErrors.push('Bathrooms must be a valid number');
        fieldErrors.bathrooms = 'Enter a valid number';
      }
      if (!['None', 'Half', 'Fully'].includes(formData.furnishingStatus)) {
        validationErrors.push('Furnishing status must be selected');
        fieldErrors.furnishingStatus = 'Select one';
      }
      // Pricing additions
      if (formData.maintenance !== '' && (isNaN(Number(formData.maintenance)) || Number(formData.maintenance) < 0)) {
        validationErrors.push('Maintenance must be a non-negative number');
        fieldErrors.maintenance = 'Enter a non-negative number';
      }
      if (formData.deposit !== '' && (isNaN(Number(formData.deposit)) || Number(formData.deposit) < 0)) {
        validationErrors.push('Security deposit must be a non-negative number');
        fieldErrors.deposit = 'Enter a non-negative number';
      }
      // Lease terms (optional but validate if present)
      if ((formData.leaseTerms?.minimumDuration || '').trim() && (formData.leaseTerms.minimumDuration.trim().length < 3)) {
        validationErrors.push('Minimum lease duration is too short');
        fieldErrors['leaseTerms.minimumDuration'] = 'Too short';
      }
      if ((formData.leaseTerms?.renewalTerms || '').trim() && (formData.leaseTerms.renewalTerms.trim().length < 3)) {
        validationErrors.push('Renewal terms are too short');
        fieldErrors['leaseTerms.renewalTerms'] = 'Too short';
      }
      // FAQ length cap
      if (Array.isArray(formData.faq) && formData.faq.length > 10) {
        validationErrors.push('You can add up to 10 FAQ items');
        fieldErrors.faq = 'Max 10 items';
      }
      // FAQ completeness check
      if (Array.isArray(formData.faq)) {
        const incomplete = formData.faq.some(f => (f.question?.trim() && !f.answer?.trim()) || (!f.question?.trim() && f.answer?.trim()));
        if (incomplete) {
          validationErrors.push('Each FAQ item needs both a question and an answer');
          fieldErrors.faq = 'Fill both question and answer';
        }
      }
      
      // Image validation
      if (!formData.images || !Array.isArray(formData.images)) {
        validationErrors.push('Images must be provided as an array');
        fieldErrors.images = 'Provide 1-6 images';
      } else if (formData.images.length < 1) {
        validationErrors.push('At least 1 image is required');
        fieldErrors.images = 'At least 1 image';
      } else if (formData.images.length > 6) {
        validationErrors.push('Maximum 6 images allowed');
        fieldErrors.images = 'Maximum 6 images';
      }
      
      if (validationErrors.length > 0) {
        console.log('Frontend validation errors:', validationErrors);
        toast.error(`Please fix the following errors: ${validationErrors.join(', ')}`);
        // Expose field-level errors to the UI
        setErrors(fieldErrors);
        return;
      }
      
      console.log('✅ Frontend validation passed');
      
      // Ensure numeric fields are sent as numbers
      const sanitizedFormData = {
        ...formData,
        price: Number(formData.price),
        maintenance: formData.maintenance === '' ? 0 : Number(formData.maintenance),
        deposit: formData.deposit === '' ? undefined : Number(formData.deposit),
        area: Number(formData.area),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        bachelorsAllowed: Boolean(formData.bachelorsAllowed),
        leaseTerms: {
          minimumDuration: (formData.leaseTerms?.minimumDuration || '').trim(),
          renewalTerms: (formData.leaseTerms?.renewalTerms || '').trim()
        },
        faq: (Array.isArray(formData.faq) ? formData.faq : [])
          .map(f => ({
            question: (f.question || '').trim(),
            answer: (f.answer || '').trim()
          }))
          .filter(f => f.question && f.answer)
      };
      
      console.log('Sanitized form data:', sanitizedFormData);

      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(sanitizedFormData)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (response.ok) {
        const result = await response.json();
        console.log('Success response:', result);
        toast.success('Property added successfully!');
        setShowAddForm(false);
        resetForm();
        fetchProperties(); // Refresh the properties list
      } else {
        const error = await response.json();
        console.log('Error response:', error);
        console.log('Error status:', response.status);
        
        // Show detailed error message
        if (error.debug) {
          console.log('Debug info:', error.debug);
        }
        
        // Handle validation errors specifically
        if (response.status === 400 && error.errors) {
          console.log('Validation errors:', error.errors);
          const validationMessages = error.errors.map(err => err.msg).join(', ');
          toast.error(`Validation Error: ${validationMessages}`);
        } else {
          toast.error(error.message || `Failed to add property (Status: ${response.status})`);
        }
      }
    } catch (error) {
      console.error('Error adding property:', error);
      toast.error('Network error: Failed to add property');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      price: '',
      deposit: '',
      maintenance: '',
      location: { address: '', city: '', state: '', zipCode: '' },
      propertyType: '',
      area: '',
      bedrooms: '',
      bathrooms: '',
      features: [],
      facilities: [],
      bachelorsAllowed: false,
      furnishingStatus: 'None',
      availabilityDate: '',
      isVisible: true,
      images: [],
      leaseTerms: { minimumDuration: '', renewalTerms: '' },
      faq: []
    });
  };

  // Delete property
  const handleDeleteProperty = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/properties/${propertyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast.success('Property deleted successfully');
        setProperties(prev => prev.filter(p => p._id !== propertyId));
      } else {
        toast.error('Failed to delete property');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      toast.error('Failed to delete property');
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchProperties();
    fetchDashboardSummary();
    fetchOwnerBookings();
  }, []);

  // Fetch dashboard summary
  const fetchDashboardSummary = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/owner/dashboard-summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDashboardSummary(data);
      }
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
    }
  };

  // Fetch owner enquiries
  const fetchOwnerEnquiries = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/enquiries/owner', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOwnerEnquiries(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.warn('Failed to fetch owner enquiries', e);
    }
  };

  // Fetch owner bookings
  const fetchOwnerBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('[OwnerDashboard] Fetching owner bookings...');
      console.log('[OwnerDashboard] Token exists:', !!token);
      
      const res = await fetch('/api/bookings/owner', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('[OwnerDashboard] Bookings API response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('[OwnerDashboard] Raw API response:', data);
        console.log('[OwnerDashboard] Is array?', Array.isArray(data));
        console.log('[OwnerDashboard] Data length:', data?.length);
        setOwnerBookings(Array.isArray(data) ? data : []);
      } else {
        const errorText = await res.text();
        console.error('[OwnerDashboard] API Error:', res.status, errorText);
      }
    } catch (e) {
      console.error('[OwnerDashboard] Network error:', e);
    }
  };

  // Show tenant info modal with all their bookings
  const showTenantInfo = (tenant) => {
    const tenantBookings = ownerBookings.filter(booking => 
      booking.user && booking.user._id === tenant._id
    );
    setSelectedTenantBookings(tenantBookings);
    setShowTenantInfoModal(true);
  };

  // Reply to an enquiry
  const replyToEnquiry = async (enquiryId) => {
    const message = (replyInputs[enquiryId] || '').trim();
    if (!message) return;
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Not authenticated. Please log in again.');
        return;
      }
      const res = await fetch(`/api/enquiries/${enquiryId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message })
      });
      if (!res.ok) {
        let errMsg = `Failed to send reply (status ${res.status})`;
        try {
          const data = await res.json();
          if (data?.message) errMsg = data.message;
          if (data?.errors) {
            const details = data.errors.map(e => e.msg || e.message).join(', ');
            errMsg = `${errMsg}: ${details}`;
          }
        } catch (_) { /* ignore parse errors */ }
        throw new Error(errMsg);
      }
      toast.success('Reply sent');
      setReplyInputs(prev => ({ ...prev, [enquiryId]: '' }));
      fetchOwnerEnquiries();
    } catch (e) {
      console.warn('Reply error:', e);
      toast.error(e.message || 'Failed to send reply');
    }
  };





  // Fetch property analytics
  const fetchPropertyAnalytics = async (propertyId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/owner/analytics/${propertyId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPropertyAnalytics(data.property);
        setInterestedUsers([
          ...data.interestedUsers.favorites,
          ...data.interestedUsers.enquiries,
          ...data.interestedUsers.bookings
        ]);
      }
    } catch (error) {
      console.error('Error fetching property analytics:', error);
    }
  };

  // Toggle property visibility
  const togglePropertyVisibility = async (propertyId, currentVisibility) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/owner/property/${propertyId}/visibility`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isVisible: !currentVisibility })
      });
      
      if (response.ok) {
        toast.success(`Property ${!currentVisibility ? 'enabled' : 'disabled'} successfully`);
        fetchProperties(); // Refresh properties list
      } else {
        toast.error('Failed to update property visibility');
      }
    } catch (error) {
      console.error('Error toggling property visibility:', error);
      toast.error('Failed to update property visibility');
    }
  };

  // Respond to booking request
  const respondToBooking = async (bookingId, status) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        toast.success(`Booking ${status} successfully`);
        if (selectedProperty) {
          fetchPropertyAnalytics(selectedProperty._id);
        }
      } else {
        toast.error('Failed to respond to booking');
      }
    } catch (error) {
      console.error('Error responding to booking:', error);
      toast.error('Failed to respond to booking');
    }
  };





  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header with Gradient */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
                Property Management
              </h1>
              <p className="text-lg text-slate-600 font-medium">Manage your property listings and view tenant reviews</p>
            </div>

            <div className="flex items-center">
              {/* Bookings button (leftmost) */}
              <button
                onClick={() => setActiveTab('bookings')}
                className="relative mr-3 inline-flex items-center px-4 py-3 rounded-xl bg-white/60 border border-white/30 hover:bg-white shadow text-indigo-700 font-medium"
                aria-label="Bookings"
              >
                <FaFileContract className="mr-2" />
                Bookings
                {bookingUnread > 0 && (
                  <span className="absolute -top-2 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-[6px] text-[11px] font-bold leading-none text-white bg-red-600 rounded-full shadow">
                    {bookingUnread}
                  </span>
                )}
              </button>
              {/* Visit Requests button (left to Enquiries) */}
              <Link
                to="/owner-visit-requests"
                className="relative mr-3 inline-flex items-center px-4 py-3 rounded-xl bg-white/60 border border-white/30 hover:bg-white shadow text-indigo-700 font-medium"
                aria-label="Visit Requests"
              >
                <FaCalendarAlt className="mr-2" />
                Visit Requests
                {visitUnread > 0 && (
                  <span className="absolute -top-2 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-[6px] text-[11px] font-bold leading-none text-white bg-red-600 rounded-full shadow">
                    {visitUnread}
                  </span>
                )}
              </Link>
              {/* Enquiries button (left of notifications) */}
              <Link
                to="/owner-enquiries"
                className="relative mr-3 inline-flex items-center px-4 py-3 rounded-xl bg-white/60 border border-white/30 hover:bg-white shadow text-indigo-700 font-medium"
                aria-label="Enquiries"
              >
                <FaEnvelope className="mr-2" />
                Enquiries
                {enquiryUnread > 0 && (
                  <span className="absolute -top-2 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-[6px] text-[11px] font-bold leading-none text-white bg-red-600 rounded-full shadow">
                    {enquiryUnread}
                  </span>
                )}
              </Link>
              <button
                onClick={() => setShowAddForm(true)}
                className="group flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
              >
                <FaPlus className="mr-2 group-hover:rotate-90 transition-transform duration-300" />
                Add Property
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Modern Stats Cards with Gradients */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Total Properties</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {properties.length}
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg group-hover:shadow-blue-200 transition-all duration-300">
                <FaBed className="h-7 w-7 text-white" />
              </div>
            </div>
            <div className="mt-4 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"></div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Average Rating</p>
                <div className="flex items-center space-x-2">
                  <p className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    {properties.length > 0 
                      ? (properties.reduce((sum, p) => sum + (p.averageRating || 0), 0) / properties.length).toFixed(1)
                      : '0.0'
                    }
                  </p>
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <FaStar key={i} className="h-4 w-4 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg group-hover:shadow-emerald-200 transition-all duration-300">
                <FaStar className="h-7 w-7 text-white" />
              </div>
            </div>
            <div className="mt-4 h-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"></div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Total Reviews</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {properties.reduce((sum, p) => sum + (p.reviewCount || 0), 0)}
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-lg group-hover:shadow-purple-200 transition-all duration-300">
                <FaUsers className="h-7 w-7 text-white" />
              </div>
            </div>
            <div className="mt-4 h-1 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full"></div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Total Value</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  ₹{properties.reduce((sum, p) => sum + (p.price || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl shadow-lg group-hover:shadow-amber-200 transition-all duration-300">
                <FaRupeeSign className="h-7 w-7 text-white" />
              </div>
            </div>
            <div className="mt-4 h-1 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full"></div>
          </div>
        </div>

        {/* Conditional Content Based on Active Tab */}
        {activeTab === 'bookings' ? (
          /* Bookings Section */
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
            <div className="px-8 py-6 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-white/20">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">Recent Bookings</h2>
                <div className="text-sm text-slate-600 font-medium">
                  {ownerBookings.length} {ownerBookings.length === 1 ? 'Booking' : 'Bookings'}
                </div>
              </div>
            </div>
            
            {ownerBookings.length > 0 ? (
              <div className="space-y-4 p-6">
                <div className="text-sm text-gray-500 mb-2">Debug: {ownerBookings.length} bookings found</div>
                {ownerBookings.map((booking) => (
                  <div key={booking._id} className="bg-white/50 rounded-xl p-4 border border-white/30 hover:shadow-lg transition-all duration-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{booking.property?.title || 'Property'}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p><strong>Tenant:</strong> {booking.user?.name || 'Unknown'}</p>
                          <p><strong>Email:</strong> {booking.user?.email || 'N/A'}</p>
                          <p><strong>Phone:</strong> {booking.user?.phone || 'N/A'}</p>
                          <p><strong>Total Amount:</strong> ₹{booking.totalAmount?.toLocaleString() || 0}</p>
                          <p><strong>Booking Date:</strong> {new Date(booking.createdAt).toLocaleDateString()}</p>
                          {booking.moveInDate && (
                            <p><strong>Move-in:</strong> {new Date(booking.moveInDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col space-y-2">
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => respondToBooking(booking._id, 'confirmed')}
                              className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs hover:bg-green-600 transition-colors"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => respondToBooking(booking._id, 'cancelled')}
                              className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs hover:bg-red-600 transition-colors"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {booking.user && (
                          <button
                            onClick={() => showTenantInfo(booking.user)}
                            className="px-3 py-1 bg-indigo-500 text-white rounded-lg text-xs hover:bg-indigo-600 transition-colors"
                          >
                            View Tenant
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <FaFileContract className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600">Tenant bookings will appear here when they book your properties</p>
              </div>
            )}
          </div>
        ) : (
          /* Properties List */
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="px-8 py-6 bg-gradient-to-r from-slate-50 to-blue-50 border-b border-white/20">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">Your Properties</h2>
              <div className="text-sm text-slate-600 font-medium">
                {properties.length} {properties.length === 1 ? 'Property' : 'Properties'}
              </div>
            </div>
          </div>

          {properties.length > 0 ? (
            <div className="space-y-6 p-6">
              {properties.map((property) => (
                <div key={property._id} className="group bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/30 p-6 transform hover:scale-[1.02] transition-all duration-300">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1">
                      <div className="flex items-start space-x-6">
                        {/* Modern Property Image */}
                        <div className="flex-shrink-0">
                          <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-300">
                            {property.images && property.images.length > 0 ? (
                              <img
                                src={property.images[0]}
                                alt={property.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <FaBed className="h-10 w-10" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Enhanced Property Details */}
                        <div className="flex-1 min-w-0 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors duration-300">
                                {property.title}
                              </h3>
                              <div className="flex items-center text-slate-600">
                                <FaMapMarkerAlt className="mr-2 text-red-400" />
                                <span className="font-medium">{property.location.city}, {property.location.state}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                                ₹{property.price.toLocaleString()}
                              </div>
                              <div className="text-sm text-slate-500 font-medium">per month</div>
                            </div>
                          </div>

                          {/* Property Specs with Modern Design */}
                          <div className="flex items-center space-x-6">
                            <div className="flex items-center space-x-2 px-3 py-1 bg-blue-50 rounded-full">
                              <FaBed className="text-blue-600" />
                              <span className="text-sm font-semibold text-blue-700">{property.bedrooms} beds</span>
                            </div>
                            <div className="flex items-center space-x-2 px-3 py-1 bg-purple-50 rounded-full">
                              <FaBath className="text-purple-600" />
                              <span className="text-sm font-semibold text-purple-700">{property.bathrooms} baths</span>
                            </div>
                            <div className="flex items-center space-x-2 px-3 py-1 bg-orange-50 rounded-full">
                              <FaRulerCombined className="text-orange-600" />
                              <span className="text-sm font-semibold text-orange-700">{property.area} sq ft</span>
                            </div>
                          </div>

                          {/* Modern Features Tags */}
                          <div className="flex items-center flex-wrap gap-2">
                            {property.features.includes('WiFi') && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border border-green-200">
                                <FaWifi className="mr-1" />
                                WiFi
                              </span>
                            )}
                            {property.features.includes('AC') && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 border border-blue-200">
                                <FaSnowflake className="mr-1" />
                                AC
                              </span>
                            )}
                            {property.furnishingStatus !== 'None' && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border border-purple-200">
                                <FaCouch className="mr-1" />
                                {property.furnishingStatus} Furnished
                              </span>
                            )}
                            {property.bachelorsAllowed && (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-teal-100 to-green-100 text-teal-700 border border-teal-200">
                                <FaUsers className="mr-1" />
                                Bachelors Allowed
                              </span>
                            )}
                          </div>

                          {/* Enhanced Rating Display */}
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <FaStar key={i} className={`h-4 w-4 ${
                                  i < Math.floor(property.averageRating || 0) ? 'text-yellow-400' : 'text-gray-300'
                                }`} />
                              ))}
                              <span className="ml-2 text-sm font-semibold text-slate-700">
                                {property.averageRating || 0}
                              </span>
                            </div>
                            <span className="text-sm text-slate-500">({property.reviewCount || 0} reviews)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Action Buttons */}
                    <div className="mt-6 lg:mt-0 lg:ml-8">
                      {/* Property Status and Visibility */}
                      <div className="flex items-center justify-end space-x-3 mb-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-slate-600">Visible:</span>
                          <button
                            onClick={() => togglePropertyVisibility(property._id, property.isVisible)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 ${
                              property.isVisible ? 'bg-green-500' : 'bg-gray-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                                property.isVisible ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          property.availability === 'Available' ? 'bg-green-100 text-green-700' :
                          property.availability === 'Rented' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {property.availability}
                        </div>
                      </div>
                      
                      {/* Analytics Summary */}
                      <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl p-3 mb-4">
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <div className="text-lg font-bold text-slate-800">{property.analytics?.views || 0}</div>
                            <div className="text-xs text-slate-600">Views</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-slate-800">{property.analytics?.enquiries || 0}</div>
                            <div className="text-xs text-slate-600">Enquiries</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-slate-800">{property.analytics?.bookings || 0}</div>
                            <div className="text-xs text-slate-600">Bookings</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/properties/${property._id}`}
                          className="group flex items-center px-3 py-2 bg-gradient-to-r from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 text-slate-700 rounded-lg font-medium text-sm transform hover:scale-105 transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                          <FaEye className="mr-1 group-hover:scale-110 transition-transform duration-300" />
                          View
                        </Link>
                        
                        <button
                          onClick={() => handleOpenEditModal(property)}
                          className="group flex items-center px-3 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-lg font-medium text-sm transform hover:scale-105 transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                          <FaEdit className="mr-1 group-hover:scale-110 transition-transform duration-300" />
                          Edit
                        </button>
                        
                        <button
                          onClick={() => handleDeleteProperty(property._id)}
                          className="group flex items-center px-3 py-2 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white rounded-lg font-medium text-sm transform hover:scale-105 transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                          <FaTrash className="mr-1 group-hover:scale-110 transition-transform duration-300" />
                          Delete
                        </button>
                      </div>
                      
                      {/* Token Amount Display */}
                      {property.tokenAmountReceived > 0 && (
                        <div className="mt-3 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg p-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-700">Token Received:</span>
                            <span className="text-sm font-bold text-green-800">
                              ₹{property.tokenAmountReceived.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center">
              <div className="mb-8">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FaBed className="h-12 w-12 text-indigo-600" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">
                    No properties yet
                  </h3>
                  <p className="text-lg text-slate-600 max-w-md mx-auto leading-relaxed">
                    Start building your property portfolio by adding your first listing to attract quality tenants.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddForm(true)}
                className="group inline-flex items-center px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl font-bold text-lg transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl"
              >
                <FaPlus className="mr-3 group-hover:rotate-90 transition-transform duration-300" />
                Add Your First Property
              </button>
            </div>
          )}
        </div>
        )}
      </div>

      {/* Add Property Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Add New Property</h3>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="Beautiful 2BHK Apartment"
                  />
                  {errors.title && (
                    <p className="text-xs text-red-600 mt-1">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (per month)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="1500"
                  />
                  {formData.price !== '' && !isNaN(Number(formData.price)) && (
                    <p className="text-xs text-gray-500 mt-1">≈ ₹{formatCurrency(formData.price)} / month</p>
                  )}
                  {errors.price && (
                    <p className="text-xs text-red-600 mt-1">{errors.price}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Security Deposit (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.deposit}
                    onChange={(e) => handleInputChange('deposit', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="3000"
                  />
                  <p className="text-xs text-gray-500 mt-1">Typically 2-3x monthly rent</p>
                  {formData.deposit !== '' && !isNaN(Number(formData.deposit)) && (
                    <p className="text-xs text-gray-500 mt-1">≈ ₹{formatCurrency(formData.deposit)}</p>
                  )}
                  {errors.deposit && (
                    <p className="text-xs text-red-600 mt-1">{errors.deposit}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Maintenance (₹)</label>
                  <input
                    type="number"
                    value={formData.maintenance}
                    onChange={(e) => handleInputChange('maintenance', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Optional monthly maintenance charges</p>
                  {formData.maintenance !== '' && !isNaN(Number(formData.maintenance)) && (
                    <p className="text-xs text-gray-500 mt-1">≈ ₹{formatCurrency(formData.maintenance)} / month</p>
                  )}
                  {errors.maintenance && (
                    <p className="text-xs text-red-600 mt-1">{errors.maintenance}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Available From</label>
                  <input
                    type="date"
                    required
                    value={formData.availabilityDate}
                    onChange={(e) => handleInputChange('availabilityDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                  <select
                    required
                    value={formData.propertyType}
                    onChange={(e) => handleInputChange('propertyType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Select Type</option>
                    <option value="1BHK">1BHK</option>
                    <option value="2BHK">2BHK</option>
                    <option value="3BHK">3BHK</option>
                    <option value="Studio">Studio</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Villa">Villa</option>
                  </select>
                  {errors.propertyType && (
                    <p className="text-xs text-red-600 mt-1">{errors.propertyType}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Area (sq ft)</label>
                  <input
                    type="number"
                    required
                    value={formData.area}
                    onChange={(e) => handleInputChange('area', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="1000"
                  />
                  {errors.area && (
                    <p className="text-xs text-red-600 mt-1">{errors.area}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                  <input
                    type="number"
                    required
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="2"
                  />
                  {errors.bedrooms && (
                    <p className="text-xs text-red-600 mt-1">{errors.bedrooms}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bathrooms</label>
                  <input
                    type="number"
                    required
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="2"
                  />
                  {errors.bathrooms && (
                    <p className="text-xs text-red-600 mt-1">{errors.bathrooms}</p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <input
                    type="text"
                    required
                    value={formData.location.address}
                    onChange={(e) => handleInputChange('location.address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="123 Main Street"
                  />
                  {errors['location.address'] && (
                    <p className="text-xs text-red-600 mt-1">{errors['location.address']}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <input
                    type="text"
                    required
                    value={formData.location.city}
                    onChange={(e) => handleInputChange('location.city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="New York"
                  />
                  {errors['location.city'] && (
                    <p className="text-xs text-red-600 mt-1">{errors['location.city']}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                  <input
                    type="text"
                    required
                    value={formData.location.state}
                    onChange={(e) => handleInputChange('location.state', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="NY"
                  />
                  {errors['location.state'] && (
                    <p className="text-xs text-red-600 mt-1">{errors['location.state']}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code</label>
                  <input
                    type="text"
                    value={formData.location.zipCode}
                    onChange={(e) => handleInputChange('location.zipCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="10001"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Describe your property in detail..."
                />
                {errors.description && (
                  <p className="text-xs text-red-600 mt-1">{errors.description}</p>
                )}
              </div>

              {/* Features and Facilities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Features</label>
                  <div className="space-y-2">
                    {['WiFi', 'AC', 'Heating', 'Balcony', 'Garden', 'Terrace', 'Furnished', 'Unfurnished'].map((feature) => (
                      <label key={feature} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.features.includes(feature)}
                          onChange={() => handleFeatureToggle(feature)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{feature}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Facilities</label>
                  <div className="space-y-2">
                    {['Gym', 'Parking', 'Security', 'Swimming Pool', 'Playground', 'Garden', 'Lift', 'Power Backup'].map((facility) => (
                      <label key={facility} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.facilities.includes(facility)}
                          onChange={() => handleFacilityToggle(facility)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{facility}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Additional Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Furnishing Status</label>
                  <select
                    value={formData.furnishingStatus}
                    onChange={(e) => handleInputChange('furnishingStatus', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="None">Unfurnished</option>
                    <option value="Half">Half Furnished</option>
                    <option value="Fully">Fully Furnished</option>
                  </select>
                  {errors.furnishingStatus && (
                    <p className="text-xs text-red-600 mt-1">{errors.furnishingStatus}</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="bachelorsAllowed"
                      checked={formData.bachelorsAllowed}
                      onChange={(e) => handleInputChange('bachelorsAllowed', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label htmlFor="bachelorsAllowed" className="ml-2 block text-sm text-gray-900">
                      Bachelors Allowed
                    </label>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isVisible"
                      checked={formData.isVisible}
                      onChange={(e) => handleInputChange('isVisible', e.target.checked)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isVisible" className="ml-2 block text-sm text-gray-900">
                      Make listing visible to users
                    </label>
                    <p className="ml-2 text-xs text-gray-500">(Uncheck to hide from search results)</p>
                  </div>
                </div>
              </div>

              {/* Lease Terms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Lease Duration</label>
                  <input
                    type="text"
                    value={formData.leaseTerms.minimumDuration}
                    onChange={(e) => setFormData(prev => ({ ...prev, leaseTerms: { ...prev.leaseTerms, minimumDuration: e.target.value } }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 11 months"
                  />
                  {errors['leaseTerms.minimumDuration'] && (
                    <p className="text-xs text-red-600 mt-1">{errors['leaseTerms.minimumDuration']}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Renewal Terms</label>
                  <input
                    type="text"
                    value={formData.leaseTerms.renewalTerms}
                    onChange={(e) => setFormData(prev => ({ ...prev, leaseTerms: { ...prev.leaseTerms, renewalTerms: e.target.value } }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 5% annual increase"
                  />
                  {errors['leaseTerms.renewalTerms'] && (
                    <p className="text-xs text-red-600 mt-1">{errors['leaseTerms.renewalTerms']}</p>
                  )}
                </div>
              </div>

              {/* Property FAQ */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Property FAQ</label>
                  <button type="button" onClick={addFaqRow} className="px-3 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Add FAQ</button>
                </div>
                {errors.faq && (
                  <p className="text-xs text-red-600 mb-2">{errors.faq}</p>
                )}
                {formData.faq.length === 0 && (
                  <p className="text-sm text-gray-500 mb-2">No FAQs added yet.</p>
                )}
                <div className="space-y-4">
                  {formData.faq.map((item, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                            <input
                              type="text"
                              value={item.question}
                              onChange={(e) => updateFaqRow(idx, 'question', e.target.value)}
                              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                            <textarea
                              rows={3}
                              value={item.answer}
                              onChange={(e) => updateFaqRow(idx, 'answer', e.target.value)}
                              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                        </div>
                        <button type="button" onClick={() => removeFaqRow(idx)} className="text-sm text-red-600 hover:text-red-700">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Images <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  Upload 1-6 images (Max 5MB each). Supported formats: JPG, PNG, GIF, WebP
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
                
                {/* Image Count Display */}
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {formData.images.length} / 6 images selected
                  </span>
                  {formData.images.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, images: [] }))}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Clear all images
                    </button>
                  )}
                </div>
                
                {/* Image Previews */}
                {formData.images.length > 0 && (
                  <div className="mt-3">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {formData.images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={image}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border-2 border-gray-200 group-hover:border-primary-300 transition-colors"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => {
                                const newImages = formData.images.filter((_, i) => i !== index);
                                setFormData(prev => ({ ...prev, images: newImages }));
                                toast.success('Image removed');
                              }}
                              className="opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-all"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 rounded">
                            {index + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Validation Status */}
                {formData.images.length === 0 && (
                  <p className="mt-2 text-sm text-red-600">⚠️ At least 1 image is required</p>
                )}
                {formData.images.length > 0 && formData.images.length <= 6 && (
                  <p className="mt-2 text-sm text-green-600">✅ {formData.images.length} image(s) ready</p>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- Edit Modal UI --- */}
      {showEditModal && editFormData && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Edit Property</h3>
              <button onClick={() => { setShowEditModal(false); setEditFormData(null); }} className="text-gray-400 hover:text-gray-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                  <input type="text" required value={editFormData.title} onChange={e => handleEditInputChange('title', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.title && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.title}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (per month)</label>
                  <input type="number" required value={editFormData.price} onChange={e => handleEditInputChange('price', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editFormData.price !== '' && !isNaN(Number(editFormData.price)) && (
                    <p className="text-xs text-gray-500 mt-1">≈ ₹{formatCurrency(editFormData.price)} / month</p>
                  )}
                  {editErrors?.price && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.price}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Security Deposit (₹)</label>
                  <input type="number" value={editFormData.deposit} onChange={e => handleEditInputChange('deposit', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  <p className="text-xs text-gray-500 mt-1">Typically 2-3x monthly rent</p>
                  {editFormData.deposit !== '' && !isNaN(Number(editFormData.deposit)) && (
                    <p className="text-xs text-gray-500 mt-1">≈ ₹{formatCurrency(editFormData.deposit)}</p>
                  )}
                  {editErrors?.deposit && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.deposit}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Maintenance (₹)</label>
                  <input type="number" value={editFormData.maintenance} onChange={e => handleEditInputChange('maintenance', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  <p className="text-xs text-gray-500 mt-1">Optional monthly maintenance charges</p>
                  {editFormData.maintenance !== '' && !isNaN(Number(editFormData.maintenance)) && (
                    <p className="text-xs text-gray-500 mt-1">≈ ₹{formatCurrency(editFormData.maintenance)} / month</p>
                  )}
                  {editErrors?.maintenance && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.maintenance}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                  <select required value={editFormData.propertyType} onChange={e => handleEditInputChange('propertyType', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                    <option value="">Select Type</option>
                    <option value="1BHK">1BHK</option>
                    <option value="2BHK">2BHK</option>
                    <option value="3BHK">3BHK</option>
                    <option value="Studio">Studio</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Villa">Villa</option>
                  </select>
                  {editErrors?.propertyType && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.propertyType}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Area (sq ft)</label>
                  <input type="number" required value={editFormData.area} onChange={e => handleEditInputChange('area', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.area && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.area}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                  <input type="number" required value={editFormData.bedrooms} onChange={e => handleEditInputChange('bedrooms', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.bedrooms && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.bedrooms}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bathrooms</label>
                  <input type="number" required value={editFormData.bathrooms} onChange={e => handleEditInputChange('bathrooms', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.bathrooms && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.bathrooms}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bachelors Allowed</label>
                  <select value={editFormData.bachelorsAllowed ? 'true' : 'false'} onChange={e => handleEditInputChange('bachelorsAllowed', e.target.value === 'true')} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Furnishing Status</label>
                  <select
                    value={editFormData.furnishingStatus}
                    onChange={(e) => handleEditInputChange('furnishingStatus', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="None">Unfurnished</option>
                    <option value="Half">Half Furnished</option>
                    <option value="Fully">Fully Furnished</option>
                  </select>
                  {editErrors?.furnishingStatus && (
                    <p className="text-xs text-red-600 mt-1">{editErrors.furnishingStatus}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea required value={editFormData.description} onChange={e => handleEditInputChange('description', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" rows={3} />
              </div>
              {/* Lease Terms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Lease Duration</label>
                  <input
                    type="text"
                    value={editFormData.leaseTerms?.minimumDuration || ''}
                    onChange={(e) => handleEditInputChange('leaseTerms.minimumDuration', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 11 months"
                  />
                  {editErrors?.['leaseTerms.minimumDuration'] && (
                    <p className="text-xs text-red-600 mt-1">{editErrors['leaseTerms.minimumDuration']}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Renewal Terms</label>
                  <input
                    type="text"
                    value={editFormData.leaseTerms?.renewalTerms || ''}
                    onChange={(e) => handleEditInputChange('leaseTerms.renewalTerms', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="e.g., 5% annual increase"
                  />
                  {editErrors?.['leaseTerms.renewalTerms'] && (
                    <p className="text-xs text-red-600 mt-1">{editErrors['leaseTerms.renewalTerms']}</p>
                  )}
                </div>
              </div>

              {/* Property FAQ (Edit) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Property FAQ</label>
                  <button type="button" onClick={addEditFaqRow} className="px-3 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Add FAQ</button>
                </div>
                {editErrors?.faq && (
                  <p className="text-xs text-red-600 mb-2">{editErrors.faq}</p>
                )}
                {(editFormData.faq || []).length === 0 && (
                  <p className="text-sm text-gray-500 mb-2">No FAQs added yet.</p>
                )}
                <div className="space-y-4">
                  {(editFormData.faq || []).map((item, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                            <input
                              type="text"
                              value={item.question}
                              onChange={(e) => updateEditFaqRow(idx, 'question', e.target.value)}
                              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                            <textarea
                              rows={3}
                              value={item.answer}
                              onChange={(e) => updateEditFaqRow(idx, 'answer', e.target.value)}
                              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex gap-2">
                            <button type="button" onClick={() => moveEditFaqRow(idx, 'up')} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">Up</button>
                            <button type="button" onClick={() => moveEditFaqRow(idx, 'down')} className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200">Down</button>
                          </div>
                          <button type="button" onClick={() => removeEditFaqRow(idx)} className="text-sm text-red-600 hover:text-red-700">Remove</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <input type="text" required value={editFormData.location.address} onChange={e => handleEditInputChange('location.address', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.['location.address'] && (
                    <p className="text-xs text-red-600 mt-1">{editErrors['location.address']}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <input type="text" required value={editFormData.location.city} onChange={e => handleEditInputChange('location.city', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.['location.city'] && (
                    <p className="text-xs text-red-600 mt-1">{editErrors['location.city']}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                  <input type="text" required value={editFormData.location.state} onChange={e => handleEditInputChange('location.state', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" />
                  {editErrors?.['location.state'] && (
                    <p className="text-xs text-red-600 mt-1">{editErrors['location.state']}</p>
                  )}
                </div>
              </div>
              {/* Features and Facilities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Features</label>
                  <div className="space-y-2">
                    {['WiFi', 'AC', 'Heating', 'Balcony', 'Garden', 'Terrace', 'Furnished', 'Unfurnished'].map((feature) => (
                      <label key={feature} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editFormData.features.includes(feature)}
                          onChange={() => handleEditFeatureToggle(feature)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{feature}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Facilities</label>
                  <div className="space-y-2">
                    {['Gym', 'Parking', 'Security', 'Swimming Pool', 'Playground', 'Garden', 'Lift', 'Power Backup'].map((facility) => (
                      <label key={facility} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editFormData.facilities.includes(facility)}
                          onChange={() => handleEditFacilityToggle(facility)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{facility}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              {/* Image Upload and Preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Images (1-6, JPG/PNG/WebP, max 5MB each)</label>
                <input type="file" accept="image/*" multiple onChange={handleEditImageUpload} className="mb-2" />
                <div className="flex flex-wrap gap-4">
                  {editFormData.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img} alt={`Property ${idx + 1}`} className="w-24 h-24 object-cover rounded-lg border shadow" />
                      <button type="button" onClick={() => handleRemoveEditImage(idx)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700 transition-all">&times;</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end space-x-4 mt-8">
                <button type="button" className="px-6 py-2 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 font-semibold" onClick={() => { setShowEditModal(false); setEditFormData(null); }}>Cancel</button>
                <button type="submit" className="px-8 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all" disabled={editSubmitting}>{editSubmitting ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {showAnalyticsModal && selectedProperty && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedProperty.title}</h2>
                  <p className="text-gray-600">Property Analytics & Lead Management</p>
                </div>
                <button
                  onClick={() => setShowAnalyticsModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Analytics Cards */}
              {propertyAnalytics && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm">Total Views</p>
                        <p className="text-3xl font-bold">{propertyAnalytics.analytics?.views || 0}</p>
                      </div>
                      <FaEye className="h-8 w-8 text-blue-200" />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm">Enquiries</p>
                        <p className="text-3xl font-bold">{propertyAnalytics.analytics?.enquiries || 0}</p>
                      </div>
                      <FaEnvelope className="h-8 w-8 text-green-200" />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm">Bookings</p>
                        <p className="text-3xl font-bold">{propertyAnalytics.analytics?.bookings || 0}</p>
                      </div>
                      <FaHome className="h-8 w-8 text-purple-200" />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm">Conversion Rate</p>
                        <p className="text-3xl font-bold">{propertyAnalytics.conversionRate || 0}%</p>
                      </div>
                      <FaChartBar className="h-8 w-8 text-orange-200" />
                    </div>
                  </div>
                </div>
              )}

              {/* Interested Users */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Interested Users & Leads</h3>
                </div>
                
                <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                  {interestedUsers.length > 0 ? (
                    interestedUsers.map((user, index) => (
                      <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                              {user.name?.charAt(0) || 'U'}
                            </div>
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900">{user.name}</h4>
                              <p className="text-gray-600">{user.email}</p>
                              {user.phone && (
                                <p className="text-gray-600 text-sm">{user.phone}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                                user.type === 'favorite' ? 'bg-red-100 text-red-800' :
                                user.type === 'enquiry' ? 'bg-blue-100 text-blue-800' :
                                user.type === 'visit' ? 'bg-purple-100 text-purple-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {user.type === 'favorite' && <FaHeart className="mr-1" />}
                                {user.type === 'enquiry' && <FaEnvelope className="mr-1" />}
                                {user.type === 'visit' && <FaCalendarAlt className="mr-1" />}
                                {user.type === 'booking' && <FaHome className="mr-1" />}
                                {user.type.charAt(0).toUpperCase() + user.type.slice(1)}
                              </div>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(user.date).toLocaleDateString()}
                              </p>
                            </div>
                            
                            {/* Action Buttons for Bookings */}
                            {(user.type === 'visit' || user.type === 'booking') && user.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => respondToBooking(user.bookingId || user._id, 'confirmed')}
                                  className="flex items-center px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                                >
                                  <FaCheckCircle className="mr-1" />
                                  Accept
                                </button>
                                <button
                                  onClick={() => respondToBooking(user.bookingId || user._id, 'rejected')}
                                  className="flex items-center px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                                >
                                  <FaTimesCircle className="mr-1" />
                                  Reject
                                </button>
                              </div>
                            )}
                            
                            {/* Booking Details */}
                            {user.type === 'booking' && (
                              <div className="text-xs text-gray-600">
                                {user.moveInDate && (
                                  <div>Move-in: {new Date(user.moveInDate).toLocaleDateString()}</div>
                                )}
                                {user.moveOutDate && (
                                  <div>Move-out: {new Date(user.moveOutDate).toLocaleDateString()}</div>
                                )}
                                {typeof user.totalAmount === 'number' && (
                                  <div>Total: ₹{Number(user.totalAmount).toLocaleString()}</div>
                                )}
                              </div>
                            )}
                            
                            {/* Chat Button */}
                            <button className="flex items-center px-3 py-1 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm">
                              <FaComments className="mr-1" />
                              Chat
                            </button>
                          </div>
                        </div>
                        
                        {/* Additional Info */}
                        {user.subject && (
                          <div className="mt-3 pl-16">
                            <p className="text-sm font-medium text-gray-700">Subject: {user.subject}</p>
                            {user.message && (
                              <p className="text-sm text-gray-600 mt-1">{user.message}</p>
                            )}
                          </div>
                        )}
                        
                        {user.visitDate && (
                          <div className="mt-3 pl-16">
                            <p className="text-sm text-gray-600">
                              <FaCalendarAlt className="inline mr-1" />
                              Visit: {new Date(user.visitDate).toLocaleDateString()} at {user.visitTimeSlot}
                            </p>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <FaUsers className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-600">No interested users yet</p>
                      <p className="text-sm">Users who favorite, enquire, or book visits will appear here</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Token Amount & Revenue */}
              {propertyAnalytics && propertyAnalytics.tokenAmountReceived > 0 && (
                <div className="mt-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-green-800">Revenue Summary</h3>
                      <p className="text-green-600">Total token amount received from bookings</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-green-800">
                        ₹{propertyAnalytics.tokenAmountReceived.toLocaleString()}
                      </p>
                      <p className="text-sm text-green-600">Token Amount</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>



      {/* Modals */}
      <Settings 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)}
      />
    </>
  );
};

export default OwnerDashboard;
