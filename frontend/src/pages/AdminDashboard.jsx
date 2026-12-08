import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Building2, Check, X } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function AdminDashboard() {
  const { showToast } = useApp();
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState({
    total_users: 0,
    total_landlords: 0,
    total_properties: 0,
    pending_approvals: 0,
  });

  const loadAdminData = async () => {
    try {
      const [statsRes, propsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/properties'),
      ]);
      setStats(statsRes.data);
      setProperties(propsRes.data);
    } catch {
      showToast('Please login with Admin credentials (admin@roomvexa.in)', 'error');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleModerate = async (code, status, isVerified) => {
    try {
      await api.patch(`/admin/properties/${code}/moderate?status=${status}&is_verified=${isVerified}`);
      showToast(`Property ${code} marked as ${status.toUpperCase()}!`);
      loadAdminData();
    } catch {
      showToast('Moderation update failed', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Admin Control Center</span>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900">
          RoomVexa Meerut Moderation Panel
        </h1>
      </div>

      {/* Live MySQL Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Properties', value: stats.total_properties, icon: Building2 },
          { label: 'Pending Approvals', value: stats.pending_approvals, icon: ShieldCheck },
          { label: 'Registered Landlords', value: stats.total_landlords, icon: Users },
          { label: 'Total Users', value: stats.total_users, icon: Users },
        ].map((stat) => (
          <div key={stat.label} className="bg-white p-5 rounded-2xl border border-slate-200">
            <stat.icon className="w-6 h-6 text-indigo-600 mb-2" />
            <div className="font-heading text-2xl font-extrabold text-slate-900">{stat.value}</div>
            <div className="text-xs text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-4">ID</th>
              <th className="p-4">Property</th>
              <th className="p-4">Locality</th>
              <th className="p-4">Rent</th>
              <th className="p-4">Status</th>
              <th className="p-4">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {properties.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-mono text-xs">{p.id}</td>
                <td className="p-4 font-semibold text-slate-900">{p.title}</td>
                <td className="p-4 text-slate-600">{p.locality}</td>
                <td className="p-4 font-bold">₹{p.rent.toLocaleString('en-IN')}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                    p.moderation_status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}>
                    {p.moderation_status.toUpperCase()}
                  </span>
                </td>
                <td className="p-4 flex items-center gap-2">
                  <button
                    onClick={() => handleModerate(p.id, 'approved', true)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve & Verify
                  </button>
                  <button
                    onClick={() => handleModerate(p.id, 'rejected', false)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}