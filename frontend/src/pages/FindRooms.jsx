import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Home } from 'lucide-react';
import { MEERUT_LOCALITIES, MOCK_PROPERTIES } from '../data/mockMeerutData';
import RoomCard from '../components/RoomCard';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function FindRooms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favourites } = useApp();
  const [liveProperties, setLiveProperties] = useState([]);

  useEffect(() => {
    api.get('/properties/')
      .then((res) => {
        if (res.data?.items) setLiveProperties(res.data.items);
      })
      .catch(() => {});
  }, []);

  const allProperties = [...liveProperties, ...MOCK_PROPERTIES];

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [locality, setLocality] = useState(searchParams.get('locality') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [furnishing, setFurnishing] = useState('');
  const [maxRent, setMaxRent] = useState(25000);
  const [onlySaved, setOnlySaved] = useState(searchParams.get('saved') === 'true');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setLocality(searchParams.get('locality') || '');
    setPropertyType(searchParams.get('type') || '');
    setCategory(searchParams.get('category') || '');
    setOnlySaved(searchParams.get('saved') === 'true');
  }, [searchParams]);

  const filteredRooms = useMemo(() => {
    return allProperties
      .filter((room) => {
        if (onlySaved && !favourites.includes(room.id)) return false;
        if (locality && room.locality.toLowerCase() !== locality.toLowerCase()) return false;
        if (propertyType && room.property_type !== propertyType) return false;
        if (category && room.category !== category && room.category !== 'Both') return false;
        if (furnishing && room.furnishing !== furnishing) return false;
        if (room.rent > maxRent) return false;
        if (query) {
          const q = query.toLowerCase();
          const match =
            room.title.toLowerCase().includes(q) ||
            room.locality.toLowerCase().includes(q) ||
            room.address.toLowerCase().includes(q) ||
            room.description.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rent_asc') return a.rent - b.rent;
        if (sortBy === 'rent_desc') return b.rent - a.rent;
        return 0;
      });
  }, [allProperties, query, locality, propertyType, category, furnishing, maxRent, onlySaved, favourites, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setLocality('');
    setPropertyType('');
    setCategory('');
    setFurnishing('');
    setMaxRent(25000);
    setOnlySaved(false);
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
          {onlySaved ? 'Your Saved Rooms in Meerut' : 'Find Rooms, Flats & PGs in Meerut'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Showing {filteredRooms.length} zero-brokerage verified properties
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by colony, landmark, or keyword..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-600"
            />
          </div>

          <select
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-indigo-600"
          >
            <option value="">All Meerut Localities</option>
            {MEERUT_LOCALITIES.map((loc) => (
              <option key={loc.id} value={loc.name}>{loc.name}</option>
            ))}
          </select>

          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-indigo-600"
          >
            <option value="">All Property Types</option>
            <option value="Room">Single / Shared Room</option>
            <option value="Flat">Flat / Apartment</option>
            <option value="PG">PG / Hostel</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
            </span>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50"
            >
              <option value="">Tenant: Any</option>
              <option value="Bachelor">Bachelor / Student</option>
              <option value="Family">Family</option>
            </select>

            <select
              value={furnishing}
              onChange={(e) => setFurnishing(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50"
            >
              <option value="">Furnishing: Any</option>
              <option value="Furnished">Furnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <span>Max Rent: ₹{maxRent.toLocaleString('en-IN')}</span>
              <input
                type="range"
                min="2500"
                max="25000"
                step="500"
                value={maxRent}
                onChange={(e) => setMaxRent(Number(e.target.value))}
                className="w-24 accent-indigo-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="rent_asc">Rent: Low to High</option>
              <option value="rent_desc">Rent: High to Low</option>
            </select>

            <button
              onClick={resetFilters}
              className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredRooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} property={room} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Home className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-heading text-lg font-bold text-slate-900">No rooms match your filters</h3>
          <p className="text-sm text-slate-500 mt-1 mb-4">
            Try increasing the budget slider or clearing locality filters.
          </p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold cursor-pointer"
          >
            Show All Meerut Rooms
          </button>
        </div>
      )}
    </div>
  );
}