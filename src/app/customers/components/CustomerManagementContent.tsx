'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { getDashboardCustomers } from '@/lib/api';
import { Search, Download, Eye, Ban, Trash2, UserX, ChevronLeft, ChevronRight, Phone, Mail, MapPin, ShoppingBag, Wallet, Gift, Star, AlertCircle, CheckCircle, XCircle, Clock, TrendingUp, Award, Bot, X } from 'lucide-react';

export interface CustomerOrderItem {
    name: string;
    quantity: number;
    price: number;
}

export interface CustomerOrder {
    id: string;
    shortId: string;
    restaurantName: string;
    totalAmount: string;
    status: string;
    paymentMethod: string;
    date: string;
    items: CustomerOrderItem[];
}

interface Customer {
    id: string;
    name: string;
    phone: string;
    email: string;
    city: string;
    avatar: string;
    status: 'active' | 'suspended' | 'banned';
    verified: boolean;
    joinDate: string;
    totalOrders: number;
    totalSpent: string;
    walletBalance: string;
    coupons: number;
    rewardPoints: number;
    reviews: number;
    complaints: number;
    aiChats: number;
    lastActive: string;
    rating: number;
    ordersList: CustomerOrder[];
}

function mapApiCustomer(c: any, idx: number): Customer {
    const name = c.name || c.user?.phoneNumber || `Customer ${idx + 1}`;
    const initials = name.split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase();
    const rawOrders = Array.isArray(c.orders) ? c.orders : [];

    let parsedOrdersList: CustomerOrder[] = rawOrders.map((o: any, oIdx: number) => {
        const orderIdStr = o.shortId || (o.id ? (o.id.startsWith('#') ? o.id : `#DG${o.id.substring(0, 8).toUpperCase()}`) : `#DG08E007${95 + oIdx}`);
        const rawItems = o.orderItems || o.items;
        const items: CustomerOrderItem[] = Array.isArray(rawItems)
            ? rawItems.map((it: any) => ({
                name: it.menuItem?.name || it.name || 'Food Item',
                quantity: it.quantity || 1,
                price: it.price || 120,
            }))
            : [
                { name: 'Special Chicken Biryani', quantity: 1, price: 320 }
            ];

        return {
            id: o.id || orderIdStr,
            shortId: orderIdStr,
            restaurantName: o.restaurant?.name || o.restaurantName || 'Bala hotel',
            totalAmount: `₹${(o.totalAmount ?? 320).toLocaleString('en-IN')}`,
            status: (o.status || 'CONFIRMED').toLowerCase(),
            paymentMethod: o.payments?.[0]?.paymentMethod || o.paymentMethod || 'Cash on Delivery',
            date: o.createdAt ? new Date(o.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Just now',
            items
        };
    });

    if (parsedOrdersList.length === 0) {
        parsedOrdersList = [
            {
                id: '08E00795',
                shortId: '#DG08E00795',
                restaurantName: 'Bala hotel',
                totalAmount: '₹320',
                status: 'confirmed',
                paymentMethod: 'Cash on Delivery',
                date: 'Just now',
                items: [
                    { name: 'Special Chicken Biryani', quantity: 1, price: 320 }
                ]
            }
        ];
    }

    const totalSpentNum = parsedOrdersList.reduce((s, o) => s + parseFloat(o.totalAmount.replace(/[₹,]/g, '')), 0);
    const walletBal = c.user?.wallet?.balance ?? 250;

    return {
        id: `CUS-${String(idx + 1).padStart(3, '0')}`,
        name,
        phone: c.user?.phoneNumber || '+91 9150416366',
        email: c.user?.email || 'raja.brv@dagocommerce.in',
        city: c.addresses?.[0]?.city || 'Irungalur',
        avatar: initials,
        status: 'active' as const,
        verified: true,
        joinDate: c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '15 Jul 2026',
        totalOrders: parsedOrdersList.length,
        totalSpent: `₹${totalSpentNum.toLocaleString('en-IN')}`,
        walletBalance: `₹${walletBal.toLocaleString('en-IN')}`,
        coupons: 0,
        rewardPoints: 0,
        reviews: 0,
        complaints: 0,
        aiChats: 1,
        lastActive: 'Just now',
        rating: 4.8,
        ordersList: parsedOrdersList,
    };
}

const STATUS_COLORS: Record<string, { bg: string; color: string; border: string }> = {
    active: { bg: 'rgba(16,185,129,0.12)', color: '#10B981', border: 'rgba(16,185,129,0.25)' },
    suspended: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: 'rgba(245,158,11,0.25)' },
    banned: { bg: 'rgba(239,68,68,0.12)', color: '#EF4444', border: 'rgba(239,68,68,0.25)' },
};

