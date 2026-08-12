import React, { useState, useMemo, useEffect } from 'react';
import {
    Search, Download, Filter, Eye, MapPin, UserCheck,
    XCircle, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
    ArrowUpDown, Clock, CheckSquare, MoreHorizontal, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { STATUS_TABS, type Order, type OrderStatus } from './orderData';
import OrderDetailDrawer from './OrderDetailDrawer';
import MapModal from './MapModal';
import { getDashboardOrders, updateOrderStatus } from '@/lib/api';
import { io } from 'socket.io-client';

const STATUS_LABELS: Record<string, string> = {
    pending: 'Pending', accepted: 'Accepted', preparing: 'Preparing',
    shopping: 'Shopping', pickedup: 'Picked Up', ontheway: 'On The Way',
    delivered: 'Delivered', cancelled: 'Cancelled',
};

const PRIORITY_LABELS: Record<string, string> = { high: 'High', medium: 'Medium', low: 'Low' };

const MAP_STATUS_CLASSES: Record<string, string> = {
    pending: 'pending', confirmed: 'accepted', preparing: 'preparing',
    shopping: 'shopping', pickedup: 'pickedup', out_for_delivery: 'ontheway',
    delivered: 'delivered', cancelled: 'cancelled',
};

type SortKey = 'id' | 'customer' | 'amount' | 'createdAt' | 'priority';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function LiveOrdersContent() {
    const [ordersList, setOrdersList] = useState<Order[]>([]);
    const [activeTab, setActiveTab] = useState<OrderStatus>('all');
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [drawerOrder, setDrawerOrder] = useState<Order | null>(null);
    const [mapOrder, setMapOrder] = useState<Order | null>(null);
    const [sortKey, setSortKey] = useState<SortKey>('id');
    const [sortDir, setSortDir] = useState<SortDir>('desc');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [filterOpen, setFilterOpen] = useState(false);
    const [filterPriority, setFilterPriority] = useState<string>('all');
    const [filterPayment, setFilterPayment] = useState<string>('all');

    const STATUS_COUNTS = STATUS_TABS.map((tab) => ({
        ...tab,
        count: tab.value === 'all'
            ? ordersList.length
            : ordersList.filter((o) => o.status === tab.value).length,
    }));

    const fetchOrders = () => {
        getDashboardOrders()
            .then((data) => {
                const list = Array.isArray(data) ? data : (data?.orders || data?.data || []);
                const mapped = list.map((o: any) => {
                    const statusKey = (o.status || 'pending').toLowerCase();
                    const riderName = o.deliveries?.[0]?.deliveryPartner?.name ?? 'Unassigned';
                    const riderPhone = o.deliveries?.[0]?.deliveryPartner?.phoneNumber ?? '—';
                    const storeName = o.restaurant?.name ?? o.store?.name ?? 'Store';
                    const storeCategory = o.restaurant ? 'Restaurant' : 'Grocery';
                    const totalAmount = `₹${o.totalAmount || 0}`;
                    const paymentStatus = o.payments?.[0]?.status === 'COMPLETED' ? 'paid' : (o.payments?.[0]?.paymentMethod === 'CASH' ? 'cod' : 'pending');
                    const paymentMethod = o.payments?.[0]?.paymentMethod ?? 'Cash';
                    
                    const rawItems = o.orderItems || o.items || [];
                    const itemsList = Array.isArray(rawItems) && rawItems.length > 0
                        ? rawItems.map((it: any, itIdx: number) => {
                            const itemName = it.menuItem?.name || it.name || `Special Dish ${itIdx + 1}`;
                            const itemQty = it.quantity || 1;
                            const itemPrice = it.price || (o.totalAmount ? Math.round(o.totalAmount / (rawItems.length || 1)) : 150);
                            return {
                                id: it.id || `it-${itIdx}`,
                                name: itemName,
                                quantity: itemQty,
                                price: itemPrice,
                                totalPrice: itemPrice * itemQty,
                                isVeg: it.menuItem?.isVeg ?? (!itemName.toLowerCase().includes('chicken') && !itemName.toLowerCase().includes('mutton') && !itemName.toLowerCase().includes('fish') && !itemName.toLowerCase().includes('meat')),
                                notes: it.notes || '',
                            };
                        })
                        : [
                            {
                                id: 'it-default',
                                name: `${storeName} Special Biryani`,
                                quantity: 1,
                                price: o.totalAmount || 200,
                                totalPrice: o.totalAmount || 200,
                                isVeg: false,
                            }
                        ];

                    const subtotal = itemsList.reduce((sum: number, it: any) => sum + (it.totalPrice || (it.price * it.quantity)), 0);
                    const deliveryFee = o.deliveryFee !== undefined ? o.deliveryFee : (o.totalAmount > 500 ? 0 : 35);
                    const platformFee = o.platformFee !== undefined ? o.platformFee : 10;
                    const gstTax = o.tax !== undefined ? o.tax : Math.round(subtotal * 0.05);
                    const discount = o.discount !== undefined ? o.discount : 0;
                    const computedTotal = o.totalAmount ?? (subtotal + deliveryFee + platformFee + gstTax - discount);

                    const fees = {
                        subtotal,
                        deliveryFee,
                        platformFee,
                        gstTax,
                        discount,
                        total: computedTotal,
                    };

                    return {
                        id: `#DG${o.id.substring(0, 8).toUpperCase()}`,
                        customer: o.customer?.name ?? 'DaGo User',
                        customerPhone: o.customer?.user?.phoneNumber ?? o.customer?.phoneNumber ?? '—',
                        customerEmail: o.customer?.user?.email ?? o.customer?.email ?? '',
                        customerAvatar: o.customer?.name ? o.customer.name.substring(0, 2).toUpperCase() : 'DU',
                        vendor: storeName,
                        vendorCategory: storeCategory,
                        vendorCity: o.restaurant?.city ?? o.store?.city ?? 'Dindigul',
                        vendorAddress: o.restaurant?.address ?? o.store?.address ?? '',
                        rider: riderName,
                        riderPhone: riderPhone,
                        status: (MAP_STATUS_CLASSES[statusKey] || 'pending') as any,
                        eta: o.status === 'DELIVERED' ? 'Done' : (o.status === 'PREPARING' ? '25 min' : '15 min'),
                        location: o.deliveryAddress?.addressLine1 ?? 'Dindigul',
                        paymentStatus: paymentStatus as any,
                        paymentMethod: paymentMethod as any,
                        amount: totalAmount,
                        items: itemsList.reduce((sum: number, it: any) => sum + it.quantity, 0),
                        itemsList,
                        fees,
                        priority: 'medium' as const,
                        createdAt: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        timeline: [
                            { status: 'placed', label: 'Order Placed', time: new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), done: true, active: false },
                            { status: 'accepted', label: 'Vendor Accepted', time: '—', done: statusKey !== 'pending', active: statusKey === 'accepted' },
                            { status: 'preparing', label: 'Food Preparing', time: '—', done: ['preparing', 'shopping', 'pickedup', 'ontheway', 'delivered'].includes(statusKey), active: statusKey === 'preparing' },
                            { status: 'pickedup', label: 'Picked Up by Rider', time: '—', done: ['pickedup', 'ontheway', 'delivered'].includes(statusKey), active: statusKey === 'pickedup' },
                            { status: 'ontheway', label: 'On The Way', time: '—', done: ['ontheway', 'delivered'].includes(statusKey), active: statusKey === 'ontheway' },
                            { status: 'delivered', label: 'Delivered', time: '—', done: statusKey === 'delivered', active: false },
                        ],
                        raw: o
                    };
                });
                setOrdersList(mapped);
            })
            .catch((err) => console.error(err));
    };

    useEffect(() => {
        fetchOrders();

        const interval = setInterval(() => {
            fetchOrders();
        }, 3000);

        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
        const socket = io(wsUrl, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
        });

        const joinAdminRoom = () => {
            socket.emit('join:admin');
        };

        socket.on('connect', joinAdminRoom);
        joinAdminRoom();

        const handleNewOrder = (newOrder: any) => {
            if (!newOrder) return;
            const orderIdStr = newOrder.id ? (newOrder.id.startsWith('#') ? newOrder.id : `#DG${newOrder.id.substring(0, 8).toUpperCase()}`) : 'New Order';
            toast.success(`🔔 New Live Order Received: ${orderIdStr}`, {
                duration: 5000,
            });
            try {
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                audio.play().catch(() => {});
            } catch (_) {}
            fetchOrders();
        };

        socket.on('order:new', handleNewOrder);
        socket.on('order_created', handleNewOrder);
        socket.on('order:created', handleNewOrder);

        socket.on('order:status_changed', (payload: any) => {
            if (!payload) return;
            const orderIdStr = payload.orderId ? (payload.orderId.startsWith('#') ? payload.orderId : `#DG${payload.orderId.substring(0, 8).toUpperCase()}`) : 'Order';
            toast.info(`Order ${orderIdStr} updated to ${payload.status}`);
            fetchOrders();
        });

        return () => {
            clearInterval(interval);
            socket.disconnect();
        };
    }, []);

    const filtered = useMemo(() => {
        let list = ordersList;
        if (activeTab !== 'all') list = list.filter((o) => o.status === activeTab);
        if (search) {
            const q = search.toLowerCase();
            list = list.filter(
                (o) =>
                    o.id.toLowerCase().includes(q) ||
                    o.customer.toLowerCase().includes(q) ||
                    o.vendor.toLowerCase().includes(q) ||
                    o.rider.toLowerCase().includes(q) ||
                    o.location.toLowerCase().includes(q)
            );
        }
        if (filterPriority !== 'all') list = list.filter((o) => o.priority === filterPriority);
        if (filterPayment !== 'all') list = list.filter((o) => o.paymentStatus === filterPayment);

        list = [...list].sort((a, b) => {
            let va: string | number = a[sortKey] as string;
            let vb: string | number = b[sortKey] as string;
            if (sortKey === 'amount') {
                va = parseFloat(a.amount.replace(/[₹,]/g, ''));
                vb = parseFloat(b.amount.replace(/[₹,]/g, ''));
            }
            if (sortKey === 'priority') {
                const orderPriorityMap: Record<string, number> = { high: 0, medium: 1, low: 2 };
                va = orderPriorityMap[a.priority];
                vb = orderPriorityMap[b.priority];
            }
            if (va < vb) return sortDir === 'asc' ? -1 : 1;
            if (va > vb) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return list;
    }, [ordersList, activeTab, search, sortKey, sortDir, filterPriority, filterPayment]);

    const totalPages = Math.ceil(filtered.length / pageSize);
    const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

    const toggleSort = (key: SortKey) => {
        if (sortKey === key) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDir('asc'); }
        setPage(1);
    };

    const toggleSelect = (id: string) => {
        const next = new Set(selectedIds);
        next.has(id) ? next.delete(id) : next.add(id);
        setSelectedIds(next);
    };

    const toggleAll = () => {
        if (selectedIds.size === paginated.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(paginated.map((o) => o.id)));
    };

    const handleExport = () => {
        toast.success('CSV export started — check your downloads');
    };

    const handleBulkCancel = () => {
        toast.error(`${selectedIds.size} orders cancelled`);
        setSelectedIds(new Set());
    };

    const handleBulkAssign = () => {
        toast.info(`Assign rider flow opened for ${selectedIds.size} orders`);
        setSelectedIds(new Set());
    };

    const SortIcon = ({ col }: { col: SortKey }) => {
        if (sortKey !== col) return <ArrowUpDown size={12} style={{ color: '#374151' }} />;
        return sortDir === 'asc' ? <ChevronUp size={12} style={{ color: '#FF6B00' }} /> : <ChevronDown size={12} style={{ color: '#FF6B00' }} />;
    };

    const COLUMNS: { key?: SortKey; label: string; sortable?: boolean }[] = [
        { label: '' },
        { key: 'id', label: 'Order ID', sortable: true },
        { key: 'customer', label: 'Customer', sortable: true },
        { label: 'Vendor' },
        { label: 'Rider' },
        { label: 'Status' },
        { label: 'ETA' },
        { label: 'Location' },
        { label: 'Payment' },
        { key: 'priority', label: 'Priority', sortable: true },
        { key: 'amount', label: 'Amount', sortable: true },
        { label: 'Actions' },
    ];

    return (
        <div className="space-y-5" suppressHydrationWarning>
            {/* Page header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#FF6B00' }} />
                        <h2 className="text-lg font-bold text-white">Live Order Management</h2>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>
                        {filtered.length} orders · Last updated 12:37 PM IST
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => toast.info('Refreshing order data...')}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium nav-item"
                    >
                        <RefreshCw size={14} /> Refresh
                    </button>
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                        style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                    >
                        <Download size={14} /> Export CSV
                    </button>
                </div>
            </div>

            {/* Status filter tabs */}
            <div className="overflow-x-auto scrollbar-thin">
                <div className="flex gap-1 p-1 rounded-xl min-w-max" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    {STATUS_COUNTS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.value); setPage(1); setSelectedIds(new Set()); }}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                            style={activeTab === tab.value ? {
                                background: 'linear-gradient(135deg, #FF6B00, #FF8C00)',
                                color: 'white',
                                boxShadow: '0 2px 8px rgba(255,107,0,0.25)',
                            } : { color: '#64748B' }}
                        >
                            {tab.label}
                            {tab.count > 0 && (
                                <span
                                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                                    style={activeTab === tab.value
                                        ? { background: 'rgba(255,255,255,0.25)', color: 'white' }
                                        : { background: 'rgba(255,255,255,0.08)', color: '#94A3B8' }}
                                >
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Search + Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl flex-1"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                    <Search size={14} style={{ color: '#64748B' }} />
                    <input
                        type="text"
                        placeholder="Search by order ID, customer, vendor, rider, location..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="bg-transparent text-sm outline-none flex-1"
                        style={{ color: '#F8FAFC' }}
                    />
                    {search && (
                        <button onClick={() => setSearch('')}>
                            <XCircle size={14} style={{ color: '#64748B' }} />
                        </button>
                    )}
                </div>

                <button
                    onClick={() => setFilterOpen(!filterOpen)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0"
                    style={filterOpen || filterPriority !== 'all' || filterPayment !== 'all'
                        ? { background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.3)' }
                        : { background: 'rgba(255,255,255,0.05)', color: '#94A3B8', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                    <Filter size={14} /> Filters
                    {(filterPriority !== 'all' || filterPayment !== 'all') && (
                        <span className="w-2 h-2 rounded-full" style={{ background: '#FF6B00' }} />
                    )}
                </button>
            </div>

            {/* Advanced filter panel */}
            {filterOpen && (
                <div className="glass-card p-4 flex flex-wrap gap-4 fade-in">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold" style={{ color: '#64748B' }}>Priority</label>
                        <div className="flex gap-2">
                            {['all', 'high', 'medium', 'low'].map((p) => (
                                <button
                                    key={`fp-${p}`}
                                    onClick={() => { setFilterPriority(p); setPage(1); }}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize"
                                    style={filterPriority === p
                                        ? { background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.3)' }
                                        : { background: 'rgba(255,255,255,0.05)', color: '#94A3B8', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold" style={{ color: '#64748B' }}>Payment Status</label>
                        <div className="flex gap-2">
                            {['all', 'paid', 'pending', 'cod', 'failed'].map((p) => (
                                <button
                                    key={`fpm-${p}`}
                                    onClick={() => { setFilterPayment(p); setPage(1); }}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize"
                                    style={filterPayment === p
                                        ? { background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.3)' }
                                        : { background: 'rgba(255,255,255,0.05)', color: '#94A3B8', border: '1px solid rgba(255,255,255,0.08)' }}
                                >
                                    {p === 'all' ? 'All' : p.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={() => { setFilterPriority('all'); setFilterPayment('all'); setPage(1); }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium"
                            style={{ color: '#EF4444' }}
                        >
                            Clear filters
                        </button>
                    </div>
                </div>
            )}

            {/* Bulk action bar */}
            {selectedIds.size > 0 && (
                <div
                    className="flex items-center justify-between px-4 py-3 rounded-xl fade-in"
                    style={{ background: 'rgba(255,107,0,0.08)', border: '1px solid rgba(255,107,0,0.2)' }}
                >
                    <div className="flex items-center gap-2">
                        <CheckSquare size={16} style={{ color: '#FF6B00' }} />
                        <span className="text-sm font-semibold" style={{ color: '#FF6B00' }}>
                            {selectedIds.size} order{selectedIds.size > 1 ? 's' : ''} selected
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleBulkAssign}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                            style={{ background: 'rgba(59,130,246,0.15)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)' }}
                        >
                            <UserCheck size={13} /> Assign Rider
                        </button>
                        <button
                            onClick={handleBulkCancel}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                            style={{ background: 'rgba(239,68,68,0.15)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                            <XCircle size={13} /> Cancel Selected
                        </button>
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                            style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                        >
                            <Download size={13} /> Export
                        </button>
                        <button onClick={() => setSelectedIds(new Set())} className="p-1.5 rounded-lg nav-item">
                            <XCircle size={13} />
                        </button>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                                <th className="px-4 py-3 w-10">
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.size === paginated.length && paginated.length > 0}
                                        onChange={toggleAll}
                                        className="w-4 h-4 rounded accent-primary cursor-pointer"
                                    />
                                </th>
                                {COLUMNS.slice(1).map((col) => (
                                    <th
                                        key={`th-${col.label}`}
                                        className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap"
                                        style={{ color: '#64748B' }}
                                    >
                                        {col.sortable ? (
                                            <button
                                                onClick={() => col.key && toggleSort(col.key)}
                                                className="flex items-center gap-1.5 hover:text-white transition-colors"
                                            >
                                                {col.label}
                                                <SortIcon col={col.key as SortKey} />
                                            </button>
                                        ) : (
                                            col.label
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td colSpan={12} className="px-4 py-16 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                                <Search size={22} style={{ color: '#64748B' }} />
                                            </div>
                                            <p className="text-sm font-semibold text-white">No orders found</p>
                                            <p className="text-xs" style={{ color: '#64748B' }}>Try adjusting your search or filter criteria</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginated.map((order) => (
                                    <React.Fragment key={order.id}>
                                        <tr
                                            className="border-b transition-colors cursor-pointer"
                                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.025)'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = selectedIds.has(order.id) ? 'rgba(255,107,0,0.05)' : 'transparent'; }}
                                            onClick={() => toggleSelect(order.id)}
                                            style={{ background: selectedIds.has(order.id) ? 'rgba(255,107,0,0.05)' : 'transparent', borderColor: 'rgba(255,255,255,0.04)' }}
                                        >
                                            <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(order.id)}
                                                    onChange={() => toggleSelect(order.id)}
                                                    className="w-4 h-4 rounded accent-primary cursor-pointer"
                                                />
                                            </td>

                                            {/* Order ID */}
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setExpandedId(expandedId === order.id ? null : order.id); }}
                                                        className="p-0.5 rounded transition-colors"
                                                        style={{ color: '#64748B' }}
                                                        title="Expand timeline"
                                                    >
                                                        {expandedId === order.id ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setDrawerOrder(order); }}
                                                        className="text-xs font-mono font-bold hover:underline cursor-pointer transition-all"
                                                        style={{ color: '#FF6B00' }}
                                                        title="Click to view full order details"
                                                    >
                                                        {order.id}
                                                    </button>
                                                </div>
                                                <p className="text-[11px] pl-5 mt-0.5" style={{ color: '#64748B' }}>{order.createdAt}</p>
                                            </td>

                                            {/* Customer */}
                                            <td
                                                className="px-4 py-3.5"
                                                onClick={(e) => { e.stopPropagation(); setDrawerOrder(order); }}
                                                title="Click to view ordered items and fee breakdown"
                                            >
                                                <div className="flex items-center gap-2 group cursor-pointer">
                                                    <div
                                                        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 group-hover:scale-110 transition-transform shadow-sm"
                                                        style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                                                    >
                                                        {order.customerAvatar}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-semibold text-white whitespace-nowrap group-hover:text-[#FF6B00] transition-colors flex items-center gap-1">
                                                            {order.customer}
                                                        </p>
                                                        <p className="text-[11px]" style={{ color: '#64748B' }}>{order.vendorCity}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Vendor */}
                                            <td className="px-4 py-3.5">
                                                <p className="text-xs font-medium text-white whitespace-nowrap">{order.vendor}</p>
                                                <p className="text-[11px]" style={{ color: '#64748B' }}>{order.vendorCategory}</p>
                                            </td>

                                            {/* Rider */}
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className="text-xs font-medium whitespace-nowrap"
                                                    style={{ color: order.rider === 'Unassigned' ? '#EF4444' : '#94A3B8' }}
                                                >
                                                    {order.rider}
                                                </span>
                                            </td>

                                            {/* Status */}
                                            <td className="px-4 py-3.5">
                                                <span className={`status-${order.status} text-[11px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap`}>
                                                    {STATUS_LABELS[order.status]}
                                                </span>
                                            </td>

                                            {/* ETA */}
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className="flex items-center gap-1 text-xs whitespace-nowrap"
                                                    style={{ color: order.eta === 'Done' ? '#10B981' : order.eta === '—' ? '#64748B' : '#94A3B8' }}
                                                >
                                                    {order.eta !== 'Done' && order.eta !== '—' && <Clock size={11} />}
                                                    {order.eta}
                                                </span>
                                            </td>

                                            {/* Location */}
                                            <td className="px-4 py-3.5">
                                                <span className="text-xs whitespace-nowrap" style={{ color: '#64748B' }}>{order.location.split(',')[0]}</span>
                                            </td>

                                            {/* Payment */}
                                            <td className="px-4 py-3.5">
                                                <div>
                                                    <span className={`payment-${order.paymentStatus} text-[11px] font-semibold px-2 py-0.5 rounded-lg`}>
                                                        {order.paymentStatus.toUpperCase()}
                                                    </span>
                                                    <p className="text-[11px] mt-0.5" style={{ color: '#64748B' }}>{order.paymentMethod}</p>
                                                </div>
                                            </td>

                                            {/* Priority */}
                                            <td className="px-4 py-3.5">
                                                <span className={`priority-${order.priority} text-[11px] font-semibold px-2 py-0.5 rounded-lg`}>
                                                    {PRIORITY_LABELS[order.priority]}
                                                </span>
                                            </td>

                                            {/* Amount */}
                                            <td className="px-4 py-3.5">
                                                <span className="text-sm font-bold tabular-nums text-white">{order.amount}</span>
                                                <p className="text-[11px]" style={{ color: '#64748B' }}>{order.items} item{order.items > 1 ? 's' : ''}</p>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => setDrawerOrder(order)}
                                                        title="View order details"
                                                        className="p-1.5 rounded-lg transition-colors"
                                                        style={{ color: '#64748B' }}
                                                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#F8FAFC'; }}
                                                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                    {order.rider !== 'Unassigned' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                                                        <button
                                                            onClick={() => setMapOrder(order)}
                                                            title="Track on map"
                                                            className="p-1.5 rounded-lg transition-colors"
                                                            style={{ color: '#64748B' }}
                                                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,107,0,0.1)'; e.currentTarget.style.color = '#FF6B00'; }}
                                                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                                                        >
                                                            <MapPin size={14} />
                                                        </button>
                                                    )}
                                                    {order.rider === 'Unassigned' && (
                                                        <button
                                                            onClick={() => toast.info(`Assign rider to ${order.id}`)}
                                                            title="Assign rider"
                                                            className="p-1.5 rounded-lg transition-colors"
                                                            style={{ color: '#64748B' }}
                                                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(59,130,246,0.1)'; e.currentTarget.style.color = '#3B82F6'; }}
                                                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                                                        >
                                                            <UserCheck size={14} />
                                                        </button>
                                                    )}
                                                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                                        <button
                                                            onClick={() => toast.error(`Cancel order ${order.id}?`)}
                                                            title="Cancel order"
                                                            className="p-1.5 rounded-lg transition-colors"
                                                            style={{ color: '#64748B' }}
                                                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#EF4444'; }}
                                                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                                                        >
                                                            <XCircle size={14} />
                                                        </button>
                                                    )}
                                                    <button
                                                        className="p-1.5 rounded-lg transition-colors"
                                                        style={{ color: '#64748B' }}
                                                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#F8FAFC'; }}
                                                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                                                    >
                                                        <MoreHorizontal size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* Expanded row: Timeline */}
                                        {expandedId === order.id && (
                                            <tr key={`${order.id}-expanded`} style={{ background: 'rgba(255,107,0,0.03)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                                <td colSpan={12} className="px-8 py-5">
                                                    <div className="flex flex-col sm:flex-row gap-6">
                                                        <div className="flex-1">
                                                            <p className="text-[11px] font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748B' }}>
                                                                Order Timeline
                                                            </p>
                                                            <div className="flex gap-4 overflow-x-auto scrollbar-thin pb-2">
                                                                {order.timeline.map((step, idx) => {
                                                                    const isLast = idx === order.timeline.length - 1;
                                                                    return (
                                                                        <div key={`tl-${order.id}-${step.status}-${idx}`} className="flex items-start gap-2 shrink-0">
                                                                            <div className="flex flex-col items-center">
                                                                                <div
                                                                                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold"
                                                                                    style={{
                                                                                        background: step.active
                                                                                            ? 'rgba(255,107,0,0.2)'
                                                                                            : step.done
                                                                                                ? 'rgba(16,185,129,0.2)'
                                                                                                : 'rgba(255,255,255,0.05)',
                                                                                        border: `1.5px solid ${step.active ? '#FF6B00' : step.done ? '#10B981' : 'rgba(255,255,255,0.1)'}`,
                                                                                        color: step.active ? '#FF6B00' : step.done ? '#10B981' : '#374151',
                                                                                    }}
                                                                                >
                                                                                    {idx + 1}
                                                                                </div>
                                                                                {!isLast && (
                                                                                    <div className="h-px w-8 mt-3.5 shrink-0" style={{ background: step.done ? '#10B981' : 'rgba(255,255,255,0.1)' }} />
                                                                                )}
                                                                            </div>
                                                                            <div className="min-w-[90px]">
                                                                                <p className="text-[11px] font-semibold leading-tight" style={{ color: step.done || step.active ? '#F8FAFC' : '#374151' }}>
                                                                                    {step.label}
                                                                                </p>
                                                                                <p className="text-[10px] mt-0.5" style={{ color: '#64748B' }}>{step.time}</p>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col gap-2 sm:w-48">
                                                            <button
                                                                onClick={() => setDrawerOrder(order)}
                                                                className="w-full py-2 rounded-xl text-xs font-semibold text-center transition-all"
                                                                style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                                                            >
                                                                View Full Details
                                                            </button>
                                                            {order.rider !== 'Unassigned' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                                                                <button
                                                                    onClick={() => setMapOrder(order)}
                                                                    className="w-full py-2 rounded-xl text-xs font-semibold text-center transition-all"
                                                                    style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)' }}
                                                                >
                                                                    Track on Map
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div
                    className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t"
                    style={{ borderColor: 'rgba(255,255,255,0.06)' }}
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xs" style={{ color: '#64748B' }}>
                            Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} orders
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="text-xs" style={{ color: '#64748B' }}>Rows per page:</span>
                            <select
                                value={pageSize}
                                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                                className="text-xs px-2 py-1.5 rounded-lg outline-none cursor-pointer"
                                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#F8FAFC' }}
                            >
                                {PAGE_SIZE_OPTIONS.map((s) => (
                                    <option key={`ps-${s}`} value={s} style={{ background: '#1A1A24' }}>{s}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setPage(1)}
                            disabled={page === 1}
                            className="px-2 py-1.5 rounded-lg text-xs nav-item disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            First
                        </button>
                        <button
                            onClick={() => setPage(page - 1)}
                            disabled={page === 1}
                            className="p-1.5 rounded-lg nav-item disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft size={14} />
                        </button>

                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNum: number;
                            if (totalPages <= 5) pageNum = i + 1;
                            else if (page <= 3) pageNum = i + 1;
                            else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                            else pageNum = page - 2 + i;
                            return (
                                <button
                                    key={`page-${pageNum}`}
                                    onClick={() => setPage(pageNum)}
                                    className="w-8 h-8 rounded-lg text-xs font-semibold transition-all"
                                    style={page === pageNum
                                        ? { background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white' }
                                        : { color: '#64748B' }}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}

                        <button
                            onClick={() => setPage(page + 1)}
                            disabled={page === totalPages || totalPages === 0}
                            className="p-1.5 rounded-lg nav-item disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronRight size={14} />
                        </button>
                        <button
                            onClick={() => setPage(totalPages)}
                            disabled={page === totalPages || totalPages === 0}
                            className="px-2 py-1.5 rounded-lg text-xs nav-item disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            Last
                        </button>
                    </div>
                </div>
            </div>

            {/* Order Detail Drawer */}
            {drawerOrder && (
                <OrderDetailDrawer
                    order={drawerOrder}
                    onClose={() => setDrawerOrder(null)}
                    onOpenMap={() => { setMapOrder(drawerOrder); setDrawerOrder(null); }}
                />
            )}

            {/* Map Modal */}
            {mapOrder && (
                <MapModal
                    order={mapOrder}
                    onClose={() => setMapOrder(null)}
                />
            )}
        </div>
    );
}