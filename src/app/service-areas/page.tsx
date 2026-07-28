'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import {
  MapPin, Plus, Search, Filter, Edit3, Trash2, Bell, CheckCircle, Clock,
  AlertTriangle, Send, RefreshCw, Layers, Check, X, ShieldAlert
} from 'lucide-react';

interface ServiceArea {
  id: string;
  state: string;
  district: string;
  city: string;
  area: string | null;
  pincode: string | null;
  status: 'ACTIVE' | 'COMING_SOON' | 'DISABLED';
  waitingUsersCount: number;
  updatedAt: string;
}

interface WaitingUser {
  id: string;
  phoneNumber: string;
  district: string;
  city: string;
  area: string;
  isNotified: boolean;
  createdAt: string;
}

const INITIAL_SERVICE_AREAS: ServiceArea[] = [
  {
    id: 'sa-1',
    state: 'Tamil Nadu',
    district: 'Dindigul',
    city: 'Dindigul',
    area: 'Central Dindigul',
    pincode: '624001',
    status: 'ACTIVE',
    waitingUsersCount: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sa-2',
    state: 'Tamil Nadu',
    district: 'Madurai',
    city: 'Madurai',
    area: 'Anna Nagar',
    pincode: '625020',
    status: 'ACTIVE',
    waitingUsersCount: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sa-3',
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    city: 'Coimbatore',
    area: 'RS Puram',
    pincode: '641002',
    status: 'COMING_SOON',
    waitingUsersCount: 42,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sa-4',
    state: 'Tamil Nadu',
    district: 'Tiruchirappalli',
    city: 'Trichy',
    area: 'Thillai Nagar',
    pincode: '620018',
    status: 'COMING_SOON',
    waitingUsersCount: 28,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sa-5',
    state: 'Tamil Nadu',
    district: 'Salem',
    city: 'Salem',
    area: 'Hasthampatti',
    pincode: '636007',
    status: 'DISABLED',
    waitingUsersCount: 15,
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_WAITING_USERS: WaitingUser[] = [
  { id: 'w-1', phoneNumber: '+919876543210', district: 'Coimbatore', city: 'Coimbatore', area: 'RS Puram', isNotified: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: 'w-2', phoneNumber: '+919876543211', district: 'Coimbatore', city: 'Coimbatore', area: 'Peelamedu', isNotified: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 'w-3', phoneNumber: '+919876543212', district: 'Trichy', city: 'Trichy', area: 'Thillai Nagar', isNotified: false, createdAt: new Date(Date.now() - 86400000).toISOString() },
];

export default function ServiceAreasPage() {
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>(INITIAL_SERVICE_AREAS);
  const [waitingUsers, setWaitingUsers] = useState<WaitingUser[]>(INITIAL_WAITING_USERS);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);
  const [isWaitingUsersModalOpen, setIsWaitingUsersModalOpen] = useState(false);
  const [notificationSuccess, setNotificationSuccess] = useState<string | null>(null);

  // Form State
  const [formState, setFormState] = useState({
    state: 'Tamil Nadu',
    district: '',
    city: '',
    area: '',
    pincode: '',
    status: 'ACTIVE' as 'ACTIVE' | 'COMING_SOON' | 'DISABLED',
  });

  // Fetch real data from backend API if available
  useEffect(() => {
    fetch('/api/v1/service-areas')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setServiceAreas(data);
      })
      .catch(() => {});

    fetch('/api/v1/service-areas/waiting-users')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setWaitingUsers(data);
      })
      .catch(() => {});
  }, []);

  const filteredAreas = serviceAreas.filter((item) => {
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    const matchesSearch =
      search === '' ||
      item.district.toLowerCase().includes(search.toLowerCase()) ||
      item.city.toLowerCase().includes(search.toLowerCase()) ||
      item.state.toLowerCase().includes(search.toLowerCase()) ||
      (item.area && item.area.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const totalAreas = serviceAreas.length;
  const activeAreas = serviceAreas.filter((a) => a.status === 'ACTIVE').length;
  const comingSoonAreas = serviceAreas.filter((a) => a.status === 'COMING_SOON').length;
  const totalWaiting = serviceAreas.reduce((acc, curr) => acc + (curr.waitingUsersCount || 0), 0);

  const handleOpenAdd = () => {
    setEditingArea(null);
    setFormState({
      state: 'Tamil Nadu',
      district: '',
      city: '',
      area: '',
      pincode: '',
      status: 'ACTIVE',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (area: ServiceArea) => {
    setEditingArea(area);
    setFormState({
      state: area.state,
      district: area.district,
      city: area.city,
      area: area.area || '',
      pincode: area.pincode || '',
      status: area.status,
    });
    setIsAddModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.district || !formState.city) return;

    if (editingArea) {
      setServiceAreas((prev) =>
        prev.map((a) =>
          a.id === editingArea.id
            ? { ...a, ...formState, updatedAt: new Date().toISOString() }
            : a
        )
      );
      fetch(`/api/v1/service-areas/${editingArea.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      }).catch(() => {});
    } else {
      const newArea: ServiceArea = {
        id: `sa-${Date.now()}`,
        ...formState,
        waitingUsersCount: 0,
        updatedAt: new Date().toISOString(),
      };
      setServiceAreas((prev) => [newArea, ...prev]);
      fetch('/api/v1/service-areas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      }).catch(() => {});
    }
    setIsAddModalOpen(false);
  };

  const handleToggleStatus = (id: string, newStatus: 'ACTIVE' | 'COMING_SOON' | 'DISABLED') => {
    setServiceAreas((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    fetch(`/api/v1/service-areas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    }).catch(() => {});
  };

  const handleSendLaunchNotification = (area: ServiceArea) => {
    setNotificationSuccess(`Broadcasted WhatsApp launch notification to ${area.waitingUsersCount || 12} waiting users in ${area.district}!`);
    setTimeout(() => setNotificationSuccess(null), 5000);

    fetch(`/api/v1/service-areas/${area.id}/notify`, {
      method: 'POST',
    }).catch(() => {});
  };

  return (
    <AppLayout pageTitle="Service Areas">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-orange-500/20 to-amber-500/20 border border-orange-500/30 text-orange-400">
                <MapPin size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Service Area Management</h1>
                <p className="text-sm text-slate-400">
                  Configure DaGo delivery cities, districts, and launch notification zones
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsWaitingUsersModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium transition-all"
            >
              <Bell size={16} className="text-amber-400" />
              Waiting Users ({totalWaiting})
            </button>

            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-medium text-sm shadow-lg shadow-orange-500/20 transition-all"
            >
              <Plus size={18} />
              Add Service Area
            </button>
          </div>
        </div>

        {notificationSuccess && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3 text-sm">
            <CheckCircle size={18} className="shrink-0" />
            <span>{notificationSuccess}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Areas</span>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Layers size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{totalAreas}</p>
            <p className="text-xs text-slate-500 mt-1">Configured service zones</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Services</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <CheckCircle size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{activeAreas}</p>
            <p className="text-xs text-emerald-400/80 mt-1">Live ordering enabled</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Coming Soon</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <Clock size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{comingSoonAreas}</p>
            <p className="text-xs text-amber-400/80 mt-1">Expansion pipeline</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Waiting Users</span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Bell size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{totalWaiting}</p>
            <p className="text-xs text-purple-400/80 mt-1">Requested WhatsApp notify</p>
          </div>
        </div>

        {/* Filter and Search */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search district, city, pincode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700/80 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-orange-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
            {['ALL', 'ACTIVE', 'COMING_SOON', 'DISABLED'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  filterStatus === status
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400 border border-slate-700/80'
                }`}
              >
                {status === 'ALL' ? 'All Status' : status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Service Areas Table */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">District / City</th>
                  <th className="py-3.5 px-4">State</th>
                  <th className="py-3.5 px-4">Area & Pincode</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Waiting Users</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filteredAreas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      No service areas found matching your query.
                    </td>
                  </tr>
                ) : (
                  filteredAreas.map((area) => (
                    <tr key={area.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-4 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-orange-400 shrink-0" />
                          <span>{area.district}</span>
                          <span className="text-xs text-slate-400 font-normal">({area.city})</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-slate-300">{area.state}</td>

                      <td className="py-4 px-4 text-slate-300">
                        <div>
                          <p className="font-medium text-slate-200">{area.area || 'All Areas'}</p>
                          <p className="text-xs text-slate-400">{area.pincode || 'All Pincodes'}</p>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {area.status === 'ACTIVE' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle size={12} /> Active
                          </span>
                        )}
                        {area.status === 'COMING_SOON' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <Clock size={12} /> Coming Soon
                          </span>
                        )}
                        {area.status === 'DISABLED' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            <AlertTriangle size={12} /> Disabled
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {area.waitingUsersCount > 0 ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            <Bell size={12} /> {area.waitingUsersCount} users
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">None</span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {area.status !== 'ACTIVE' && (
                            <button
                              onClick={() => handleToggleStatus(area.id, 'ACTIVE')}
                              className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium transition-all"
                              title="Mark Active"
                            >
                              Enable
                            </button>
                          )}

                          {area.status !== 'COMING_SOON' && (
                            <button
                              onClick={() => handleToggleStatus(area.id, 'COMING_SOON')}
                              className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium transition-all"
                              title="Mark Coming Soon"
                            >
                              Coming Soon
                            </button>
                          )}

                          {area.status === 'ACTIVE' && area.waitingUsersCount > 0 && (
                            <button
                              onClick={() => handleSendLaunchNotification(area)}
                              className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-medium transition-all flex items-center gap-1"
                              title="Send Launch WhatsApp Broadcast"
                            >
                              <Send size={12} /> Notify
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenEdit(area)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                            title="Edit Service Area"
                          >
                            <Edit3 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Service Area Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MapPin size={20} className="text-orange-400" />
                {editingArea ? 'Edit Service Area' : 'Add New Service Area'}
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formState.state}
                    onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dindigul"
                    value={formState.district}
                    onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dindigul"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Pincode (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 624001"
                    value={formState.pincode}
                    onChange={(e) => setFormState({ ...formState, pincode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Area Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Central Area / All Areas"
                  value={formState.area}
                  onChange={(e) => setFormState({ ...formState, area: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Service Status *</label>
                <select
                  value={formState.status}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      status: e.target.value as 'ACTIVE' | 'COMING_SOON' | 'DISABLED',
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                >
                  <option value="ACTIVE">Active (Live Ordering Allowed)</option>
                  <option value="COMING_SOON">Coming Soon (Show Launch Notice)</option>
                  <option value="DISABLED">Disabled (Service Offline)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-medium text-sm shadow-md shadow-orange-500/20"
                >
                  {editingArea ? 'Save Changes' : 'Create Service Area'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Waiting Users Modal */}
      {isWaitingUsersModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-2xl p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bell size={20} className="text-purple-400" />
                Launch Notification Requests
              </h2>
              <button
                onClick={() => setIsWaitingUsersModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-2">
              {waitingUsers.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No users waiting for notification yet.</p>
              ) : (
                waitingUsers.map((user) => (
                  <div
                    key={user.id}
                    className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{user.phoneNumber}</p>
                      <p className="text-xs text-slate-400">
                        {user.area}, {user.city} ({user.district})
                      </p>
                    </div>
                    <div>
                      {user.isNotified ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          Notified
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                          Waiting
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsWaitingUsersModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
