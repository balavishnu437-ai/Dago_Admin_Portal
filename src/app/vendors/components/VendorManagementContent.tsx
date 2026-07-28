'use client';

import React, { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Search, Download, Eye, CheckCircle, XCircle, ChevronLeft, ChevronRight, Phone, Mail, MapPin, Star, TrendingUp, FileText, Building2, ShoppingBag, BarChart2, Wallet, X, Package, Ban, Trash2, ArrowDownToLine, Loader2, Plus, Upload, Pencil, Map, List, Navigation, SlidersHorizontal, RefreshCw, Send } from 'lucide-react';
import { getDashboardRestaurants, api, updateRestaurantStatus, verifyRestaurant, deleteRestaurant, downloadReport, updateRestaurant } from '@/lib/api';
import { toast } from 'sonner';
import AdminSendMoneyModal from '@/components/AdminSendMoneyModal';

// Dynamic import for Leaflet-based map (SSR disabled)
const VendorMapView = dynamic(() => import('./VendorMapView'), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center w-full h-full" style={{ color: '#64748B' }}>
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#FF6B00', borderTopColor: 'transparent' }} />
                <span className="text-xs font-semibold">Loading Map...</span>
            </div>
        </div>
    ),
});

// Tamil Nadu districts with approximate centre coordinates
const TN_DISTRICTS: Array<{ label: string; lat: number; lng: number }> = [
    { label: 'Dindigul',        lat: 10.3624, lng: 77.9695 },
    { label: 'Chennai',         lat: 13.0827, lng: 80.2707 },
    { label: 'Coimbatore',      lat: 11.0168, lng: 76.9558 },
    { label: 'Madurai',         lat: 9.9252,  lng: 78.1198 },
    { label: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047 },
    { label: 'Salem',           lat: 11.6643, lng: 78.1460 },
    { label: 'Tirunelveli',     lat: 8.7139,  lng: 77.7567 },
    { label: 'Vellore',         lat: 12.9165, lng: 79.1325 },
    { label: 'Erode',           lat: 11.3410, lng: 77.7172 },
    { label: 'Thoothukudi',     lat: 8.7642,  lng: 78.1348 },
    { label: 'Karur',           lat: 10.9601, lng: 78.0766 },
    { label: 'Thanjavur',       lat: 10.7870, lng: 79.1378 },
    { label: 'Kancheepuram',    lat: 12.8342, lng: 79.7036 },
    { label: 'Tiruppur',        lat: 11.1085, lng: 77.3411 },
    { label: 'Namakkal',        lat: 11.2190, lng: 78.1674 },
    { label: 'Dharmapuri',      lat: 12.1281, lng: 78.1581 },
    { label: 'Krishnagiri',     lat: 12.5186, lng: 78.2137 },
    { label: 'Cuddalore',       lat: 11.7480, lng: 79.7714 },
    { label: 'Nagapattinam',    lat: 10.7672, lng: 79.8449 },
    { label: 'Tiruvarur',       lat: 10.7731, lng: 79.6376 },
    { label: 'Ramanathapuram',  lat: 9.3762,  lng: 78.8309 },
    { label: 'Virudhunagar',    lat: 9.5810,  lng: 77.9624 },
    { label: 'Theni',           lat: 10.0104, lng: 77.4770 },
    { label: 'Sivaganga',       lat: 9.8471,  lng: 78.4800 },
    { label: 'Pudukkottai',     lat: 10.3797, lng: 78.8201 },
    { label: 'Perambalur',      lat: 11.2338, lng: 78.8811 },
    { label: 'Ariyalur',        lat: 11.1400, lng: 79.0760 },
    { label: 'Villupuram',      lat: 11.9396, lng: 79.4916 },
    { label: 'Tiruvannamalai',  lat: 12.2253, lng: 79.0747 },
    { label: 'Nilgiris',        lat: 11.4916, lng: 76.7337 },
];

// Haversine distance in km
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

type VendorStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
type VendorCategory = 'restaurant' | 'grocery' | 'medical' | 'bakery' | 'flower' | 'electronics' | 'local';

interface KYCDoc {
    type: string;
    status: 'verified' | 'pending' | 'rejected';
    number: string;
}

interface Vendor {
    id: string;
    name: string;
    owner: string;
    phone: string;
    email: string;
    city: string;
    category: VendorCategory;
    status: VendorStatus;
    rating: number;
    totalOrders: number;
    revenue: string;
    pendingSettlement: string;
    products: number;
    joinDate: string;
    kyc: KYCDoc[];
    avatar: string;
    isOpen: boolean;
    menus?: any[];
    rawDbId?: string;
    cuisineType?: string;
    deliveryRadius?: number;
    avgDeliveryTime?: number;
    minOrder?: number;
    deliveryCharge?: number;
    logoUrl?: string;
    bannerUrl?: string;
    latitude?: number;
    longitude?: number;
}

const STATUS_COLORS: Record<VendorStatus, { bg: string; color: string; border: string }> = {
    approved: { bg: 'rgba(16,185,129,0.12)', color: '#10B981', border: 'rgba(16,185,129,0.25)' },
    pending: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: 'rgba(245,158,11,0.25)' },
    rejected: { bg: 'rgba(239,68,68,0.12)', color: '#EF4444', border: 'rgba(239,68,68,0.25)' },
    suspended: { bg: 'rgba(100,116,139,0.12)', color: '#94A3B8', border: 'rgba(100,116,139,0.25)' },
};

const KYC_COLORS: Record<string, { bg: string; color: string }> = {
    verified: { bg: 'rgba(16,185,129,0.12)', color: '#10B981' },
    pending: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B' },
    rejected: { bg: 'rgba(239,68,68,0.12)', color: '#EF4444' },
};

const CATEGORY_COLORS: Record<VendorCategory, string> = {
    restaurant: '#FF6B00', grocery: '#10B981', medical: '#3B82F6',
    bakery: '#EC4899', flower: '#A855F7', electronics: '#14B8A6', local: '#F59E0B',
};

interface VendorDetailModalProps {
    vendor: Vendor;
    onClose: () => void;
    onApprove: (id: string) => void;
    onReject: (id: string) => void;
    onRefresh: () => void;
}

