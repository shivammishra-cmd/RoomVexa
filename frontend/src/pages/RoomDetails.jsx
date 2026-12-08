import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin, Phone, MessageCircle, Navigation, Heart, Share2,
  ShieldCheck, CheckCircle2, ArrowLeft, Home, Layers, Users, Flag
} from 'lucide-react';
import { MOCK_PROPERTIES } from '../data/mockMeerutData';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function RoomDetails() {
  const { id } = useParams();
  const { favourites, toggleFavourite, showToast } = useApp();

  const [property, setProperty] = useState(
    () => MOCK_PROPERTIES.find((p) => p.id === id) || MOCK_PROPERTIES[0]
  );
  const [activeImg, setActiveImg] = useState(0);
  const [reportText, setReportText] = useState('');
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    setActiveImg(0);
    api.get(`/properties/${id}`)
      .then((res) => setProperty(res.data))
      .catch(() => {});
  }, [id]);

  const isFav = favourites.includes(property.id);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${property.address}, ${property.locality}, Meerut, Uttar Pradesh`
  )}`;

  const whatsappUrl = `https://wa.me/${property.landlord.whatsapp}?text=${encodeURIComponent(
    `Hi ${property.landlord.name}, I found your property "${property.title}" (${property.id}) on RoomVexa Meerut. Is it still available?`
  )}`;

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/properties/${property.id}/report`, { reason: reportText });
      showToast('Report submitted to RoomVexa Admin');
      setShowReport(false);
      setReportText('');
    } catch {
      showToast('Report noted for review', 'info');
      setShowReport(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/find-rooms"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Meerut Rooms
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Photos & Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="relative h-72 sm:h-96 bg-slate-100">
              <img
                src={property.images[activeImg] || property.images[0]}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              {property.is_verified && (
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow">
                  <ShieldCheck className="w-4 h-4" /> Verified Listing
                </span>
              )}
            </div>

            {property.images.length > 1 && (
              <div className="flex gap-3 p-4 overflow-x-auto bg-slate-50">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(idx)}
                    className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activeImg === idx ? 'border-indigo-600' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase text-indigo-600 mb-2">
                <span>{property.property_type}</span>
                <span>•</span>
                <span>{property.locality}, Meerut</span>
                <span>•</span>
                <span className="font-mono text-slate-400">{property.id}</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
                {property.title}
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-2">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{property.address}, {property.locality}, Meerut</span>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Type</div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{property.property_type}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> Furnishing</div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{property.furnishing}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Preferred</div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{property.category}</div>
              </div>
            </div>

            <div>
              <h2 className="font-heading text-lg font-bold text-slate-900 mb-2">Description</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{property.description}</p>
            </div>

            {property.amenities?.length > 0 && (
              <div>
                <h2 className="font-heading text-lg font-bold text-slate-900 mb-3">Amenities & Facilities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {property.amenities.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Rent, Direct Call, WhatsApp & Get Direction */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm sticky top-24 space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="font-heading text-3xl font-extrabold text-slate-900">
                  ₹{property.rent.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-500"> / month</span>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Deposit: ₹{property.deposit.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <div className="text-xs text-indigo-600 font-bold uppercase">Direct Owner (Zero Brokerage)</div>
              <div className="font-heading font-bold text-slate-900 text-base mt-0.5">
                {property.landlord.name}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{property.landlord.phone}</div>
            </div>

            <div className="space-y-2.5">
              <a
                href={`tel:${property.landlord.phone}`}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <Phone className="w-4 h-4" /> Call Owner Directly
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <Navigation className="w-4 h-4" /> Get Direction on Google Maps
              </a>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => toggleFavourite(property.id)}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isFav
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                {isFav ? 'Saved' : 'Save Room'}
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  showToast('Room link copied!');
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>

            <button
              onClick={() => setShowReport(!showReport)}
              className="w-full text-center text-xs text-slate-400 hover:text-rose-600 flex items-center justify-center gap-1 pt-2 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" /> Report this listing
            </button>

            {showReport && (
              <form onSubmit={handleReportSubmit} className="space-y-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  required
                  placeholder="Reason (e.g. Wrong number / Already rented)"
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
                <button type="submit" className="w-full py-2 rounded-lg bg-rose-600 text-white text-xs font-bold">
                  Submit Report
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}