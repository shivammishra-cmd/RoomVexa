import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ShieldCheck, Users, Sofa, ArrowUpRight, Navigation, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function RoomCard({ property }) {
  const { favourites, toggleFavourite } = useApp();
  const isSaved = favourites.includes(property.id);

  // Google Maps Direction link (coordinates ya address dono support karta hai)
  const destinationQuery =
    property.lat && property.lng
      ? `${property.lat},${property.lng}`
      : encodeURIComponent(`${property.address}, ${property.locality}, ${property.city}`);
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destinationQuery}`;

  // Phone Dialer link
  const telUrl = `tel:${property.landlord.phone.replace(/\s+/g, '')}`;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      {/* Image Header */}
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <Link to={`/rooms/${property.id}`}>
          <img
            src={property.images[0]}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs text-white text-xs font-semibold">
            {property.property_type}
          </span>
          {property.is_verified && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-600/95 text-white text-xs font-semibold flex items-center gap-1 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
        </div>

        {/* Favourite Heart Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavourite(property.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition ${
            isSaved
              ? 'bg-rose-500 text-white shadow-md'
              : 'bg-white/85 text-slate-700 hover:bg-white hover:text-rose-500'
          }`}
          aria-label="Save property"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-sm">
          <span className="font-heading text-lg font-extrabold text-slate-900">
            ₹{property.rent.toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-slate-500 font-medium">/month</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location + Get Direction Button */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{property.locality}, {property.city}</span>
            </div>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md shrink-0"
              title="Open location in Google Maps"
            >
              <Navigation className="w-3 h-3" /> Get Direction
            </a>
          </div>

          <Link to={`/rooms/${property.id}`}>
            <h3 className="font-heading font-bold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors">
              {property.title}
            </h3>
          </Link>

          <p className="text-xs text-slate-500 mt-1 line-clamp-1">
            {property.address}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 font-medium">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              {property.category}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 font-medium">
              <Sofa className="w-3.5 h-3.5 text-slate-500" />
              {property.furnishing}
            </span>
          </div>
        </div>

        {/* Footer Quick Actions: Call, Get Direction & Details */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <a
              href={telUrl}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
            >
              <Phone className="w-3.5 h-3.5" /> Call
            </a>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition"
            >
              <Navigation className="w-3.5 h-3.5" /> Direction
            </a>
          </div>

          <Link
            to={`/rooms/${property.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-indigo-600"
          >
            Details
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}