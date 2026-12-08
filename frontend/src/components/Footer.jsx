import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                <Home className="w-5 h-5" />
              </div>
              <span className="font-heading text-xl font-extrabold text-white">
                Room<span className="text-indigo-400">Vexa</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              <strong>Find Your Space, Feel at Home.</strong> Meerut’s trusted zero-brokerage room, flat, and PG rental marketplace connecting verified landlords directly with tenants.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live across Meerut, UP • Expanding Soon
            </div>
          </div>

          <div>
            <h4 className="font-heading text-white font-bold text-sm uppercase tracking-wider mb-4">
              Popular Localities in Meerut
            </h4>
            <ul className="space-y-2.5 text-sm">
              {['Shastri Nagar', 'Modipuram', 'Pallavpuram', 'Ganga Nagar', 'Saket', 'Garh Road'].map((loc) => (
                <li key={loc}>
                  <Link
                    to={`/find-rooms?locality=${encodeURIComponent(loc)}`}
                    className="text-slate-400 hover:text-indigo-400 transition-colors"
                  >
                    Rooms in {loc}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-white font-bold text-sm uppercase tracking-wider mb-4">
              Company & Legal
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/find-rooms" className="text-slate-400 hover:text-white">Browse All Rooms</Link></li>
              <li><Link to="/register?role=landlord" className="text-slate-400 hover:text-white">List Your Property</Link></li>
              <li><Link to="/about" className="text-slate-400 hover:text-white">About RoomVexa</Link></li>
              <li><Link to="/contact" className="text-slate-400 hover:text-white">Contact & Support</Link></li>
              <li><Link to="/privacy-policy" className="text-slate-400 hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-slate-400 hover:text-white">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-white font-bold text-sm uppercase tracking-wider mb-4">
              Meerut Support Office
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-1" />
                <span>2nd Floor, Central Market Complex, Shastri Nagar, Meerut, UP 250004</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>+91 7004110614</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>shivind505@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} RoomVexa Technologies. All rights reserved.</p>
          <p>Made for Meerut • Built to scale across India</p>
        </div>
      </div>
    </footer>
  );
}