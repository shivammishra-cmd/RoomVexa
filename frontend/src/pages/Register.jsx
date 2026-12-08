import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Phone, Lock, Building2, UserCheck, ArrowRight, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function Register() {
  const [searchParams] = useSearchParams();
  const { loginSuccess, showToast } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState(searchParams.get('role') || 'tenant');
  const [step, setStep] = useState(1); // 1 = Details, 2 = OTP Verification
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
  });

  const [otps, setOtps] = useState({ email_otp: '', mobile_otp: '' });
  const [devHint, setDevHint] = useState('');

  useEffect(() => {
    const queryRole = searchParams.get('role');
    if (queryRole === 'landlord' || queryRole === 'tenant') {
      setRole(queryRole);
    }
  }, [searchParams]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/send-otp', { ...form, role });
      setStep(2);
      showToast('OTPs sent to your Gmail and Mobile!');
      if (res.data.dev_email_otp || res.data.dev_mobile_otp) {
        setDevHint(
          `Dev Mode OTPs — Email: ${res.data.dev_email_otp || 'Sent to Gmail'} | Mobile: ${res.data.dev_mobile_otp || 'Sent via SMS'}`
        );
      }
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-register', {
        email: form.email,
        email_otp: otps.email_otp,
        mobile_otp: otps.mobile_otp,
      });
      const { access_token, user } = res.data;
      loginSuccess(access_token, user);
      if (user.role === 'landlord') navigate('/landlord/dashboard');
      else navigate('/tenant/dashboard');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Invalid OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-8">
        <div className="text-center mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
            {step === 1 ? 'Create Your RoomVexa Account' : 'Verify Gmail & Mobile OTP'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {step === 1
              ? 'Join Meerut’s verified zero-brokerage community'
              : `Enter the 6-digit OTPs sent to ${form.email} & ${form.phone}`}
          </p>
        </div>

        {step === 1 ? (
          <>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => setRole('tenant')}
                className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                  role === 'tenant' ? 'border-indigo-600 bg-indigo-50/60' : 'border-slate-200'
                }`}
              >
                <UserCheck className={`w-6 h-6 mb-2 ${role === 'tenant' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <div className="font-heading font-bold text-sm text-slate-900">I want a Room</div>
                <div className="text-[11px] text-slate-500">Register as Tenant</div>
              </button>

              <button
                type="button"
                onClick={() => setRole('landlord')}
                className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                  role === 'landlord' ? 'border-emerald-600 bg-emerald-50/60' : 'border-slate-200'
                }`}
              >
                <Building2 className={`w-6 h-6 mb-2 ${role === 'landlord' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <div className="font-heading font-bold text-sm text-slate-900">I own a Property</div>
                <div className="text-[11px] text-slate-500">Register as Landlord</div>
              </button>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shivam Mishra"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Gmail Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="name@gmail.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mobile Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="+919837012345"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <span>{loading ? 'Sending OTPs...' : 'Send Verification OTP'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {devHint && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-mono">
                {devHint}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Gmail 6-Digit OTP</label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Enter Gmail OTP"
                value={otps.email_otp}
                onChange={(e) => setOtps({ ...otps, email_otp: e.target.value })}
                className="w-full px-4 py-2.5 text-center tracking-widest font-bold text-base rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mobile 6-Digit OTP</label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Enter Mobile OTP"
                value={otps.mobile_otp}
                onChange={(e) => setOtps({ ...otps, mobile_otp: e.target.value })}
                className="w-full px-4 py-2.5 text-center tracking-widest font-bold text-base rounded-xl border border-slate-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{loading ? 'Verifying...' : 'Verify & Complete Registration'}</span>
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-xs text-slate-500 hover:underline pt-1 cursor-pointer"
            >
              ← Change Email or Mobile Number
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500 mt-6">
          Already registered? <Link to="/login" className="font-bold text-indigo-600 hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
}