import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import { MOCK_PROPERTIES } from '../data/mockMeerutData';
import RoomCard from '../components/RoomCard';
import { useApp } from '../context/AppContext';

export default function TenantDashboard() {
  const { user, favourites } = useApp();
  const savedRooms = MOCK_PROPERTIES.filter((p) => favourites.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Tenant Dashboard</span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
            Hello, {user?.name || 'Tenant'}
          </h1>
          <p className="text-sm text-slate-500">Your saved rooms and quick owner contacts in Meerut</p>
        </div>

        <Link
          to="/find-rooms"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
        >
          <Search className="w-4 h-4" /> Explore More Rooms
        </Link>
      </div>

      <h2 className="font-heading text-lg font-bold text-slate-900 flex items-center gap-2 mb-5">
        <Heart className="w-5 h-5 text-rose-500 fill-current" />
        <span>Saved Favourite Rooms ({savedRooms.length})</span>
      </h2>

      {savedRooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedRooms.map((room) => (
            <RoomCard key={room.id} property={room} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-slate-600 text-sm mb-4">You haven’t saved any rooms yet.</p>
          <Link to="/find-rooms" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
            Browse Meerut Rooms
          </Link>
        </div>
      )}
    </div>
  );
}