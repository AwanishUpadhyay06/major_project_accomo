import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FaSearch, FaSlidersH, FaTimes } from 'react-icons/fa';
import PropertyCard from '../components/PropertyCard';

const defaultFilters = {
  bedrooms: '',
  bathrooms: '',
  minPrice: '',
  maxPrice: '',
  furnishing: '',
};

export default function Properties() {
  const [allProperties, setAllProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState(defaultFilters);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get('/api/properties');
        setAllProperties(res.data || []);
      } catch (e) {
        console.error('Failed to fetch properties', e);
        setError('Failed to load properties. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const onClearAll = () => {
    setSearch('');
    setFilters(defaultFilters);
  };

  const filtered = useMemo(() => {
    return (allProperties || []).filter((p) => {
      // text search across a few fields
      const hay = (
        (p.title || '') + ' ' + (p.city || '') + ' ' + (p.address || '')
      )
        .toLowerCase()
        .trim();
      const sOk = hay.includes(search.toLowerCase().trim());

      const bOk = filters.bedrooms
        ? Number(p.bedrooms || 0) >= Number(filters.bedrooms)
        : true;
      const baOk = filters.bathrooms
        ? Number(p.bathrooms || 0) >= Number(filters.bathrooms)
        : true;
      const minOk = filters.minPrice
        ? Number(p.price || 0) >= Number(filters.minPrice)
        : true;
      const maxOk = filters.maxPrice
        ? Number(p.price || 0) <= Number(filters.maxPrice)
        : true;
      const fOk = filters.furnishing
        ? String(p.furnishing || '').toLowerCase() ===
          String(filters.furnishing).toLowerCase()
        : true;

      return sOk && bOk && baOk && minOk && maxOk && fOk;
    });
  }, [allProperties, search, filters]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              All Properties
            </h1>
          </div>

          {/* Search + Filters */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-6 mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
              <div className="flex-1 max-w-2xl">
                <div className="relative group">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                  <input
                    type="text"
                    placeholder="Search by title, city, or address..."
                    className="w-full pl-12 pr-6 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all duration-300 text-slate-900 placeholder-slate-500 font-medium shadow-sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <button
                  className="group flex items-center px-6 py-3 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  onClick={() => setFiltersOpen((s) => !s)}
                >
                  <FaSlidersH className="mr-2" /> Filters
                </button>
                <button
                  className="text-slate-600 hover:text-slate-800 flex items-center"
                  onClick={onClearAll}
                >
                  <FaTimes className="mr-2" /> Clear All
                </button>
              </div>
            </div>

            {/* Simple Filters Panel */}
            {filtersOpen && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <select
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white"
                  value={filters.bedrooms}
                  onChange={(e) => setFilters((f) => ({ ...f, bedrooms: e.target.value }))}
                >
                  <option value="">Bedrooms (min)</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
                <select
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white"
                  value={filters.bathrooms}
                  onChange={(e) => setFilters((f) => ({ ...f, bathrooms: e.target.value }))}
                >
                  <option value="">Bathrooms (min)</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                </select>
                <input
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white"
                  type="number"
                  placeholder="Min Price"
                  value={filters.minPrice}
                  onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                />
                <input
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white"
                  type="number"
                  placeholder="Max Price"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                />
                <select
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white"
                  value={filters.furnishing}
                  onChange={(e) => setFilters((f) => ({ ...f, furnishing: e.target.value }))}
                >
                  <option value="">Furnishing</option>
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi-furnished">Semi-Furnished</option>
                  <option value="fully furnished">Fully Furnished</option>
                </select>
              </div>
            )}
          </div>

          {/* Results */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200"></div>
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0 left-0"></div>
              </div>
            </div>
          ) : error ? (
            <div className="text-center text-red-600 py-10">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-slate-600 py-10">No properties match your criteria.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filtered.map((property) => (
                <div key={property._id} className="transform hover:scale-105 transition-all duration-300">
                  <div className="card-hover overflow-hidden">
                    <PropertyCard property={property} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
