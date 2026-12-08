import React, { useState, useEffect } from 'react';
import { PlusCircle, Building2, Trash2, CheckCircle, MapPin, Phone, Navigation, Upload } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function LandlordDashboard() {
  const { user, showToast } = useApp();
  const [myListings, setMyListings] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImgs, setUploadingImgs] = useState(false);

  const [newRoom, setNewRoom] = useState({
    title: '',
    property_type: 'Room',
    rent: '',
    deposit: '',
    category: 'Bachelor',
    furnishing: 'Semi-Furnished',
    locality_id: 1,
    address: '',
    contact_phone: user?.phone || '+919837012345',
    description: '',
    amenitiesText: 'Wi-Fi, 24x7 Water, Power Backup, Bike Parking',
    rulesText: 'Valid ID proof required | No loud music after 10 PM',
    image_urls: [],
    fallbackImageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
  });

  const fetchDashboardData = async () => {
    try {
      const [propsRes, locRes] = await Promise.all([
        api.get('/properties/my-listings'),
        api.get('/localities/'),
      ]);
      setMyListings(propsRes.data);
      setLocalities(locRes.data);
      if (locRes.data.length > 0) {
        setNewRoom((prev) => ({ ...prev, locality_id: locRes.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleImageFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingImgs(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      const res = await api.post('/properties/upload-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const urls = res.data.images.map((img) => img.url);
      setNewRoom((prev) => ({ ...prev, image_urls: [...prev.image_urls, ...urls] }));
      showToast(`${urls.length} photo(s) uploaded to Cloudinary!`);
    } catch (err) {
      showToast(err.response?.data?.detail || 'Cloudinary not configured yet—using image URL fallback.', 'info');
    } finally {
      setUploadingImgs(false);
    }
  };

  const handleAddProperty = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const finalImages =
        newRoom.image_urls.length > 0
          ? newRoom.image_urls
          : [newRoom.fallbackImageUrl];

      const payload = {
        title: newRoom.title,
        description: newRoom.description,
        property_type: newRoom.property_type,
        rent: Number(newRoom.rent),
        deposit: Number(newRoom.deposit),
        category: newRoom.category,
        furnishing: newRoom.furnishing,
        locality_id: Number(newRoom.locality_id),
        address: newRoom.address,
        contact_phone: newRoom.contact_phone,
        whatsapp_number: newRoom.contact_phone,
        amenities: newRoom.amenitiesText.split(',').map((s) => s.trim()).filter(Boolean),
        rules: newRoom.rulesText.split('|').map((s) => s.trim()).filter(Boolean),
        image_urls: finalImages,
      };

      const res = await api.post('/properties/', payload);
      setMyListings([res.data, ...myListings]);
      setShowForm(false);
      showToast('Property saved to MySQL! Status: Pending Admin Approval.');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to publish property', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAvailability = async (code) => {
    try {
      const res = await api.patch(`/properties/${code}/availability`);
      setMyListings((prev) =>
        prev.map((item) => (item.id === code ? { ...item, is_available: res.data.is_available } : item))
      );
      showToast('Room availability updated in database!', 'info');
    } catch {
      showToast('Could not update availability', 'error');
    }
  };

  const deleteListing = async (code) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.delete(`/properties/${code}`);
      setMyListings((prev) => prev.filter((item) => item.id !== code));
      showToast('Property listing deleted.', 'error');
    } catch {
      showToast('Could not delete listing', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Landlord Portal</span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
            Welcome, {user?.name || 'Landlord'}
          </h1>
          <p className="text-sm text-slate-500">Manage your Meerut rental properties stored in MySQL</p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-200 transition cursor-pointer"
        >
          <PlusCircle className="w-5 h-5" />
          <span>{showForm ? 'Close Form' : 'Add New Room / Flat'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddProperty} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg mb-10 space-y-5">
          <h2 className="font-heading text-xl font-bold text-slate-900 border-b border-slate-100 pb-3">
            Post New Rental Property in Meerut
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Property Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Furnished Single Room near Modipuram"
                value={newRoom.title}
                onChange={(e) => setNewRoom({ ...newRoom, title: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Property Type *</label>
              <select
                value={newRoom.property_type}
                onChange={(e) => setNewRoom({ ...newRoom, property_type: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="Room">Room</option>
                <option value="Flat">Flat / Apartment</option>
                <option value="PG">PG / Hostel</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Monthly Rent (₹) *</label>
              <input
                type="number"
                required
                placeholder="e.g. 6000"
                value={newRoom.rent}
                onChange={(e) => setNewRoom({ ...newRoom, rent: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Security Deposit (₹) *</label>
              <input
                type="number"
                required
                placeholder="e.g. 6000"
                value={newRoom.deposit}
                onChange={(e) => setNewRoom({ ...newRoom, deposit: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Meerut Locality *</label>
              <select
                value={newRoom.locality_id}
                onChange={(e) => setNewRoom({ ...newRoom, locality_id: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tenant Category *</label>
              <select
                value={newRoom.category}
                onChange={(e) => setNewRoom({ ...newRoom, category: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="Bachelor">Bachelor / Student</option>
                <option value="Family">Family</option>
                <option value="Both">Both Allowed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Furnishing *</label>
              <select
                value={newRoom.furnishing}
                onChange={(e) => setNewRoom({ ...newRoom, furnishing: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Owner Contact Number (For Call & WhatsApp) *</label>
              <input
                type="tel"
                required
                placeholder="+919837012345"
                value={newRoom.contact_phone}
                onChange={(e) => setNewRoom({ ...newRoom, contact_phone: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Exact Location / Street Address (Used for Google Maps Get Direction) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. House No. 45, Sector 3, Near Central Market, Shastri Nagar, Meerut"
              value={newRoom.address}
              onChange={(e) => setNewRoom({ ...newRoom, address: e.target.value })}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Room Description *</label>
            <textarea
              rows="3"
              required
              placeholder="Describe room size, attached washroom, Wi-Fi, water/electricity..."
              value={newRoom.description}
              onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
            />
          </div>

          {/* Photo Upload (Cloudinary + URL Fallback) */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Room Photos (Upload via Cloudinary or use Photo URL)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>{uploadingImgs ? 'Uploading...' : 'Select Photos'}</span>
                <input type="file" multiple accept="image/*" onChange={handleImageFileUpload} className="hidden" />
              </label>
              <input
                type="url"
                placeholder="Or paste image URL"
                value={newRoom.fallbackImageUrl}
                onChange={(e) => setNewRoom({ ...newRoom, fallbackImageUrl: e.target.value })}
                className="flex-1 min-w-[220px] px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Saving to Database...' : 'Publish Property Listing'}
          </button>
        </form>
      )}

      {/* My Listings */}
      <div className="space-y-4">
        <h2 className="font-heading text-lg font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <span>Your Listed Properties ({myListings.length})</span>
        </h2>

        {myListings.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
            No rooms listed yet. Click "Add New Room / Flat" above to post your first Meerut property!
          </div>
        ) : (
          myListings.map((room) => (
            <div key={room.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <img src={room.images[0]} alt={room.title} className="w-24 h-20 rounded-xl object-cover shrink-0" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-slate-500">{room.id}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      room.moderation_status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {room.moderation_status.toUpperCase()}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${room.is_available ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                      {room.is_available ? 'Available' : 'Rented'}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-slate-900 text-base mt-1">{room.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {room.locality}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {room.landlord.phone}</span>
                    <span className="font-bold text-slate-800">₹{room.rent.toLocaleString('en-IN')}/mo</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(room.address + ', ' + room.locality + ', Meerut')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold flex items-center gap-1"
                >
                  <Navigation className="w-3.5 h-3.5" /> Direction
                </a>
                <button
                  onClick={() => toggleAvailability(room.id)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  {room.is_available ? 'Mark Rented' : 'Mark Available'}
                </button>
                <button
                  onClick={() => deleteListing(room.id)}
                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete Listing"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}