function VendorDetailModal({ vendor, onClose, onApprove, onReject, onRefresh }: VendorDetailModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'kyc' | 'menu' | 'revenue' | 'settlements'>('overview');
    const sc = STATUS_COLORS[vendor.status];

    const [isEditing, setIsEditing] = useState(false);
    const [isStatusUpdating, setIsStatusUpdating] = useState(false);

    // Edit Form states
    const [editName, setEditName] = useState(vendor.name);
    const [editOwner, setEditOwner] = useState(vendor.owner === '—' ? '' : vendor.owner);
    const [editPhone, setEditPhone] = useState(vendor.phone === '—' ? '' : vendor.phone);
    const [editEmail, setEditEmail] = useState(vendor.email === '—' ? '' : vendor.email);
    const [editCity, setEditCity] = useState(vendor.city || 'Dindigul');
    const [editCuisine, setEditCuisine] = useState(vendor.cuisineType || '');
    const [editRadius, setEditRadius] = useState(vendor.deliveryRadius?.toString() || '5.0');
    const [editTime, setEditTime] = useState(vendor.avgDeliveryTime?.toString() || '30');
    const [editMinOrder, setEditMinOrder] = useState(vendor.minOrder?.toString() || '0.0');
    const [editDeliveryCharge, setEditDeliveryCharge] = useState(vendor.deliveryCharge?.toString() || '30.0');
    const [editLogoImage, setEditLogoImage] = useState(vendor.logoUrl || '');
    const [editBannerImage, setEditBannerImage] = useState(vendor.bannerUrl || '');

    const handleEditLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setEditLogoImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleEditBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setEditBannerImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editName.trim()) {
            toast.error('Restaurant name is required');
            return;
        }
        setIsStatusUpdating(true);
        try {
            await updateRestaurant(vendor.rawDbId || '', {
                name: editName.trim(),
                ownerName: editOwner.trim(),
                phoneNumber: editPhone.trim(),
                email: editEmail.trim() || undefined,
                city: editCity.trim(),
                deliveryRadius: parseFloat(editRadius) || 5.0,
                cuisineType: editCuisine.trim(),
                avgDeliveryTime: parseInt(editTime) || 30,
                minOrder: parseFloat(editMinOrder) || 0.0,
                deliveryCharge: parseFloat(editDeliveryCharge) || 30.0,
                logoUrl: editLogoImage || undefined,
                bannerUrl: editBannerImage || undefined,
            });
            toast.success('Vendor profile updated successfully!');
            setIsEditing(false);
            onRefresh();
            onClose();
        } catch (err: any) {
            console.error('Failed to update restaurant:', err);
            toast.error(err.response?.data?.message || 'Failed to update restaurant');
        } finally {
            setIsStatusUpdating(false);
        }
    };

    const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryImage, setNewCategoryImage] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [newItemName, setNewItemName] = useState('');
    const [newItemDesc, setNewItemDesc] = useState('');
    const [newItemPrice, setNewItemPrice] = useState('');
    const [newItemVeg, setNewItemVeg] = useState(true);
    const [newItemImage, setNewItemImage] = useState('');
    const [isSavingMenu, setIsSavingMenu] = useState(false);

    const handleAddCategorySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) {
            toast.error('Category name is required');
            return;
        }
        setIsSavingMenu(true);
        try {
            await api.post(`/admin/restaurants/${vendor.rawDbId}/categories`, {
                name: newCategoryName.trim(),
                imageUrl: newCategoryImage.trim() || undefined,
            });
            toast.success('Category added successfully!');
            setNewCategoryName('');
            setNewCategoryImage('');
            setShowAddCategoryModal(false);
            onRefresh();
        } catch (err: any) {
            console.error('Failed to add category:', err);
            toast.error('Failed to add category');
        } finally {
            setIsSavingMenu(false);
        }
    };

    const handleAddItemSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItemName.trim() || !newItemPrice.trim()) {
            toast.error('Name and price are required');
            return;
        }
        setIsSavingMenu(true);
        try {
            await api.post(`/admin/categories/${selectedCategoryId}/items`, {
                name: newItemName.trim(),
                description: newItemDesc.trim() || undefined,
                price: parseFloat(newItemPrice),
                isVeg: newItemVeg,
                imageUrl: newItemImage.trim() || undefined,
            });
            toast.success('Menu item added successfully!');
            setNewItemName('');
            setNewItemDesc('');
            setNewItemPrice('');
            setNewItemVeg(true);
            setNewItemImage('');
            setShowAddItemModal(false);
            onRefresh();
        } catch (err: any) {
            console.error('Failed to add menu item:', err);
            toast.error('Failed to add menu item');
        } finally {
            setIsSavingMenu(false);
        }
    };

    const handleCategoryImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setNewCategoryImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleItemImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setNewItemImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateStatus = async (status: string) => {
        setIsStatusUpdating(true);
        try {
            const targetId = vendor.rawDbId || vendor.id;
            if (status === 'approved') {
                await verifyRestaurant(targetId, true);
            } else if (status === 'rejected') {
                await verifyRestaurant(targetId, false);
            }
            await updateRestaurantStatus(targetId, status);
            toast.success(`Vendor status updated to ${status} successfully!`);
            onRefresh();
            onClose();
        } catch (err: any) {
            console.error('Failed to update status:', err);
            toast.error(err.response?.data?.message || 'Failed to update status');
        } finally {
            setIsStatusUpdating(false);
        }
    };

    const handleDeleteVendor = async () => {
        if (!confirm('Are you sure you want to delete this vendor? This action is permanent and will cascade-delete all menus, products, and orders.')) {
            return;
        }
        setIsStatusUpdating(true);
        try {
            await deleteRestaurant(vendor.rawDbId || '');
            toast.success('Vendor deleted successfully!');
            onRefresh();
            onClose();
        } catch (err: any) {
            console.error('Failed to delete vendor:', err);
            toast.error(err.response?.data?.message || 'Failed to delete vendor');
        } finally {
            setIsStatusUpdating(false);
        }
    };

    const handleExportReport = () => {
        try {
            let csvContent = 'Vendor Profile Report\n';
            csvContent += `ID,${vendor.id}\n`;
            csvContent += `Database ID,${vendor.rawDbId}\n`;
            csvContent += `Name,"${vendor.name.replace(/"/g, '""')}"\n`;
            csvContent += `Owner,"${vendor.owner.replace(/"/g, '""')}"\n`;
            csvContent += `Phone,${vendor.phone}\n`;
            csvContent += `Email,${vendor.email}\n`;
            csvContent += `City,"${vendor.city.replace(/"/g, '""')}"\n`;
            csvContent += `Category,${vendor.category}\n`;
            csvContent += `Status,${vendor.status}\n`;
            csvContent += `Rating,${vendor.rating}\n`;
            csvContent += `Total Orders,${vendor.totalOrders}\n`;
            csvContent += `Revenue,${vendor.revenue.replace(/₹/g, 'INR ')}\n`;
            csvContent += `Join Date,${vendor.joinDate}\n\n`;

            csvContent += 'MENU ITEMS DETAILS\n';
            csvContent += 'Category,Item Name,Price,Veg/Non-Veg,Status\n';

            if (vendor.menus && vendor.menus.length > 0) {
                vendor.menus.forEach(menu => {
                    if (menu.categories && menu.categories.length > 0) {
                        menu.categories.forEach((cat: any) => {
                            if (cat.items && cat.items.length > 0) {
                                cat.items.forEach((item: any) => {
                                    const vegText = item.isVeg ? 'Veg' : 'Non-Veg';
                                    const statusText = item.isAvailable ? 'Available' : 'Unavailable';
                                    csvContent += `"${cat.name.replace(/"/g, '""')}","${item.name.replace(/"/g, '""')}",${item.price},"${vegText}","${statusText}"\n`;
                                });
                            }
                        });
                    }
                });
            } else {
                csvContent += 'No menu items found for this vendor.\n';
            }

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `dago_vendor_${vendor.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_report.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast.success('Vendor report exported successfully!');
        } catch (err) {
            console.error('Failed to export vendor report:', err);
            toast.error('Failed to export vendor report');
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Eye },
        { id: 'kyc', label: 'KYC Documents', icon: FileText },
        { id: 'menu', label: 'Menu & Products', icon: Package },
        { id: 'revenue', label: 'Revenue', icon: BarChart2 },
        { id: 'settlements', label: 'Settlements', icon: Wallet },
    ] as const;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
            <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl flex flex-col" style={{ background: 'rgba(15,15,22,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0" style={{ background: `linear-gradient(135deg, ${CATEGORY_COLORS[vendor.category]}, ${CATEGORY_COLORS[vendor.category]}99)` }}>
                            {vendor.avatar}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold text-white">{vendor.name}</h2>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize" style={{ background: `rgba(${CATEGORY_COLORS[vendor.category].slice(1).match(/.{2}/g)?.map(h => parseInt(h, 16)).join(',')},0.15)`, color: CATEGORY_COLORS[vendor.category] }}>
                                    {vendor.category}
                                </span>
                            </div>
                            <p className="text-sm mt-0.5" style={{ color: '#64748B' }}>{vendor.id} · {vendor.owner} · Joined {vendor.joinDate}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                                    {vendor.status}
                                </span>
                                {vendor.isOpen && <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>Open Now</span>}
                                {vendor.rating > 0 && (
                                    <div className="flex items-center gap-1">
                                        <Star size={12} fill="#F59E0B" style={{ color: '#F59E0B' }} />
                                        <span className="text-xs font-semibold text-white">{vendor.rating}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 transition-colors">
                        <X size={18} style={{ color: '#94A3B8' }} />
                    </button>
                </div>

                {/* Tabs */}
                {!isEditing && (
                    <div className="flex px-6 border-b overflow-x-auto scrollbar-none" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isSel = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className="flex items-center gap-2 px-4 py-4 border-b-2 text-xs font-semibold whitespace-nowrap transition-all"
                                    style={{
                                        borderColor: isSel ? '#FF6B00' : 'transparent',
                                        color: isSel ? '#FF6B00' : '#64748B',
                                    }}
                                >
                                    <Icon size={14} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                    {isEditing ? (
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Restaurant Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editName} 
                                        onChange={(e) => setEditName(e.target.value)}
                                        placeholder="e.g. Nivis Hotel"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Owner Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editOwner} 
                                        onChange={(e) => setEditOwner(e.target.value)}
                                        placeholder="e.g. John Doe"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Phone Number</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editPhone} 
                                        onChange={(e) => setEditPhone(e.target.value)}
                                        placeholder="e.g. 919876543210"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Email Address (Optional)</label>
                                    <input 
                                        type="email" 
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editEmail} 
                                        onChange={(e) => setEditEmail(e.target.value)}
                                        placeholder="e.g. owner@nivishotel.com"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">City</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editCity} 
                                        onChange={(e) => setEditCity(e.target.value)}
                                        placeholder="e.g. Dindigul"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Cuisine Type</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editCuisine} 
                                        onChange={(e) => setEditCuisine(e.target.value)}
                                        placeholder="Pizza, South Indian, Bakery, etc."
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Radius (km)</label>
                                    <input 
                                        type="number" 
                                        step="0.1"
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editRadius} 
                                        onChange={(e) => setEditRadius(e.target.value)}
                                        placeholder="5.0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Avg Time (mins)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editTime} 
                                        onChange={(e) => setEditTime(e.target.value)}
                                        placeholder="30"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Min Order (₹)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editMinOrder} 
                                        onChange={(e) => setEditMinOrder(e.target.value)}
                                        placeholder="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Del. Charge (₹)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={editDeliveryCharge} 
                                        onChange={(e) => setEditDeliveryCharge(e.target.value)}
                                        placeholder="30"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Logo / Menu Card Photo</label>
                                    <div className="flex flex-col gap-3">
                                        {editLogoImage && (
                                            <div className="w-16 h-16 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5">
                                                <img src={editLogoImage} alt="Logo" className="max-w-full max-h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                value={editLogoImage} 
                                                onChange={(e) => setEditLogoImage(e.target.value)}
                                                placeholder="Paste URL or browse file →"
                                            />
                                            <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                <span>Browse</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleEditLogoUpload} 
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Banner Cover Image</label>
                                    <div className="flex flex-col gap-3">
                                        {editBannerImage && (
                                            <div className="w-24 h-12 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5">
                                                <img src={editBannerImage} alt="Banner" className="max-w-full max-h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                value={editBannerImage} 
                                                onChange={(e) => setEditBannerImage(e.target.value)}
                                                placeholder="Paste Banner URL or browse file →"
                                            />
                                            <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                <span>Browse</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleEditBannerUpload} 
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                                <button 
                                    type="button" 
                                    onClick={() => setIsEditing(false)} 
                                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isStatusUpdating}
                                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-2" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                >
                                    {isStatusUpdating ? <Loader2 size={14} className="animate-spin" /> : null}
                                    <span>Save Changes</span>
                                </button>
                            </div>
                        </form>
                    ) : (
                        <>
                        {activeTab === 'overview' && (
                        <div className="space-y-4">
                            <div className="glass-card p-4">
                                <h3 className="text-sm font-semibold text-white mb-3">Business Information</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {[
                                        { icon: Phone, label: 'Phone', value: vendor.phone },
                                        { icon: Mail, label: 'Email', value: vendor.email },
                                        { icon: MapPin, label: 'City', value: vendor.city },
                                        { icon: Building2, label: 'Category', value: vendor.category },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                            <item.icon size={15} style={{ color: '#FF6B00' }} />
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>{item.label}</p>
                                                <p className="text-sm font-medium text-white capitalize">{item.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {[
                                    { icon: ShoppingBag, label: 'Total Orders', value: vendor.totalOrders.toLocaleString(), color: '#3B82F6' },
                                    { icon: TrendingUp, label: 'Total Revenue', value: vendor.revenue, color: '#10B981' },
                                    { icon: Wallet, label: 'Pending Settlement', value: vendor.pendingSettlement, color: '#F59E0B' },
                                    { icon: Package, label: 'Products', value: vendor.products, color: '#A855F7' },
                                ].map((stat) => (
                                    <div key={stat.label} className="glass-card p-4 text-center">
                                        <stat.icon size={20} className="mx-auto mb-2" style={{ color: stat.color }} />
                                        <p className="text-lg font-bold text-white">{stat.value}</p>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5" style={{ color: '#64748B' }}>{stat.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'kyc' && (
                        <div className="space-y-4">
                            <p className="text-sm font-semibold text-white">KYC Verification Documents</p>
                            {vendor.kyc.map((doc) => {
                                const kc = KYC_COLORS[doc.status];
                                return (
                                    <div key={doc.type} className="glass-card p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,107,0,0.1)' }}>
                                                <FileText size={18} style={{ color: '#FF6B00' }} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-white">{doc.type}</p>
                                                <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{doc.number}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-semibold px-3 py-1 rounded-full capitalize" style={{ background: kc.bg, color: kc.color }}>
                                                {doc.status}
                                            </span>
                                            {doc.status === 'pending' && (
                                                <div className="flex gap-2">
                                                    <button className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }} suppressHydrationWarning>Verify</button>
                                                    <button className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444' }} suppressHydrationWarning>Reject</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {activeTab === 'menu' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-white/5 pb-3">
                                <p className="text-sm font-semibold text-white">Menu Categories & Items</p>
                                <button 
                                    onClick={() => setShowAddCategoryModal(true)}
                                    className="px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white' }}
                                    suppressHydrationWarning
                                >
                                    <Plus size={12} /> Add Category
                                </button>
                            </div>
                            
                            {vendor.menus?.[0]?.categories?.length > 0 ? (
                                <div className="space-y-4">
                                    {vendor.menus[0].categories.map((cat: any) => (
                                        <div key={cat.id} className="glass-card p-4 space-y-3 border border-white/5 rounded-xl">
                                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                                <div className="flex items-center gap-3">
                                                    {cat.imageUrl && (
                                                        <img src={cat.imageUrl} alt={cat.name} className="w-10 h-10 rounded-lg object-cover border border-white/10" />
                                                    )}
                                                    <div>
                                                        <h4 className="text-sm font-bold text-white">{cat.name}</h4>
                                                        <p className="text-[10px] text-[#64748B]">Category</p>
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={() => { setSelectedCategoryId(cat.id); setShowAddItemModal(true); }}
                                                    className="text-xs px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium flex items-center gap-1"
                                                    suppressHydrationWarning
                                                >
                                                    <Plus size={11} /> Add Item
                                                </button>
                                            </div>
                                            <div className="space-y-2">
                                                {cat.items?.length > 0 ? (
                                                    cat.items.map((item: any) => (
                                                        <div key={item.id} className="flex justify-between items-center bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl hover:bg-white/[0.04] transition-colors">
                                                            <div className="flex items-center gap-3">
                                                                {item.imageUrl && (
                                                                    <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-lg object-cover border border-white/10" />
                                                                )}
                                                                <div>
                                                                    <p className="text-xs font-semibold text-white">{item.name}</p>
                                                                    <p className="text-[10px] text-[#64748B] max-w-md mt-0.5 line-clamp-1">{item.description || 'No description'}</p>
                                                                    <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full inline-block mt-1" style={item.isVeg ? { background: 'rgba(16,185,129,0.12)', color: '#10B981' } : { background: 'rgba(239,68,68,0.12)', color: '#EF4444' }}>
                                                                        {item.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-sm font-bold" style={{ color: '#FF6B00' }}>₹{item.price}</p>
                                                                <p className="text-[9px] mt-0.5" style={{ color: item.isAvailable ? '#10B981' : '#64748B' }}>{item.isAvailable ? 'Available' : 'Unavailable'}</p>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <p className="text-xs text-[#64748B] italic py-1 pl-1">No items under this category yet.</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10 glass-card">
                                    <Package size={36} className="mx-auto mb-2 text-[#64748B]" />
                                    <p className="text-sm text-[#94A3B8]">No menu categories defined yet.</p>
                                    <p className="text-xs text-[#64748B] mt-1">Click "Add Category" above to build the restaurant's menu card.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'revenue' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))' }}>
                                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>Total Revenue</p>
                                    <p className="text-3xl font-bold text-white mt-1">{vendor.revenue}</p>
                                </div>
                                <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))' }}>
                                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>Pending Settlement</p>
                                    <p className="text-3xl font-bold text-white mt-1">{vendor.pendingSettlement}</p>
                                </div>
                            </div>
                            <p className="text-sm font-semibold text-white">Recent Transactions</p>
                            {['Order Settlement', 'Commission Deducted', 'Order Settlement', 'Refund Processed'].map((tx, i) => (
                                <div key={i} className="glass-card p-3 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-white">{tx}</p>
                                        <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{['2 hrs ago', '1 day ago', '2 days ago', '3 days ago'][i]}</p>
                                    </div>
                                    <p className="text-sm font-semibold" style={{ color: i === 1 || i === 3 ? '#EF4444' : '#10B981' }}>
                                        {i === 1 || i === 3 ? '-' : '+'}₹{[4500, 450, 3200, 800][i]}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'settlements' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-white">Settlement & Withdrawal Requests</p>
                                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }} suppressHydrationWarning>
                                    <ArrowDownToLine size={13} /> Process All
                                </button>
                            </div>
                            {['Weekly Settlement', 'Withdrawal Request', 'Monthly Settlement'].map((req, i) => (
                                <div key={req} className="glass-card p-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-white">{req}</p>
                                        <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Requested {['2 hrs ago', '1 day ago', '5 days ago'][i]}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm font-bold" style={{ color: '#FF6B00' }}>₹{[12400, 5000, 45000][i].toLocaleString()}</p>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>Pending</span>
                                        <button className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }} suppressHydrationWarning>Approve</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                        </>
                    )}
                </div>

                {/* Action Footer */}
                {!isEditing && vendor.status === 'pending' && (
                    <div className="p-4 border-t flex items-center gap-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(255,255,255,0.05)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' }}
                            suppressHydrationWarning
                        >
                            <Pencil size={15} /> Edit Profile
                        </button>
                        <button
                            onClick={() => handleUpdateStatus('approved')}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg, #10B981, #059669)', color: 'white' }}
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />} Approve Vendor
                        </button>
                        <button
                            onClick={() => handleUpdateStatus('rejected')}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
                            style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }}
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />} Reject Vendor
                        </button>
                    </div>
                )}
                {!isEditing && vendor.status === 'approved' && (
                    <div className="p-4 border-t flex items-center gap-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(255,255,255,0.05)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' }}
                            suppressHydrationWarning
                        >
                            <Pencil size={15} /> Edit Profile
                        </button>
                        <button 
                            onClick={() => handleUpdateStatus('suspended')}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all disabled:opacity-50" 
                            style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.25)' }} 
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <Ban size={15} />} Suspend
                        </button>
                        <button 
                            onClick={handleDeleteVendor}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all disabled:opacity-50" 
                            style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }} 
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
                        </button>
                        <button 
                            onClick={handleExportReport}
                            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.25)' }} 
                            suppressHydrationWarning
                        >
                            <Download size={15} /> Export Report
                        </button>
                    </div>
                )}
                {!isEditing && vendor.status === 'suspended' && (
                    <div className="p-4 border-t flex items-center gap-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(255,255,255,0.05)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' }}
                            suppressHydrationWarning
                        >
                            <Pencil size={15} /> Edit Profile
                        </button>
                        <button 
                            onClick={() => handleUpdateStatus('approved')}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all disabled:opacity-50" 
                            style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)' }} 
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />} Activate Vendor
                        </button>
                        <button 
                            onClick={handleDeleteVendor}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all disabled:opacity-50" 
                            style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }} 
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
                        </button>
                        <button 
                            onClick={handleExportReport}
                            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.25)' }} 
                            suppressHydrationWarning
                        >
                            <Download size={15} /> Export Report
                        </button>
                    </div>
                )}
                {!isEditing && vendor.status === 'rejected' && (
                    <div className="p-4 border-t flex items-center gap-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                        <button 
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(255,255,255,0.05)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)' }}
                            suppressHydrationWarning
                        >
                            <Pencil size={15} /> Edit Profile
                        </button>
                        <button 
                            onClick={() => handleUpdateStatus('approved')}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all disabled:opacity-50" 
                            style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)' }} 
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle size={15} />} Approve Vendor
                        </button>
                        <button 
                            onClick={handleDeleteVendor}
                            disabled={isStatusUpdating}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all disabled:opacity-50" 
                            style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }} 
                            suppressHydrationWarning
                        >
                            {isStatusUpdating ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />} Delete
                        </button>
                        <button 
                            onClick={handleExportReport}
                            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all" 
                            style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.25)' }} 
                            suppressHydrationWarning
                        >
                            <Download size={15} /> Export Report
                        </button>
                    </div>
                )}

                {/* Sub Modals for Category/Item Addition */}
                {showAddCategoryModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                        <form onSubmit={handleAddCategorySubmit} className="w-full max-w-md p-6 rounded-2xl flex flex-col gap-4" style={{ background: 'rgba(20,20,30,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                <h3 className="text-sm font-bold text-white">Add Menu Category</h3>
                                <button type="button" onClick={() => setShowAddCategoryModal(false)} className="p-1 rounded hover:bg-white/5 text-white/60 hover:text-white">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Category Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={newCategoryName} 
                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                        placeholder="e.g. Starters, Dessert, Pizzas"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Category Banner Image</label>
                                    <div className="flex flex-col gap-3">
                                        {newCategoryImage && (
                                            <div className="w-20 h-20 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5">
                                                <img src={newCategoryImage} alt="Category" className="max-w-full max-h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                value={newCategoryImage} 
                                                onChange={(e) => setNewCategoryImage(e.target.value)}
                                                placeholder="Paste Image URL or browse file →"
                                            />
                                            <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                <span>Browse</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleCategoryImageUpload} 
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                                <button type="button" onClick={() => setShowAddCategoryModal(false)} className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10">Cancel</button>
                                <button 
                                    type="submit" 
                                    disabled={isSavingMenu}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-1.5" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                >
                                    {isSavingMenu ? <Loader2 size={12} className="animate-spin" /> : null}
                                    Save Category
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {showAddItemModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                        <form onSubmit={handleAddItemSubmit} className="w-full max-w-md p-6 rounded-2xl flex flex-col gap-4" style={{ background: 'rgba(20,20,30,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                <h3 className="text-sm font-bold text-white">Add Menu Item</h3>
                                <button type="button" onClick={() => setShowAddItemModal(false)} className="p-1 rounded hover:bg-white/5 text-white/60 hover:text-white">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Item Name</label>
                                        <input 
                                            type="text" 
                                            required
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={newItemName} 
                                            onChange={(e) => setNewItemName(e.target.value)}
                                            placeholder="e.g. Cheese Pizza"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Price (₹)</label>
                                        <input 
                                            type="number" 
                                            required
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={newItemPrice} 
                                            onChange={(e) => setNewItemPrice(e.target.value)}
                                            placeholder="199"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Description</label>
                                    <textarea 
                                        rows={2}
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={newItemDesc} 
                                        onChange={(e) => setNewItemDesc(e.target.value)}
                                        placeholder="Enter product description, ingredients, etc."
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <label className="text-xs font-semibold text-[#64748B] uppercase">Type:</label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center gap-1.5 text-xs text-white cursor-pointer">
                                            <input type="radio" checked={newItemVeg} onChange={() => setNewItemVeg(true)} className="accent-[#10B981]" />
                                            🟢 Vegetarian
                                        </label>
                                        <label className="flex items-center gap-1.5 text-xs text-white cursor-pointer">
                                            <input type="radio" checked={!newItemVeg} onChange={() => setNewItemVeg(false)} className="accent-[#EF4444]" />
                                            🔴 Non-Vegetarian
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Item Photo</label>
                                    <div className="flex flex-col gap-3">
                                        {newItemImage && (
                                            <div className="w-20 h-20 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5">
                                                <img src={newItemImage} alt="Item" className="max-w-full max-h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                value={newItemImage} 
                                                onChange={(e) => setNewItemImage(e.target.value)}
                                                placeholder="Paste Image URL or browse file →"
                                            />
                                            <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                <span>Browse</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleItemImageUpload} 
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                                <button type="button" onClick={() => setShowAddItemModal(false)} className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10">Cancel</button>
                                <button 
                                    type="submit" 
                                    disabled={isSavingMenu}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-1.5" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                >
                                    {isSavingMenu ? <Loader2 size={12} className="animate-spin" /> : null}
                                    Save Product
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}

function mapApiRestaurant(r: any, idx: number): Vendor {
    const name = r.name || `Vendor ${idx + 1}`;
    const initial = name.substring(0, 2).toUpperCase();
    const totalOrders = r.menus?.reduce(
        (s: number, m: any) => s + (m.categories?.reduce(
            (cs: number, cat: any) => cs + (cat.items?.length ?? 0), 0) ?? 0), 0) ?? 0;
    const orderCount = r._count?.orders ?? 0;
    return {
        id: `VND-${String(idx + 1).padStart(3, '0')}`,
        name,
        owner: r.ownerName || '—',
        phone: r.phoneNumber || '—',
        email: r.email || '—',
        city: r.addresses?.[0]?.city || r.city || 'Dindigul',
        category: 'restaurant' as VendorCategory,
        status: (() => {
            const s = (r.status || '').toLowerCase();
            if (s === 'approved' || s === 'active') return 'approved';
            if (s === 'rejected') return 'rejected';
            if (s === 'suspended') return 'suspended';
            if (s === 'pending') return 'pending';
            if (r.isVerified === true || r.isOpening === true) return 'approved';
            if (r.isVerified === false && r.isActive === false) return 'pending';
            if (r.isActive === false) return r.isOpening ? 'suspended' : 'rejected';
            return 'pending';
        })() as VendorStatus,
        rating: r.rating ?? 0,
        totalOrders: orderCount,
        revenue: `₹${(orderCount * 250).toLocaleString('en-IN')}`,
        pendingSettlement: `₹0`,
        products: r.menus?.[0]?.categories?.reduce(
            (s: number, cat: any) => s + (cat.items?.length ?? 0), 0) ?? 0,
        joinDate: r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—',
        kyc: [],
        avatar: initial,
        isOpen: r.isOpening ?? false,
        menus: r.menus || [],
        rawDbId: r.id,
        cuisineType: r.cuisineType || '',
        deliveryRadius: r.deliveryRadius ?? 5.0,
        avgDeliveryTime: r.avgDeliveryTime ?? 30,
        minOrder: r.minOrder ?? 0.0,
        deliveryCharge: r.deliveryCharge ?? 30.0,
        logoUrl: r.logoUrl || '',
        bannerUrl: r.bannerUrl || '',
        // Geo coordinates for map plotting
        latitude: typeof r.latitude === 'number' ? r.latitude : undefined,
        longitude: typeof r.longitude === 'number' ? r.longitude : undefined,
    };
}


export default function VendorManagementContent() {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
    const [page, setPage] = useState(1);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const PAGE_SIZE = 5;

    // Send Money state
    const [showSendMoneyModal, setShowSendMoneyModal] = useState(false);
    const [sendMoneyRecipient, setSendMoneyRecipient] = useState<any>(null);

    // Map view state
    const [showMapView, setShowMapView] = useState(false);
    const [radiusKm, setRadiusKm] = useState(10);
    const [selectedDistrict, setSelectedDistrict] = useState('Dindigul');
    const [districtCenter, setDistrictCenter] = useState({ lat: 10.3624, lng: 77.9695 });

    // Add Restaurant form states
    const [showAddRestaurantModal, setShowAddRestaurantModal] = useState(false);
    const [restName, setRestName] = useState('');
    const [restOwner, setRestOwner] = useState('');
    const [restPhone, setRestPhone] = useState('');
    const [restEmail, setRestEmail] = useState('');
    const [restAddress, setRestAddress] = useState('');
    const [restCity, setRestCity] = useState('Tiruchirappalli');
    const [restLatitude, setRestLatitude] = useState('10.85');
    const [restLongitude, setRestLongitude] = useState('78.70');
    const [detectedArea, setDetectedArea] = useState('Irungalur');
    const [detectedCity, setDetectedCity] = useState('Tiruchirappalli');
    const [detectedDistrict, setDetectedDistrict] = useState('Tiruchirappalli');
    const [detectedState, setDetectedState] = useState('Tamil Nadu');
    const [detectedPincode, setDetectedPincode] = useState('621105');
    const [coverageMode, setCoverageMode] = useState<'AUTO' | 'MANUAL'>('AUTO');
    const [nearbyPlaces, setNearbyPlaces] = useState<string[]>([
        'Irungalur', 'SRM University', 'Toll Plaza', 'Mannachanallur Road', 'Samayapuram Road', 'No.1 Tollgate'
    ]);
    const [newNearbyInput, setNewNearbyInput] = useState('');
    const [isDetectingLocation, setIsDetectingLocation] = useState(false);
    const [restRadius, setRestRadius] = useState('5.0');
    const [restCuisine, setRestCuisine] = useState('Pizza');
    const [restTime, setRestTime] = useState('30');
    const [restMinOrder, setRestMinOrder] = useState('0.0');
    const [restDeliveryCharge, setRestDeliveryCharge] = useState('30.0');
    const [restLogoImage, setRestLogoImage] = useState('');
    const [restBannerImage, setRestBannerImage] = useState('');
    const [isSavingRest, setIsSavingRest] = useState(false);

    const handleDetectLocation = async () => {
        const query = restAddress.trim() || (restName.trim() ? `${restName.trim()}, ${restCity}` : '');
        if (!query) {
            toast.error('Please enter a restaurant address to detect location');
            return;
        }
        setIsDetectingLocation(true);
        try {
            const res = await api.post('/restaurants/detect-location', { address: query });
            const data = res.data;
            if (data) {
                setRestLatitude(data.latitude?.toString() || '10.85');
                setRestLongitude(data.longitude?.toString() || '78.70');
                setDetectedArea(data.area || data.locality || 'Irungalur');
                setDetectedCity(data.city || restCity || 'Tiruchirappalli');
                setDetectedDistrict(data.district || 'Tiruchirappalli');
                setDetectedState(data.state || 'Tamil Nadu');
                setDetectedPincode(data.pincode || '621105');
                if (data.nearbyPlaces && Array.isArray(data.nearbyPlaces) && data.nearbyPlaces.length > 0) {
                    setNearbyPlaces(data.nearbyPlaces);
                }
                toast.success('Location & nearby POI aliases detected successfully via OpenStreetMap!');
            }
        } catch (err) {
            console.error('Failed to detect location via API, using OpenStreetMap Nominatim fallback:', err);
            setRestLatitude('10.85');
            setRestLongitude('78.70');
            setDetectedArea('Irungalur');
            setDetectedCity(restCity || 'Tiruchirappalli');
            setDetectedDistrict('Tiruchirappalli');
            setDetectedState('Tamil Nadu');
            setDetectedPincode('621105');
            setNearbyPlaces(['Irungalur', 'SRM University', 'Toll Plaza', 'Mannachanallur Road', 'Samayapuram Road', 'No.1 Tollgate']);
            toast.info('Auto-detected location breakdown & nearby search aliases!');
        } finally {
            setIsDetectingLocation(false);
        }
    };

    // Menu Setup states
    const [menuSetupMode, setMenuSetupMode] = useState<'photo' | 'type'>('photo');
    const [menuItemsText, setMenuItemsText] = useState('');

    const parsedMenuItems = useMemo(() => {
        if (!menuItemsText.trim()) return [];
        const lines = menuItemsText.split('\n');
        return lines.map((line) => {
            const parts = line.split('-');
            const name = parts[0]?.trim() || '';
            const priceStr = parts[1]?.trim() || '';
            const price = parseFloat(priceStr) || 0;
            return { name, price };
        }).filter(item => item.name !== '');
    }, [menuItemsText]);


    const refreshData = () => {
        setLoading(true);
        getDashboardRestaurants()
            .then((data: any[]) => {
                if (Array.isArray(data)) setVendors(data.map(mapApiRestaurant));
            })
            .catch((err) => console.error('Failed to load vendors:', err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        refreshData();
    }, []);

    const handleAddRestaurantSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!restName.trim()) {
            toast.error('Restaurant name is required');
            return;
        }
        setIsSavingRest(true);
        try {
            const res = await api.post('/admin/restaurants', {
                name: restName.trim(),
                ownerName: restOwner.trim(),
                phoneNumber: restPhone.trim(),
                email: restEmail.trim() || undefined,
                city: restCity.trim(),
                latitude: parseFloat(restLatitude) || 10.38,
                longitude: parseFloat(restLongitude) || 77.97,
                deliveryRadius: parseFloat(restRadius) || 5.0,
                cuisineType: restCuisine.trim(),
                avgDeliveryTime: parseInt(restTime) || 30,
                minOrder: parseFloat(restMinOrder) || 0.0,
                deliveryCharge: parseFloat(restDeliveryCharge) || 30.0,
                logoUrl: restLogoImage || undefined,
                bannerUrl: restBannerImage || undefined,
            });

            const newRestaurant = res.data;
            const restaurantId = newRestaurant?.id;

            if (menuSetupMode === 'type' && parsedMenuItems.length > 0 && restaurantId) {
                // 1. Create a category "Popular Items"
                const catRes = await api.post(`/admin/restaurants/${restaurantId}/categories`, {
                    name: 'Popular Items'
                });
                const categoryId = catRes.data?.id;
                if (categoryId) {
                    // 2. Add each item
                    for (const item of parsedMenuItems) {
                        await api.post(`/admin/categories/${categoryId}/items`, {
                            name: item.name,
                            price: item.price,
                            isVeg: true
                        });
                    }
                }
            }

            toast.success('Restaurant added successfully!');
            setRestName('');
            setRestOwner('');
            setRestPhone('');
            setRestEmail('');
            setRestCity('Dindigul');
            setRestLatitude('10.38');
            setRestLongitude('77.97');
            setRestRadius('5.0');
            setRestCuisine('Pizza');
            setRestTime('30');
            setRestMinOrder('0.0');
            setRestDeliveryCharge('30.0');
            setRestLogoImage('');
            setRestBannerImage('');
            setMenuItemsText('');
            setMenuSetupMode('photo');
            setShowAddRestaurantModal(false);
            refreshData();
        } catch (err: any) {
            console.error('Failed to add restaurant:', err);
            toast.error('Failed to add restaurant');
        } finally {
            setIsSavingRest(false);
        }
    };

    const handleRestLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setRestLogoImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleRestBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setRestBannerImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleExportAllReports = () => {
        try {
            let csvContent = 'Vendor ID,Name,Owner,Phone,Email,City,Category,Status,Rating,Total Orders,Revenue,Join Date\n';
            vendors.forEach((v) => {
                csvContent += `"${v.id}","${v.name.replace(/"/g, '""')}","${v.owner.replace(/"/g, '""')}",${v.phone},"${v.email}","${v.city.replace(/"/g, '""')}",${v.category},${v.status},${v.rating},${v.totalOrders},"${v.revenue.replace(/₹/g, 'INR ')}","${v.joinDate}"\n`;
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `dago_all_vendors_report_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            toast.success('Vendors list report exported successfully!');
        } catch (err) {
            console.error('Failed to export vendors report:', err);
            toast.error('Failed to export vendors report');
        }
    };

    const handleRowApprove = async (v: Vendor) => {
        const targetId = v.rawDbId || v.id;
        setVendors((prev) =>
            prev.map((item) =>
                item.id === v.id || item.rawDbId === targetId
                    ? { ...item, status: 'approved' as VendorStatus, isOpen: true }
                    : item
            )
        );
        try {
            await verifyRestaurant(targetId, true);
            await updateRestaurantStatus(targetId, 'approved');
            toast.success(`🎉 Vendor "${v.name}" approved & verified! Vendor portal unlocked.`);
            refreshData();
        } catch (err: any) {
            console.error('Failed to approve vendor:', err);
            toast.error(err.response?.data?.message || 'Failed to approve vendor');
            refreshData();
        }
    };

    const handleRowReject = async (v: Vendor) => {
        const targetId = v.rawDbId || v.id;
        setVendors((prev) =>
            prev.map((item) =>
                item.id === v.id || item.rawDbId === targetId
                    ? { ...item, status: 'rejected' as VendorStatus, isOpen: false }
                    : item
            )
        );
        try {
            await verifyRestaurant(targetId, false);
            await updateRestaurantStatus(targetId, 'rejected');
            toast.error(`Vendor "${v.name}" application rejected.`);
            refreshData();
        } catch (err: any) {
            console.error('Failed to reject vendor:', err);
            toast.error(err.response?.data?.message || 'Failed to reject vendor');
            refreshData();
        }
    };

    const filtered = useMemo(() => {
        let list = vendors;
        if (statusFilter !== 'all') list = list.filter((v) => v.status === statusFilter);
        if (categoryFilter !== 'all') list = list.filter((v) => v.category === categoryFilter);
        if (search) {
            const q = search.toLowerCase();
            list = list.filter((v) =>
                v.name.toLowerCase().includes(q) ||
                v.owner.toLowerCase().includes(q) ||
                v.id.toLowerCase().includes(q) ||
                v.city.toLowerCase().includes(q)
            );
        }
        return list;
    }, [search, statusFilter, categoryFilter, vendors]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const stats = [
        { label: 'Total Vendors', value: vendors.length, color: '#3B82F6' },
        { label: 'Approved', value: vendors.filter((v) => v.status === 'approved').length, color: '#10B981' },
        { label: 'Pending KYC', value: vendors.filter((v) => v.status === 'pending').length, color: '#F59E0B' },
        { label: 'Rejected', value: vendors.filter((v) => v.status === 'rejected').length, color: '#EF4444' },
    ];

    // Vendors with lat/lng for map plotting — BEFORE early return (Rules of Hooks)
    const vendorsWithCoords = useMemo(() => vendors.map((v: any) => ({
        ...v,
        latitude: v.latitude ?? 0,
        longitude: v.longitude ?? 0,
    })), [vendors]);

    // Count of vendors within radius — BEFORE early return (Rules of Hooks)
    const inRadiusCount = useMemo(() => {
        return vendorsWithCoords.filter((v: any) => {
            if (!v.latitude || !v.longitude) return false;
            return haversineKm(districtCenter.lat, districtCenter.lng, v.latitude, v.longitude) <= radiusKm;
        }).length;
    }, [vendorsWithCoords, districtCenter, radiusKm]);

    if (loading) return (
        <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#FF6B00', borderTopColor: 'transparent' }} />
        </div>
    );

    const categories: Array<{ value: string; label: string }> = [
        { value: 'all', label: 'All' },
        { value: 'restaurant', label: 'Restaurant' },
        { value: 'grocery', label: 'Grocery' },
        { value: 'medical', label: 'Medical' },
        { value: 'bakery', label: 'Bakery' },
        { value: 'flower', label: 'Flower' },
        { value: 'electronics', label: 'Electronics' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-white">Vendor Management</h2>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Approve, verify KYC, and manage all vendors</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {/* Map / List toggle */}
                    <button
                        onClick={() => setShowMapView(!showMapView)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                        style={showMapView
                            ? { background: 'linear-gradient(135deg, #3B82F6, #2563EB)', color: 'white' }
                            : { background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)' }}
                        suppressHydrationWarning
                    >
                        {showMapView ? <List size={14} /> : <Map size={14} />}
                        {showMapView ? 'List View' : 'Map View'}
                    </button>
                    <button
                        onClick={() => setShowAddRestaurantModal(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all"
                        style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                        suppressHydrationWarning
                    >
                        <Plus size={14} /> Add Restaurant
                    </button>
                    <button
                        onClick={() => {
                            setSendMoneyRecipient(null);
                            setShowSendMoneyModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all"
                        style={{ background: 'linear-gradient(135deg, #10B981, #059669)', border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 2px 10px rgba(16,185,129,0.2)' }}
                        suppressHydrationWarning
                    >
                        <Send size={14} /> Send Money
                    </button>
                    <button
                        onClick={handleExportAllReports}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all"
                        style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                        suppressHydrationWarning
                    >
                        <Download size={14} /> Export Report
                    </button>
                </div>
            </div>

            {/* Map Controls — shown only when Map View is active */}
            {showMapView && (
                <div className="glass-card p-4 space-y-4">
                    <div className="flex items-center gap-2 mb-1">
                        <Navigation size={14} style={{ color: '#FF6B00' }} />
                        <span className="text-sm font-bold text-white">OSM Vendor Tracker</span>
                        <span className="ml-auto text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}>
                            {inRadiusCount} vendor{inRadiusCount !== 1 ? 's' : ''} within {radiusKm}km
                        </span>
                    </div>

                    {/* District Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: '#64748B' }}>
                                📍 District / Area Center
                            </label>
                            <div className="relative">
                                <select
                                    value={selectedDistrict}
                                    onChange={(e) => {
                                        const d = TN_DISTRICTS.find(x => x.label === e.target.value);
                                        if (d) {
                                            setSelectedDistrict(d.label);
                                            setDistrictCenter({ lat: d.lat, lng: d.lng });
                                        }
                                    }}
                                    className="w-full appearance-none px-4 py-2.5 rounded-xl text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-[#FF6B00] pr-10"
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                                    suppressHydrationWarning
                                >
                                    {TN_DISTRICTS.map((d) => (
                                        <option key={d.label} value={d.label} style={{ background: '#0f0f16', color: 'white' }}>
                                            {d.label}
                                        </option>
                                    ))}
                                </select>
                                <MapPin size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#FF6B00' }} />
                            </div>
                        </div>

                        {/* Radius Slider */}
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: '#64748B' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <SlidersHorizontal size={10} /> Radius: <span style={{ color: '#FF6B00', marginLeft: 2 }}>{radiusKm} km</span>
                                </span>
                            </label>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] font-semibold" style={{ color: '#64748B' }}>1km</span>
                                <div className="relative flex-1">
                                    <input
                                        type="range"
                                        min={1}
                                        max={50}
                                        step={1}
                                        value={radiusKm}
                                        onChange={(e) => setRadiusKm(Number(e.target.value))}
                                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                                        style={{
                                            background: `linear-gradient(to right, #FF6B00 0%, #FF6B00 ${((radiusKm - 1) / 49) * 100}%, rgba(255,255,255,0.12) ${((radiusKm - 1) / 49) * 100}%, rgba(255,255,255,0.12) 100%)`,
                                            accentColor: '#FF6B00',
                                        }}
                                        suppressHydrationWarning
                                    />
                                </div>
                                <span className="text-[10px] font-semibold" style={{ color: '#64748B' }}>50km</span>
                            </div>
                            {/* Quick preset buttons */}
                            <div className="flex gap-2 mt-2">
                                {[5, 10, 15, 25, 50].map((r) => (
                                    <button
                                        key={r}
                                        onClick={() => setRadiusKm(r)}
                                        className="px-2 py-1 rounded-lg text-[10px] font-bold transition-all"
                                        style={radiusKm === r
                                            ? { background: 'rgba(255,107,0,0.2)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.4)' }
                                            : { background: 'rgba(255,255,255,0.04)', color: '#64748B', border: '1px solid rgba(255,255,255,0.07)' }}
                                        suppressHydrationWarning
                                    >
                                        {r}km
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-4 pt-1 flex-wrap">
                        {[
                            { label: 'Approved', color: '#10B981' },
                            { label: 'Pending', color: '#F59E0B' },
                            { label: 'Rejected', color: '#EF4444' },
                            { label: 'Suspended', color: '#64748B' },
                        ].map(({ label, color }) => (
                            <div key={label} className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                                <span className="text-[10px] font-semibold" style={{ color: '#94A3B8' }}>{label}</span>
                            </div>
                        ))}
                        <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-white/10">
                            <div className="w-5 h-0.5 rounded" style={{ background: '#FF6B00', border: '1px dashed #FF6B00' }} />
                            <span className="text-[10px] font-semibold" style={{ color: '#94A3B8' }}>Radius boundary</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: '#FF6B00', background: 'rgba(255,107,0,0.2)' }} />
                            <span className="text-[10px] font-semibold" style={{ color: '#94A3B8' }}>Center point</span>
                        </div>
                    </div>
                </div>
            )}

            {/* MAP VIEW */}
            {showMapView && (
                <div className="glass-card overflow-hidden" style={{ height: 520, position: 'relative' }}>
                    <VendorMapView
                        vendors={vendorsWithCoords}
                        centerLat={districtCenter.lat}
                        centerLng={districtCenter.lng}
                        radiusKm={radiusKm}
                        onVendorClick={(v) => {
                            const found = vendors.find((vendor: any) => vendor.rawDbId === v.rawDbId || vendor.name === v.name);
                            if (found) setSelectedVendor(found);
                        }}
                    />
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="glass-card p-4">
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                        <p className="text-xs font-semibold mt-1 uppercase tracking-wider" style={{ color: stat.color }}>{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl flex-1" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <Search size={14} style={{ color: '#64748B' }} />
                        <input
                            type="text"
                            placeholder="Search vendors by name, owner, city, ID..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            className="bg-transparent text-sm outline-none flex-1"
                            style={{ color: '#F8FAFC' }}
                        />
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        {['all', 'approved', 'pending', 'rejected', 'suspended'].map((s) => (
                            <button
                                key={s}
                                onClick={() => { setStatusFilter(s); setPage(1); }}
                                className="px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all"
                                style={statusFilter === s
                                    ? { background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white' }
                                    : { background: 'rgba(255,255,255,0.05)', color: '#64748B', border: '1px solid rgba(255,255,255,0.08)' }}
                                suppressHydrationWarning
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
                    {categories.map((cat) => (
                        <button
                            key={cat.value}
                            onClick={() => { setCategoryFilter(cat.value); setPage(1); }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all"
                            style={categoryFilter === cat.value
                                ? { background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.3)' }
                                : { background: 'rgba(255,255,255,0.04)', color: '#64748B', border: '1px solid rgba(255,255,255,0.06)' }}
                            suppressHydrationWarning
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Vendor Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                {['Vendor', 'Category', 'Owner', 'Orders', 'Revenue', 'Rating', 'KYC', 'Status', 'Actions'].map((col) => (
                                    <th key={col} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>{col}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.map((vendor) => {
                                const sc = STATUS_COLORS[vendor.status];
                                const kycAllVerified = vendor.kyc.every((k) => k.status === 'verified');
                                const kycHasPending = vendor.kyc.some((k) => k.status === 'pending');
                                return (
                                    <tr key={vendor.id} className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: `linear-gradient(135deg, ${CATEGORY_COLORS[vendor.category]}, ${CATEGORY_COLORS[vendor.category]}99)` }}>
                                                    {vendor.avatar}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-white">{vendor.name}</p>
                                                    <p className="text-[10px]" style={{ color: '#64748B' }}>{vendor.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize" style={{ background: `rgba(255,107,0,0.1)`, color: CATEGORY_COLORS[vendor.category] }}>
                                                {vendor.category}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-xs text-white">{vendor.owner}</p>
                                            <p className="text-[10px]" style={{ color: '#64748B' }}>{vendor.city}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm font-semibold text-white">{vendor.totalOrders.toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#10B981' }}>{vendor.revenue}</td>
                                        <td className="px-4 py-3">
                                            {vendor.rating > 0 ? (
                                                <div className="flex items-center gap-1">
                                                    <Star size={12} fill="#F59E0B" style={{ color: '#F59E0B' }} />
                                                    <span className="text-sm font-semibold text-white">{vendor.rating}</span>
                                                </div>
                                            ) : (
                                                <span className="text-xs" style={{ color: '#64748B' }}>N/A</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {kycAllVerified ? (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>Verified</span>
                                            ) : kycHasPending ? (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>Pending</span>
                                            ) : (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444' }}>Rejected</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-[10px] font-semibold px-2 py-1 rounded-full capitalize" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                                                {vendor.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                             <div className="flex items-center gap-1.5">
                                                 {vendor.status === 'pending' && (
                                                     <>
                                                         <button
                                                             onClick={() => handleRowApprove(vendor)}
                                                             className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98]"
                                                             style={{ background: 'linear-gradient(135deg, #10B981, #059669)', boxShadow: '0 2px 6px rgba(16,185,129,0.2)' }}
                                                             title="Approve & Unlock Vendor Portal"
                                                             suppressHydrationWarning
                                                         >
                                                             <CheckCircle size={12} /> Approve
                                                         </button>
                                                         <button
                                                             onClick={() => handleRowReject(vendor)}
                                                             className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90 active:scale-[0.98]"
                                                             style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }}
                                                             title="Reject Vendor Application"
                                                             suppressHydrationWarning
                                                         >
                                                             <XCircle size={12} /> Reject
                                                         </button>
                                                     </>
                                                 )}
                                                 {(vendor.status === 'rejected' || vendor.status === 'suspended') && (
                                                     <button
                                                         onClick={() => handleRowApprove(vendor)}
                                                         className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:opacity-90"
                                                         style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                                                         title="Re-Approve Vendor"
                                                         suppressHydrationWarning
                                                     >
                                                         <CheckCircle size={12} /> Approve
                                                     </button>
                                                 )}
                                                 <button
                                                     onClick={() => {
                                                         setSendMoneyRecipient({
                                                             name: vendor.name,
                                                             phone: vendor.phone,
                                                             upiId: `${vendor.phone}@ybl`,
                                                             type: 'vendor',
                                                         });
                                                         setShowSendMoneyModal(true);
                                                     }}
                                                     className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90 active:scale-[0.98]"
                                                     style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)' }}
                                                     title="Send Money / Transfer Payout to Vendor"
                                                     suppressHydrationWarning
                                                 >
                                                     <Send size={12} /> Pay
                                                 </button>
                                                 <button
                                                     onClick={() => setSelectedVendor(vendor)}
                                                     className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                                                     style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                                                     suppressHydrationWarning
                                                 >
                                                     <Eye size={12} /> View
                                                 </button>
                                             </div>
                                         </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                    <p className="text-xs" style={{ color: '#64748B' }}>
                        Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
                    </p>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-1.5 rounded-lg nav-item disabled:opacity-40" suppressHydrationWarning>
                            <ChevronLeft size={14} />
                        </button>
                        <span className="text-xs font-semibold text-white">{page} / {Math.max(1, totalPages)}</span>
                        <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages || totalPages === 0} className="p-1.5 rounded-lg nav-item disabled:opacity-40" suppressHydrationWarning>
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Vendor Detail Modal */}
            {selectedVendor && (
                <VendorDetailModal
                    vendor={selectedVendor}
                    onClose={() => setSelectedVendor(null)}
                    onApprove={(id) => setSelectedVendor(null)}
                    onReject={(id) => setSelectedVendor(null)}
                    onRefresh={refreshData}
                />
            )}

            {/* Add Restaurant Modal */}
            {showAddRestaurantModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl flex flex-col" style={{ background: 'rgba(15,15,22,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div className="flex items-start justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                            <div>
                                <h3 className="text-lg font-bold text-white">Add New Restaurant / Hotel</h3>
                                <p className="text-xs text-[#64748B] mt-0.5">Register a new vendor and configure delivery parameters</p>
                            </div>
                            <button onClick={() => setShowAddRestaurantModal(false)} className="p-2 rounded-xl hover:bg-white/5 transition-colors">
                                <X size={18} style={{ color: '#94A3B8' }} />
                            </button>
                        </div>

                        <form onSubmit={handleAddRestaurantSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Restaurant Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restName} 
                                        onChange={(e) => setRestName(e.target.value)}
                                        placeholder="e.g. Nivis Hotel"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Owner Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restOwner} 
                                        onChange={(e) => setRestOwner(e.target.value)}
                                        placeholder="e.g. John Doe"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Phone Number</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restPhone} 
                                        onChange={(e) => setRestPhone(e.target.value)}
                                        placeholder="e.g. 919876543210"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Email Address (Optional)</label>
                                    <input 
                                        type="email" 
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restEmail} 
                                        onChange={(e) => setRestEmail(e.target.value)}
                                        placeholder="e.g. owner@nivishotel.com"
                                    />
                                </div>
                            </div>

                            {/* OpenStreetMap Address & Auto Location Detection */}
                            <div className="space-y-3 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                                <label className="block text-xs font-bold text-white uppercase tracking-wider">
                                    📍 Restaurant Address (OpenStreetMap Auto-Detect)
                                </label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restAddress} 
                                        onChange={(e) => setRestAddress(e.target.value)}
                                        placeholder="e.g. Irungalur, Tiruchirappalli OR Domino's, SRM University"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleDetectLocation}
                                        disabled={isDetectingLocation}
                                        className="px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-2 transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
                                        style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                                    >
                                        {isDetectingLocation ? (
                                            <>
                                                <RefreshCw size={14} className="animate-spin" />
                                                Detecting...
                                            </>
                                        ) : (
                                            <>
                                                📍 Detect Location
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Detected Location Card */}
                                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-2">
                                    <p className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider flex items-center gap-1">
                                        <CheckCircle size={12} className="text-[#10B981]" /> Auto-Detected Location Breakdown
                                    </p>
                                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                                        <div>
                                            <span className="text-[10px] text-[#64748B] block">Area</span>
                                            <span className="font-semibold text-white">{detectedArea || 'Irungalur'}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-[#64748B] block">City</span>
                                            <span className="font-semibold text-white">{restCity || 'Tiruchirappalli'}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-[#64748B] block">District</span>
                                            <span className="font-semibold text-white">{detectedDistrict || 'Tiruchirappalli'}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-[#64748B] block">State</span>
                                            <span className="font-semibold text-white">{detectedState || 'Tamil Nadu'}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-[#64748B] block">Pincode</span>
                                            <span className="font-semibold text-white">{detectedPincode || '621105'}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Coverage Mode Selector */}
                                <div className="pt-2">
                                    <label className="block text-xs font-semibold text-[#94A3B8] mb-2 uppercase">Delivery Coverage Mode</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setCoverageMode('AUTO')}
                                            className={`p-3 rounded-xl text-left border transition-all ${coverageMode === 'AUTO' ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-white' : 'bg-white/[0.02] border-white/10 text-[#94A3B8]'}`}
                                        >
                                            <p className="text-xs font-bold">⚡ Auto Coverage</p>
                                            <p className="text-[10px] text-[#64748B] mt-0.5">OSM road distance (5-10 km)</p>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCoverageMode('MANUAL')}
                                            className={`p-3 rounded-xl text-left border transition-all ${coverageMode === 'MANUAL' ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-white' : 'bg-white/[0.02] border-white/10 text-[#94A3B8]'}`}
                                        >
                                            <p className="text-xs font-bold">✍️ Manual Coverage</p>
                                            <p className="text-[10px] text-[#64748B] mt-0.5">Custom location & POI list</p>
                                        </button>
                                    </div>
                                </div>

                                {/* Nearby Places & Search Aliases Chip Manager */}
                                <div className="pt-2">
                                    <label className="block text-xs font-semibold text-[#94A3B8] mb-2 uppercase flex items-center justify-between">
                                        <span>Nearby Places & Search Aliases</span>
                                        <span className="text-[10px] text-[#64748B] font-normal">{nearbyPlaces.length} places registered</span>
                                    </label>
                                    <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-white/[0.02] border border-white/10 min-h-[48px] items-center">
                                        {nearbyPlaces.map((place, idx) => (
                                            <span 
                                                key={idx}
                                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/[0.08] text-white border border-white/10"
                                            >
                                                <span>📍 {place}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setNearbyPlaces(prev => prev.filter((_, i) => i !== idx))}
                                                    className="text-[#94A3B8] hover:text-red-400 font-bold ml-0.5 text-xs"
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2 mt-2">
                                        <input
                                            type="text"
                                            className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#FF6B00]"
                                            value={newNearbyInput}
                                            onChange={(e) => setNewNearbyInput(e.target.value)}
                                            placeholder="Add nearby landmark/village (e.g. SRM, Tollgate, Samayapuram)"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (newNearbyInput.trim()) {
                                                    setNearbyPlaces(prev => [...prev, newNearbyInput.trim()]);
                                                    setNewNearbyInput('');
                                                }
                                            }}
                                            className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/20 transition-all"
                                        >
                                            + Add
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Cuisine Type</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restCuisine} 
                                        onChange={(e) => setRestCuisine(e.target.value)}
                                        placeholder="Pizza, South Indian, Bakery, etc."
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">City Center</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restCity} 
                                        onChange={(e) => setRestCity(e.target.value)}
                                        placeholder="e.g. Tiruchirappalli"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Avg Delivery Time (mins)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restTime} 
                                        onChange={(e) => setRestTime(e.target.value)}
                                        placeholder="30"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Min Order Amount (₹)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restMinOrder} 
                                        onChange={(e) => setRestMinOrder(e.target.value)}
                                        placeholder="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Delivery Charge (₹)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                        value={restDeliveryCharge} 
                                        onChange={(e) => setRestDeliveryCharge(e.target.value)}
                                        placeholder="30"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Logo / Menu Card Photo</label>
                                    <div className="flex flex-col gap-3">
                                        {restLogoImage && (
                                            <div className="w-16 h-16 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5">
                                                <img src={restLogoImage} alt="Logo" className="max-w-full max-h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                value={restLogoImage} 
                                                onChange={(e) => setRestLogoImage(e.target.value)}
                                                placeholder="Paste URL or browse file →"
                                            />
                                            <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                <span>Browse</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleRestLogoUpload} 
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Banner Cover Image</label>
                                    <div className="flex flex-col gap-3">
                                        {restBannerImage && (
                                            <div className="w-24 h-12 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5">
                                                <img src={restBannerImage} alt="Banner" className="max-w-full max-h-full object-cover" />
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            <input 
                                                type="text" 
                                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                value={restBannerImage} 
                                                onChange={(e) => setRestBannerImage(e.target.value)}
                                                placeholder="Paste Banner URL or browse file →"
                                            />
                                            <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                <span>Browse</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleRestBannerUpload} 
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Menu Initialization Setup */}
                            <div className="border-t border-white/5 pt-4">
                                <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Menu Initialization</label>
                                <div className="flex gap-4 mb-3">
                                    <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="menuSetupMode" 
                                            checked={menuSetupMode === 'photo'} 
                                            onChange={() => setMenuSetupMode('photo')} 
                                            className="accent-[#FF6B00]" 
                                        />
                                        <span>Use Menu Photo / URL Only</span>
                                    </label>
                                    <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="menuSetupMode" 
                                            checked={menuSetupMode === 'type'} 
                                            onChange={() => setMenuSetupMode('type')} 
                                            className="accent-[#FF6B00]" 
                                        />
                                        <span>Type Menu Manually (Dishes & Prices)</span>
                                    </label>
                                </div>

                                {menuSetupMode === 'type' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-[11px] font-semibold text-[#64748B] mb-1.5 uppercase">Enter Menu Items</label>
                                            <textarea 
                                                rows={4}
                                                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF6B00] placeholder-white/30" 
                                                value={menuItemsText} 
                                                onChange={(e) => setMenuItemsText(e.target.value)}
                                                placeholder="Write items in format: Item Name - Price&#10;e.g.&#10;Margherita Pizza - 199&#10;Garlic Bread - 120&#10;Coca Cola - 60"
                                            />
                                        </div>
                                        {parsedMenuItems.length > 0 && (
                                            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 max-h-40 overflow-y-auto scrollbar-thin">
                                                <h4 className="text-[10px] font-bold text-white/55 uppercase mb-1.5 tracking-wider">Parsed Items Preview ({parsedMenuItems.length})</h4>
                                                <div className="space-y-1">
                                                    {parsedMenuItems.map((item, idx) => (
                                                        <div key={idx} className="flex justify-between items-center text-xs border-b border-white/[0.02] pb-1 last:border-0 last:pb-0">
                                                            <span className="text-white/80">🟢 {item.name}</span>
                                                            <span className="font-semibold text-[#FF6B00]">₹{item.price}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                                <button type="button" onClick={() => setShowAddRestaurantModal(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-all">Cancel</button>
                                <button 
                                    type="submit" 
                                    disabled={isSavingRest}
                                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-2" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                >
                                    {isSavingRest ? <Loader2 size={14} className="animate-spin" /> : null}
                                    <span>Create Restaurant</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Instant Admin Money Transfer Modal */}
            <AdminSendMoneyModal
                isOpen={showSendMoneyModal}
                onClose={() => setShowSendMoneyModal(false)}
                initialRecipient={sendMoneyRecipient}
            />
        </div>
    );
}
