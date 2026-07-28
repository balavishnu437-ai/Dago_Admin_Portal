'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import {
  Map, Plus, Search, Filter, Edit3, Trash2, CheckCircle, Clock,
  DollarSign, Layers, Check, X, ShieldAlert, Store, Compass
} from 'lucide-react';
import DeliveryZoneMapDrawer, { PolygonPoint } from '@/components/DeliveryZoneMapDrawer';

interface DeliveryZone {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  name: string;
  startArea: string | null;
  endArea: string | null;
  coveredLocalities: string[];
  radius: number;
  deliveryCharge: number;
  minOrder: number;
  estimatedDeliveryTime: number;
  boundaryType: 'RADIUS' | 'POLYGON' | 'LOCALITIES' | 'PINCODES';
  polygonCoordinates: PolygonPoint[] | null;
  pincodes: string[];
  isActive: boolean;
  updatedAt: string;
}

interface RestaurantOption {
  id: string;
  name: string;
}

const SAMPLE_RESTAURANTS: RestaurantOption[] = [
  { id: 'res-1', name: "Domino's Pizza" },
  { id: 'res-2', name: 'A2B - Adyar Ananda Bhavan' },
  { id: 'res-3', name: 'KFC Fried Chicken' },
  { id: 'res-4', name: 'Bawarchi Biryani' },
];

const INITIAL_DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'dz-1',
    restaurantId: 'res-2',
    restaurantName: 'A2B - Adyar Ananda Bhavan',
    name: 'SRM University → Toll Plaza',
    startArea: 'SRM University',
    endArea: 'Toll Plaza',
    coveredLocalities: ['SRM Campus', 'Potheri', 'Abode Valley', 'Toll Plaza'],
    radius: 4.5,
    deliveryCharge: 25.0,
    minOrder: 150.0,
    estimatedDeliveryTime: 25,
    boundaryType: 'LOCALITIES',
    polygonCoordinates: null,
    pincodes: ['603203'],
    isActive: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'dz-2',
    restaurantId: 'res-2',
    restaurantName: 'A2B - Adyar Ananda Bhavan',
    name: 'Bypass Road → Bus Stand',
    startArea: 'Bypass Road',
    endArea: 'Bus Stand',
    coveredLocalities: ['Bypass Junction', 'Central Bus Stand', 'Railway Feeder Road'],
    radius: 5.0,
    deliveryCharge: 30.0,
    minOrder: 200.0,
    estimatedDeliveryTime: 30,
    boundaryType: 'RADIUS',
    polygonCoordinates: null,
    pincodes: ['624001'],
    isActive: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'dz-3',
    restaurantId: 'res-1',
    restaurantName: "Domino's Pizza",
    name: 'Anna Nagar Polygon Zone',
    startArea: 'Anna Nagar',
    endArea: 'Main Road',
    coveredLocalities: ['Anna Nagar East', 'Anna Nagar West', 'Roundtana'],
    radius: 6.0,
    deliveryCharge: 35.0,
    minOrder: 250.0,
    estimatedDeliveryTime: 30,
    boundaryType: 'POLYGON',
    polygonCoordinates: [
      { lat: 10.365, lng: 77.975 },
      { lat: 10.37, lng: 77.985 },
      { lat: 10.36, lng: 77.99 },
      { lat: 10.355, lng: 77.98 },
    ],
    pincodes: ['624003'],
    isActive: true,
    updatedAt: new Date().toISOString(),
  },
];

