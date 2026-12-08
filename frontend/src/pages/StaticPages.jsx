import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, Phone, MapPin, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-14 space-y-6">
      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">About RoomVexa</span>
      <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900">
        Making Room Hunting Simple & Transparent in Meerut
      </h1>
      <p className="text-slate-600 leading-relaxed">
        <strong>RoomVexa (Find Your Space, Feel at Home)</strong> was built to solve a real problem faced by students, working professionals, and families in Meerut—finding verified rental rooms, flats, and PGs without heavy brokerage charges or misleading listings.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
        <div className="p-6 bg-white rounded-2xl border border-slate-200">
          <ShieldCheck className="w-8 h-8 text-indigo-600 mb-3" />
          <h3 className="font-heading font-bold text-lg text-slate-900">Direct Owner Connection</h3>
          <p className="text-sm text-slate-600 mt-1">
            Every property is posted directly by landlords and moderated by our team for authenticity.
          </p>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-slate-200">
          <MapPin className="w-8 h-8 text-emerald-600 mb-3" />
          <h3 className="font-heading font-bold text-lg text-slate-900">Meerut First, India Next</h3>
          <p className="text-sm text-slate-600 mt-1">
            Covering Shastri Nagar, Modipuram, Pallavpuram, Ganga Nagar, Saket, and expanding across UP.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useApp();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast('Thank you! Our Meerut support team will contact you shortly.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-2 gap-10">
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-slate-900">Contact & Support</h1>
        <p className="text-slate-600 text-sm mt-2 mb-6">
          Need help listing your property in Meerut or reporting an issue? Reach out to us.
        </p>
        <div className="space-y-4 text-sm text-slate-700">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-indigo-600" />
            <span>Central Market, Shastri Nagar, Meerut, Uttar Pradesh</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-indigo-600" />
            <span>+91 7004110614</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-indigo-600" />
            <span>shivind505@gmail.com</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <input
          type="text"
          required
          placeholder="Your Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
        />
        <input
          type="email"
          required
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
        />
        <textarea
          rows="4"
          required
          placeholder="How can we help you?"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200"
        />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-indigo-700"
        >
          <Send className="w-4 h-4" /> Send Message
        </button>
      </form>
    </div>
  );
}

export function LegalPage({ title }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14 space-y-4">
      <h1 className="font-heading text-3xl font-extrabold text-slate-900">{title}</h1>
      <p className="text-xs text-slate-500">Effective Date: December 2026 • Meerut Jurisdiction</p>
      <p className="text-sm text-slate-600 leading-relaxed">
        RoomVexa operates as an online rental discovery marketplace connecting property owners and prospective tenants. Users must provide accurate identity and property information. Tenants are advised to physically inspect properties and complete police verification as per Uttar Pradesh rental norms before transferring security deposits.
      </p>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="font-heading text-6xl font-extrabold text-indigo-600">404</h1>
      <h2 className="font-heading text-2xl font-bold text-slate-900 mt-2">Page Not Found</h2>
      <p className="text-sm text-slate-500 mt-1 mb-6">
        The room or page you are looking for doesn’t exist or has been moved.
      </p>
      <Link to="/" className="px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
        Back to RoomVexa Home
      </Link>
    </div>
  );
}