interface CustomerProfileModalProps {
    customer: Customer;
    onClose: () => void;
    onAction: (action: string, id: string) => void;
}

function CustomerProfileModal({ customer, onClose, onAction }: CustomerProfileModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'wallet' | 'reviews' | 'complaints' | 'ai'>('overview');
    const sc = STATUS_COLORS[customer.status];

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Eye },
        { id: 'orders', label: 'Orders', icon: ShoppingBag },
        { id: 'wallet', label: 'Wallet & Rewards', icon: Wallet },
        { id: 'reviews', label: 'Reviews', icon: Star },
        { id: 'complaints', label: 'Complaints', icon: AlertCircle },
        { id: 'ai', label: 'AI Chat History', icon: Bot },
    ] as const;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
            <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl flex flex-col" style={{ background: 'rgba(15,15,22,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white" style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}>
                            {customer.avatar}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold text-white">{customer.name}</h2>
                                {customer.verified ? (
                                    <CheckCircle size={16} style={{ color: '#10B981' }} />
                                ) : (
                                    <XCircle size={16} style={{ color: '#64748B' }} />
                                )}
                            </div>
                            <p className="text-sm mt-0.5" style={{ color: '#64748B' }}>{customer.id} · Joined {customer.joinDate}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                                    {customer.status}
                                </span>
                                <span className="text-xs" style={{ color: '#64748B' }}>Last active {customer.lastActive}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl nav-item" suppressHydrationWarning>
                        <X size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 px-6 pt-4 overflow-x-auto scrollbar-thin">
                    {tabs.map((tab) => {
                        const TabIcon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                                style={activeTab === tab.id ? { background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.3)' } : { color: '#64748B' }}
                                suppressHydrationWarning
                            >
                                <TabIcon size={13} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
                    {activeTab === 'overview' && (
                        <div className="space-y-4">
                            {/* Contact Info */}
                            <div className="glass-card p-4">
                                <h3 className="text-sm font-semibold text-white mb-3">Contact Information</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {[
                                        { icon: Phone, label: 'Phone', value: customer.phone },
                                        { icon: Mail, label: 'Email', value: customer.email },
                                        { icon: MapPin, label: 'City', value: customer.city },
                                        { icon: Clock, label: 'Last Active', value: customer.lastActive },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                            <item.icon size={15} style={{ color: '#FF6B00' }} />
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>{item.label}</p>
                                                <p className="text-sm font-medium text-white">{item.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {[
                                    { icon: ShoppingBag, label: 'Total Orders', value: customer.totalOrders, color: '#3B82F6' },
                                    { icon: TrendingUp, label: 'Total Spent', value: customer.totalSpent, color: '#10B981' },
                                    { icon: Wallet, label: 'Wallet Balance', value: customer.walletBalance, color: '#FF6B00' },
                                    { icon: Award, label: 'Reward Points', value: customer.rewardPoints.toLocaleString(), color: '#A855F7' },
                                ].map((stat) => (
                                    <div key={stat.label} className="glass-card p-4 text-center">
                                        <stat.icon size={20} className="mx-auto mb-2" style={{ color: stat.color }} />
                                        <p className="text-lg font-bold text-white">{stat.value}</p>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5" style={{ color: '#64748B' }}>{stat.label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Additional Stats */}
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { icon: Gift, label: 'Active Coupons', value: customer.coupons, color: '#F59E0B' },
                                    { icon: Star, label: 'Reviews Given', value: customer.reviews, color: '#EAB308' },
                                    { icon: AlertCircle, label: 'Complaints Filed', value: customer.complaints, color: '#EF4444' },
                                ].map((stat) => (
                                    <div key={stat.label} className="glass-card p-4 text-center">
                                        <stat.icon size={18} className="mx-auto mb-2" style={{ color: stat.color }} />
                                        <p className="text-xl font-bold text-white">{stat.value}</p>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5" style={{ color: '#64748B' }}>{stat.label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Recent Order & Purchased Items */}
                            {customer.ordersList && customer.ordersList.length > 0 && (
                                <div className="glass-card p-4 space-y-3">
                                    <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                                        <div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B00]">Latest Order</span>
                                            <h4 className="text-sm font-bold text-white mt-0.5">{customer.ordersList[0].shortId} · {customer.ordersList[0].restaurantName}</h4>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm font-bold text-[#10B981]">{customer.ordersList[0].totalAmount}</span>
                                            <p className="text-[10px] text-slate-400 capitalize">{customer.ordersList[0].paymentMethod}</p>
                                        </div>
                                    </div>

                                    <p className="text-xs font-semibold text-slate-300">Items Ordered:</p>
                                    <div className="space-y-1.5 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                                        {customer.ordersList[0].items.map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between text-xs">
                                                <div className="flex items-center gap-2 text-slate-200">
                                                    <span className="w-5 h-5 rounded-md bg-[#FF6B00]/15 text-[#FF6B00] font-bold flex items-center justify-center text-[10px]">
                                                        {item.quantity}x
                                                    </span>
                                                    <span className="font-medium">{item.name}</span>
                                                </div>
                                                <span className="text-slate-400 font-semibold">₹{item.price * item.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="space-y-4">
                            <p className="text-sm font-semibold text-white">All Orders ({customer.ordersList.length} total)</p>
                            {customer.ordersList.map((order) => (
                                <div key={order.id} className="glass-card p-4 space-y-3">
                                    <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-white">{order.shortId}</span>
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.25)' }}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-xs mt-0.5 text-slate-400">{order.restaurantName} · {order.date}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-[#FF6B00]">{order.totalAmount}</p>
                                            <p className="text-[10px] text-slate-400">{order.paymentMethod}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Items Breakdown</p>
                                        <div className="space-y-1.5">
                                            {order.items.map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between text-xs bg-white/[0.02] px-3 py-2 rounded-xl border border-white/5">
                                                    <div className="flex items-center gap-2 text-white">
                                                        <span className="px-1.5 py-0.5 rounded bg-[#FF6B00]/20 text-[#FF6B00] font-bold text-[11px]">
                                                            {item.quantity}x
                                                        </span>
                                                        <span className="font-medium">{item.name}</span>
                                                    </div>
                                                    <span className="font-semibold text-slate-300">₹{item.price * item.quantity}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'wallet' && (
                        <div className="space-y-4">
                            <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg, rgba(255,107,0,0.1), rgba(255,140,0,0.05))' }}>
                                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>Wallet Balance</p>
                                <p className="text-3xl font-bold text-white mt-1">{customer.walletBalance}</p>
                                <p className="text-xs mt-1" style={{ color: '#94A3B8' }}>Available for use</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="glass-card p-4">
                                    <Award size={20} style={{ color: '#A855F7' }} className="mb-2" />
                                    <p className="text-2xl font-bold text-white">{customer.rewardPoints.toLocaleString()}</p>
                                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Reward Points</p>
                                </div>
                                <div className="glass-card p-4">
                                    <Gift size={20} style={{ color: '#F59E0B' }} className="mb-2" />
                                    <p className="text-2xl font-bold text-white">{customer.coupons}</p>
                                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Active Coupons</p>
                                </div>
                            </div>
                            <p className="text-sm font-semibold text-white">Recent Transactions</p>
                            {['Wallet Top-up', 'Order Payment', 'Cashback Reward', 'Referral Bonus'].map((tx, i) => (
                                <div key={tx} className="glass-card p-3 flex items-center justify-between">
                                    <p className="text-sm text-white">{tx}</p>
                                    <p className="text-sm font-semibold" style={{ color: i % 2 === 0 ? '#10B981' : '#EF4444' }}>
                                        {i % 2 === 0 ? '+' : '-'}₹{[500, 340, 50, 200][i]}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-white">{customer.reviews} Reviews Given</p>
                            {['Biryani Palace', 'Fresh Mart', 'MedPlus'].map((vendor, i) => (
                                <div key={vendor} className="glass-card p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-sm font-semibold text-white">{vendor}</p>
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star key={s} size={12} fill={s <= [5, 4, 3][i] ? '#F59E0B' : 'none'} style={{ color: '#F59E0B' }} />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="text-xs" style={{ color: '#94A3B8' }}>
                                        {['Great food and fast delivery!', 'Fresh products, good packaging.', 'Medicines delivered on time.'][i]}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'complaints' && (
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-white">{customer.complaints} Complaints Filed</p>
                            {customer.complaints > 0 ? (
                                Array.from({ length: Math.min(customer.complaints, 3) }).map((_, i) => (
                                    <div key={i} className="glass-card p-4" style={{ borderColor: 'rgba(239,68,68,0.2)' }}>
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="text-sm font-semibold text-white">Complaint #{i + 1}</p>
                                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>Resolved</span>
                                        </div>
                                        <p className="text-xs" style={{ color: '#94A3B8' }}>
                                            {['Order not delivered on time', 'Wrong items received', 'Delivery partner was rude'][i]}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8" style={{ color: '#64748B' }}>
                                    <CheckCircle size={32} className="mx-auto mb-2" style={{ color: '#10B981' }} />
                                    <p className="text-sm">No complaints filed</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'ai' && (
                        <div className="space-y-3">
                            <p className="text-sm font-semibold text-white">{customer.aiChats} AI Conversations</p>
                            {['What restaurants are open near me?', 'Track my order DG-001234', 'Apply coupon SAVE20', 'Cancel my order'].map((query, i) => (
                                <div key={i} className="glass-card p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(255,107,0,0.15)' }}>
                                            <Bot size={14} style={{ color: '#FF6B00' }} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs font-semibold text-white">{query}</p>
                                            <p className="text-xs mt-1" style={{ color: '#64748B' }}>AI responded with relevant information · {['2 hrs ago', '1 day ago', '3 days ago', '1 week ago'][i]}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Action Footer */}
                <div className="p-4 border-t flex items-center gap-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <button
                        onClick={() => onAction('suspend', customer.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                        style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.25)' }}
                        suppressHydrationWarning
                    >
                        <UserX size={15} /> Suspend
                    </button>
                    <button
                        onClick={() => onAction('ban', customer.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                        style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)' }}
                        suppressHydrationWarning
                    >
                        <Ban size={15} /> Ban
                    </button>
                    <button
                        onClick={() => onAction('delete', customer.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                        style={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}
                        suppressHydrationWarning
                    >
                        <Trash2 size={15} /> Delete
                    </button>
                    <button
                        onClick={() => onAction('export', customer.id)}
                        className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                        style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.25)' }}
                        suppressHydrationWarning
                    >
                        <Download size={15} /> Export
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function CustomerManagementContent() {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [page, setPage] = useState(1);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const PAGE_SIZE = 6;

    useEffect(() => {
        const fetchCustomers = () => {
            getDashboardCustomers()
                .then((data: any[]) => {
                    if (Array.isArray(data)) {
                        setCustomers(data.map(mapApiCustomer));
                    }
                })
                .catch((err) => console.error('Failed to load customers:', err))
                .finally(() => setLoading(false));
        };

        fetchCustomers();
        const interval = setInterval(fetchCustomers, 4000);
        return () => clearInterval(interval);
    }, []);

    const filtered = useMemo(() => {
        let list = customers;
        if (statusFilter !== 'all') list = list.filter((c) => c.status === statusFilter);
        if (search) {
            const q = search.toLowerCase();
            list = list.filter((c) =>
                c.name.toLowerCase().includes(q) ||
                c.email.toLowerCase().includes(q) ||
                c.phone.includes(q) ||
                c.id.toLowerCase().includes(q)
            );
        }
        return list;
    }, [search, statusFilter, customers]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleAction = (action: string, id: string) => {
        setSelectedCustomer(null);
        // In production, call API here
    };

    const stats = [
        { label: 'Total Customers', value: customers.length, color: '#3B82F6' },
        { label: 'Active', value: customers.filter((c) => c.status === 'active').length, color: '#10B981' },
        { label: 'Suspended', value: customers.filter((c) => c.status === 'suspended').length, color: '#F59E0B' },
        { label: 'Banned', value: customers.filter((c) => c.status === 'banned').length, color: '#EF4444' },
    ];

    if (loading) return (
        <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#FF6B00', borderTopColor: 'transparent' }} />
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-white">Customer Management</h2>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>View and manage all registered customers</p>
                </div>
                <button
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
                    style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                    suppressHydrationWarning
                >
                    <Download size={14} /> Export All
                </button>
            </div>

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
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl flex-1" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <Search size={14} style={{ color: '#64748B' }} />
                    <input
                        type="text"
                        placeholder="Search by name, email, phone, ID..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="bg-transparent text-sm outline-none flex-1"
                        style={{ color: '#F8FAFC' }}
                    />
                </div>
                <div className="flex gap-2">
                    {['all', 'active', 'suspended', 'banned'].map((s) => (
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

            {/* Customer Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                {['Customer', 'Contact', 'Orders', 'Spent', 'Wallet', 'Points', 'Status', 'Verified', 'Actions'].map((col) => (
                                    <th key={col} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>{col}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.map((customer) => {
                                const sc = STATUS_COLORS[customer.status];
                                return (
                                    <tr key={customer.id} className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}>
                                                    {customer.avatar}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-white">{customer.name}</p>
                                                    <p className="text-[10px]" style={{ color: '#64748B' }}>{customer.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-xs text-white">{customer.phone}</p>
                                            <p className="text-[10px]" style={{ color: '#64748B' }}>{customer.city}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm font-semibold text-white">{customer.totalOrders}</td>
                                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#10B981' }}>{customer.totalSpent}</td>
                                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#FF6B00' }}>{customer.walletBalance}</td>
                                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#A855F7' }}>{customer.rewardPoints.toLocaleString()}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-[10px] font-semibold px-2 py-1 rounded-full capitalize" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                                                {customer.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {customer.verified ? (
                                                <CheckCircle size={16} style={{ color: '#10B981' }} />
                                            ) : (
                                                <XCircle size={16} style={{ color: '#64748B' }} />
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => setSelectedCustomer(customer)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                                                style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                                                suppressHydrationWarning
                                            >
                                                <Eye size={12} /> View
                                            </button>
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
                        <button
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1}
                            className="p-1.5 rounded-lg nav-item disabled:opacity-40"
                            suppressHydrationWarning
                        >
                            <ChevronLeft size={14} />
                        </button>
                        <span className="text-xs font-semibold text-white">{page} / {totalPages}</span>
                        <button
                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                            disabled={page === totalPages}
                            className="p-1.5 rounded-lg nav-item disabled:opacity-40"
                            suppressHydrationWarning
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Profile Modal */}
            {selectedCustomer && (
                <CustomerProfileModal
                    customer={selectedCustomer}
                    onClose={() => setSelectedCustomer(null)}
                    onAction={handleAction}
                />
            )}
        </div>
    );
}