export default function DeliveryZonesPage() {
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(INITIAL_DELIVERY_ZONES);
  const [restaurants, setRestaurants] = useState<RestaurantOption[]>(SAMPLE_RESTAURANTS);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);

  // Form State
  const [formState, setFormState] = useState({
    restaurantId: 'res-2',
    name: '',
    startArea: '',
    endArea: '',
    coveredLocalities: '',
    radius: 5.0,
    deliveryCharge: 30.0,
    minOrder: 150.0,
    estimatedDeliveryTime: 30,
    boundaryType: 'RADIUS' as 'RADIUS' | 'POLYGON' | 'LOCALITIES' | 'PINCODES',
    polygonCoordinates: [] as PolygonPoint[],
    pincodes: '',
    isActive: true,
  });

  useEffect(() => {
    fetch('/api/v1/delivery-zones')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setDeliveryZones(data);
      })
      .catch(() => {});
  }, []);

  const filteredZones = deliveryZones.filter((zone) => {
    const matchesRestaurant = selectedRestaurantId === 'ALL' || zone.restaurantId === selectedRestaurantId;
    const matchesSearch =
      search === '' ||
      zone.name.toLowerCase().includes(search.toLowerCase()) ||
      (zone.restaurantName && zone.restaurantName.toLowerCase().includes(search.toLowerCase())) ||
      (zone.startArea && zone.startArea.toLowerCase().includes(search.toLowerCase())) ||
      (zone.endArea && zone.endArea.toLowerCase().includes(search.toLowerCase()));
    return matchesRestaurant && matchesSearch;
  });

  const totalZones = deliveryZones.length;
  const activeZones = deliveryZones.filter((z) => z.isActive).length;
  const polygonZones = deliveryZones.filter((z) => z.boundaryType === 'POLYGON').length;

  const handleOpenAdd = () => {
    setEditingZone(null);
    setFormState({
      restaurantId: restaurants[0]?.id || 'res-1',
      name: '',
      startArea: '',
      endArea: '',
      coveredLocalities: '',
      radius: 5.0,
      deliveryCharge: 30.0,
      minOrder: 150.0,
      estimatedDeliveryTime: 30,
      boundaryType: 'RADIUS',
      polygonCoordinates: [],
      pincodes: '',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (zone: DeliveryZone) => {
    setEditingZone(zone);
    setFormState({
      restaurantId: zone.restaurantId,
      name: zone.name,
      startArea: zone.startArea || '',
      endArea: zone.endArea || '',
      coveredLocalities: (zone.coveredLocalities || []).join(', '),
      radius: zone.radius || 5.0,
      deliveryCharge: zone.deliveryCharge || 30.0,
      minOrder: zone.minOrder || 0.0,
      estimatedDeliveryTime: zone.estimatedDeliveryTime || 30,
      boundaryType: zone.boundaryType || 'RADIUS',
      polygonCoordinates: zone.polygonCoordinates || [],
      pincodes: (zone.pincodes || []).join(', '),
      isActive: zone.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.restaurantId) return;

    const selectedRes = restaurants.find((r) => r.id === formState.restaurantId);

    const payload = {
      restaurantId: formState.restaurantId,
      name: formState.name,
      startArea: formState.startArea || null,
      endArea: formState.endArea || null,
      coveredLocalities: formState.coveredLocalities
        ? formState.coveredLocalities.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      radius: formState.radius,
      deliveryCharge: formState.deliveryCharge,
      minOrder: formState.minOrder,
      estimatedDeliveryTime: formState.estimatedDeliveryTime,
      boundaryType: formState.boundaryType,
      polygonCoordinates: formState.polygonCoordinates,
      pincodes: formState.pincodes
        ? formState.pincodes.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      isActive: formState.isActive,
    };

    if (editingZone) {
      setDeliveryZones((prev) =>
        prev.map((z) =>
          z.id === editingZone.id
            ? { ...z, ...payload, restaurantName: selectedRes?.name || z.restaurantName, updatedAt: new Date().toISOString() }
            : z
        )
      );
      fetch(`/api/v1/delivery-zones/${editingZone.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {});
    } else {
      const newZone: DeliveryZone = {
        id: `dz-${Date.now()}`,
        ...payload,
        restaurantName: selectedRes?.name || 'Restaurant',
        updatedAt: new Date().toISOString(),
      };
      setDeliveryZones((prev) => [newZone, ...prev]);
      fetch('/api/v1/delivery-zones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }
    setIsModalOpen(false);
  };

  const handleDeleteZone = (id: string) => {
    setDeliveryZones((prev) => prev.filter((z) => z.id !== id));
    fetch(`/api/v1/delivery-zones/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  return (
    <AppLayout pageTitle="Delivery Zones">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-orange-500/20 to-amber-500/20 border border-orange-500/30 text-orange-400">
                <Map size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Restaurant Delivery Zones</h1>
                <p className="text-sm text-slate-400">
                  Configure polygon boundaries, radius zones, and area-specific fees for restaurants
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-medium text-sm shadow-lg shadow-orange-500/20 transition-all"
          >
            <Plus size={18} />
            Add Delivery Zone
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Zones</span>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Layers size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{totalZones}</p>
            <p className="text-xs text-slate-500 mt-1">Configured delivery boundaries</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Zones</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <CheckCircle size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{activeZones}</p>
            <p className="text-xs text-emerald-400/80 mt-1">Live matching active</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Map Polygon Zones</span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <Compass size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{polygonZones}</p>
            <p className="text-xs text-purple-400/80 mt-1">Precision polygon boundaries</p>
          </div>
        </div>

        {/* Filter and Search */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search zone name, localities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700/80 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-orange-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Store size={16} className="text-slate-400" />
            <select
              value={selectedRestaurantId}
              onChange={(e) => setSelectedRestaurantId(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Delivery Zones Table */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-800/40 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Zone Name</th>
                  <th className="py-3.5 px-4">Restaurant</th>
                  <th className="py-3.5 px-4">Boundary Type</th>
                  <th className="py-3.5 px-4">Fee / Min Order</th>
                  <th className="py-3.5 px-4">Est. Time</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filteredZones.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      No delivery zones found for selected criteria.
                    </td>
                  </tr>
                ) : (
                  filteredZones.map((zone) => (
                    <tr key={zone.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-4 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <Map size={16} className="text-orange-400 shrink-0" />
                          <div>
                            <p className="text-white font-medium">{zone.name}</p>
                            {zone.startArea && zone.endArea && (
                              <p className="text-xs text-slate-400 font-normal">
                                {zone.startArea} → {zone.endArea}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-slate-300 font-medium">
                        {zone.restaurantName || 'Restaurant'}
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          {zone.boundaryType}
                          {zone.boundaryType === 'RADIUS' && ` (${zone.radius} km)`}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-slate-200">
                        <div className="font-semibold">₹{zone.deliveryCharge}</div>
                        <div className="text-xs text-slate-400">Min: ₹{zone.minOrder}</div>
                      </td>

                      <td className="py-4 px-4 text-slate-300">
                        <div className="flex items-center gap-1 text-xs">
                          <Clock size={12} className="text-amber-400" />
                          <span>{zone.estimatedDeliveryTime} mins</span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {zone.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-500 border border-slate-700">
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEdit(zone)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                            title="Edit Delivery Zone"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteZone(zone.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30"
                            title="Delete Zone"
                          >
                            <Trash2 size={14} />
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

      {/* Add / Edit Delivery Zone Drawer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-5 scrollbar-thin">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Map size={20} className="text-orange-400" />
                {editingZone ? 'Edit Delivery Zone' : 'Create Delivery Zone'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Restaurant *</label>
                  <select
                    value={formState.restaurantId}
                    onChange={(e) => setFormState({ ...formState, restaurantId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Zone Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SRM University → Toll Plaza"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Start Area (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. SRM University"
                    value={formState.startArea}
                    onChange={(e) => setFormState({ ...formState, startArea: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">End Area (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Toll Plaza"
                    value={formState.endArea}
                    onChange={(e) => setFormState({ ...formState, endArea: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Delivery Charge (₹)</label>
                  <input
                    type="number"
                    value={formState.deliveryCharge}
                    onChange={(e) => setFormState({ ...formState, deliveryCharge: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={formState.minOrder}
                    onChange={(e) => setFormState({ ...formState, minOrder: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Est. Delivery (mins)</label>
                  <input
                    type="number"
                    value={formState.estimatedDeliveryTime}
                    onChange={(e) => setFormState({ ...formState, estimatedDeliveryTime: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Boundary Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['RADIUS', 'POLYGON', 'LOCALITIES', 'PINCODES'] as const).map((bType) => (
                    <button
                      key={bType}
                      type="button"
                      onClick={() => setFormState({ ...formState, boundaryType: bType })}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        formState.boundaryType === bType
                          ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {bType}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Covered Localities (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. SRM Campus, Potheri, Abode Valley"
                  value={formState.coveredLocalities}
                  onChange={(e) => setFormState({ ...formState, coveredLocalities: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Interactive Map Drawer Component */}
              <DeliveryZoneMapDrawer
                boundaryType={formState.boundaryType}
                radiusKm={formState.radius}
                polygonPoints={formState.polygonCoordinates}
                onChangeRadius={(r) => setFormState({ ...formState, radius: r })}
                onChangePolygonPoints={(pts) => setFormState({ ...formState, polygonCoordinates: pts })}
              />

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-medium text-sm shadow-md shadow-orange-500/20"
                >
                  {editingZone ? 'Save Changes' : 'Create Delivery Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
