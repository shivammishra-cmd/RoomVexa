import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, UserCheck, Building2, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { loginSuccess, showToast } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState('tenant');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password, role });
      const { access_token, user } = res.data;
      loginSuccess(access_token, user);

      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'landlord') navigate('/landlord/dashboard');
      else navigate('/tenant/dashboard');
    } catch (err) {
      const detail = err.response?.data?.detail;
      showToast(typeof detail === 'string' ? detail : 'Invalid email or password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
        <div className="text-center mb-6">
          <h1 className="font-heading text-2xl font-extrabold text-slate-900">Welcome Back to RoomVexa</h1>
          <p className="text-sm text-slate-500 mt-1">Select your role &amp; sign in to Meerut portal</p>
        </div>

        {/* Role Selector Tabs: Tenant / Landlord / Admin */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 mb-6">
          <button
            type="button"
            onClick={() => setRole('tenant')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              role === 'tenant'
                ? 'bg-white text-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" /> Tenant
          </button>

          <button
            type="button"
            onClick={() => setRole('landlord')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              role === 'landlord'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Landlord
          </button>

          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              role === 'admin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Admin
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
              {role === 'admin' ? 'Admin Email ID' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60 ${
              role === 'landlord'
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
                : role === 'admin'
                ? 'bg-slate-900 hover:bg-slate-800 shadow-slate-200'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>
              {loading
                ? 'Signing in...'
                : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
            </span>
          </button>
        </form>

        {role !== 'admin' && (
          <p className="text-center text-xs text-slate-500 mt-6">
            Don’t have a {role} account?{' '}
            <Link to={`/register?role=${role}`} className="font-bold text-indigo-600 hover:underline">
              Create Free Account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}