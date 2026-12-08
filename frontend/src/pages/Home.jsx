import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ShieldCheck, IndianRupee, MapPin, PhoneCall,
  ArrowRight, Building2, CheckCircle2, Sparkles
} from 'lucide-react';
import { MEERUT_LOCALITIES, MOCK_PROPERTIES } from '../data/mockMeerutData';
import RoomCard from '../components/RoomCard';
import api from '../services/api';

export default function Home() {
  const navigate = useNavigate();
  const [searchLocality, setSearchLocality] = useState('');
  const [searchType, setSearchType] = useState('');
  const [liveRooms, setLiveRooms] = useState([]);

  useEffect(() => {
    api.get('/properties/')
      .then((res) => {
        if (res.data?.items) setLiveRooms(res.data.items);
      })
      .catch(() => {});
  }, []);

  const combinedRooms = [...liveRooms, ...MOCK_PROPERTIES];
  const featuredRooms = combinedRooms.filter((p) => p.is_featured || p.is_verified).slice(0, 3);
  const recentRooms = combinedRooms.slice(0, 6);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLocality) params.set('locality', searchLocality);
    if (searchType) params.set('type', searchType);
    navigate(`/find-rooms?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 opacity-95" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-5">
              <Sparkles className="w-3.5 h-3.5" /> Meerut’s #1 Zero-Brokerage Rental Marketplace
            </span>

            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Find Your Space, <span className="text-indigo-400">Feel at Home</span> in Meerut.
            </h1>

            <p className="text-slate-300 text-base sm:text-lg mt-4 leading-relaxed max-w-2xl">
              Connect directly with verified property owners in Shastri Nagar, Modipuram, Pallavpuram, Ganga Nagar &amp; Saket. Zero brokerage, direct calls, and exact Google Maps directions.
            </p>
          </div>

          {/* Search Box */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 bg-white p-3 rounded-2xl sm:rounded-3xl shadow-2xl max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-900"
          >
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
              <select
                value={searchLocality}
                onChange={(e) => setSearchLocality(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold focus:outline-none"
              >
                <option value="">Select Meerut Locality</option>
                {MEERUT_LOCALITIES.map((loc) => (
                  <option key={loc.id} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
              <Building2 className="w-5 h-5 text-indigo-600 shrink-0" />
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold focus:outline-none"
              >
                <option value="">Room / Flat / PG</option>
                <option value="Room">Single / Shared Room</option>
                <option value="Flat">1BHK / 2BHK Flat</option>
                <option value="PG">Student PG / Hostel</option>
              </select>
            </div>

            <button
              type="submit"
              className="py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-200 transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search Rooms</span>
            </button>
          </form>

          {/* Trust Highlights */}
          <div className="mt-8 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-slate-300">
            <span className="flex items-center gap-2"><IndianRupee className="w-4 h-4 text-emerald-400" /> 0% Brokerage Fee</span>
            <span className="flex items-center gap-2"><PhoneCall className="w-4 h-4 text-emerald-400" /> Direct Owner Call &amp; WhatsApp</span>
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Physically Verified Listings</span>
          </div>
        </div>
      </section>

      {/* Popular Meerut Localities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Explore Neighborhoods</span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Popular Localities in Meerut
            </h2>
          </div>
          <Link to="/find-rooms" className="text-sm font-bold text-indigo-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {MEERUT_LOCALITIES.slice(0, 6).map((loc) => (
            <Link
              key={loc.id}
              to={`/find-rooms?locality=${encodeURIComponent(loc.name)}`}
              className="group bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-600 hover:shadow-md transition"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="font-heading font-bold text-sm text-slate-900">{loc.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{loc.count || '15+'} Rooms</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured & Verified Properties */}
      <section className="bg-slate-50/80 border-y border-slate-200/70 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Handpicked &amp; Verified</span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Featured Rooms &amp; Flats in Meerut
              </h2>
            </div>
            <Link to="/find-rooms" className="text-sm font-bold text-indigo-600 hover:underline flex items-center gap-1">
              Browse All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredRooms.map((room) => (
              <RoomCard key={room.id} property={room} />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Listed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Fresh Listings</span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Recently Added in Meerut
            </h2>
          </div>
          <Link to="/find-rooms" className="text-sm font-bold text-indigo-600 hover:underline flex items-center gap-1">
            See More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentRooms.map((room) => (
            <RoomCard key={room.id} property={room} />
          ))}
        </div>
      </section>

      {/* Landlord CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-700 p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
          <div className="max-w-xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold">
              Own a Room, Flat, or PG in Meerut?
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base mt-2">
              List your property for free and connect directly with verified students and families—no middlemen or commission.
            </p>
            <div className="flex flex-wrap gap-4 mt-4 text-xs font-semibold text-indigo-100">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-300" /> Free Property Listing</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-300" /> Direct Tenant Calls</span>
            </div>
          </div>

          <Link
            to="/register?role=landlord"
            className="px-6 py-3.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-extrabold text-sm shadow-md transition shrink-0"
          >
            List Your Property Free
          </Link>
        </div>
      </section>
    </div>
  );
}