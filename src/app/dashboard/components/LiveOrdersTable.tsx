import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { getDashboardOrders } from '@/lib/api';
import OrderDetailDrawer from '@/app/live-order-management/components/OrderDetailDrawer';
import type { Order, OrderItem } from '@/app/live-order-management/components/orderData';
import { io } from 'socket.io-client';
import { toast } from 'sonner';

const STATUS_LABELS: Record<string, string> = {
    pending: 'Pending', confirmed: 'Accepted', preparing: 'Preparing',
    shopping: 'Shopping', pickedup: 'Picked Up', out_for_delivery: 'On The Way',
    delivered: 'Delivered', cancelled: 'Cancelled',
};

const MAP_STATUS_CLASSES: Record<string, string> = {
    pending: 'pending', confirmed: 'accepted', preparing: 'preparing',
    shopping: 'shopping', pickedup: 'pickedup', out_for_delivery: 'ontheway',
    delivered: 'delivered', cancelled: 'cancelled',
};

export default function LiveOrdersTable() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'active' | 'all'>('active');
    const [drawerOrder, setDrawerOrder] = useState<Order | null>(null);

    const fetchLiveOrders = () => {
        getDashboardOrders()
            .then(data => {
                const list = Array.isArray(data) ? data : (data?.orders || data?.data || []);
                setOrders(list);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchLiveOrders();

        const pollTimer = setInterval(fetchLiveOrders, 3000);

        const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';
        const socket = io(wsUrl, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
        });

        const joinAdmin = () => {
            socket.emit('join:admin');
        };

        socket.on('connect', joinAdmin);
        joinAdmin();

        const handleNew = (newOrder: any) => {
            if (!newOrder) return;
            const orderIdStr = newOrder.id ? (newOrder.id.startsWith('#') ? newOrder.id : `#DG${newOrder.id.substring(0, 8).toUpperCase()}`) : 'New Order';
            toast.success(`🔔 New Live Order: ${orderIdStr}`);
            fetchLiveOrders();
        };

        socket.on('order:new', handleNew);
        socket.on('order_created', handleNew);
        socket.on('order:created', handleNew);
        socket.on('order:status_changed', fetchLiveOrders);

        return () => {
            clearInterval(pollTimer);
            socket.disconnect();
        };
    }, []);

    const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
    const displayedOrders = (filter === 'active' ? (activeOrders.length > 0 ? activeOrders : orders) : orders).slice(0, 10);

    const convertToDrawerOrder = (o: any): Order => {
        const statusKey = (o.status || 'pending').toLowerCase();
        const riderName = o.deliveries?.[0]?.deliveryPartner?.name ?? 'Assigned to Fleet';
        const riderPhone = o.deliveries?.[0]?.deliveryPartner?.phoneNumber ?? '—';
        const storeName = o.restaurant?.name ?? o.store?.name ?? 'DaGo Partner';
        const storeCategory = o.restaurant ? 'Restaurant' : 'Grocery';
        const totalAmount = `₹${o.totalAmount || 0}`;
        const paymentStatus = o.payments?.[0]?.status === 'COMPLETED' ? 'paid' : (o.payments?.[0]?.paymentMethod === 'CASH' ? 'cod' : 'pending');
        const paymentMethod = o.payments?.[0]?.paymentMethod ?? 'Cash';
        
        const rawItems = o.orderItems || o.items || [];
        const itemsList: OrderItem[] = Array.isArray(rawItems) && rawItems.length > 0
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
                    name: `${storeName} Special Combo`,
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

        return {
            id: `#DG${(o.id || 'ORDER').substring(0, 8).toUpperCase()}`,
            customer: o.customer?.name ?? 'Customer',
            customerPhone: o.customer?.user?.phoneNumber ?? o.customer?.phoneNumber ?? '—',
            customerEmail: o.customer?.user?.email ?? o.customer?.email ?? '',
            customerAvatar: o.customer?.name ? o.customer.name.substring(0, 2).toUpperCase() : 'CU',
            vendor: storeName,
            vendorCategory: storeCategory,
            vendorCity: o.restaurant?.city ?? o.store?.city ?? 'Dindigul',
            vendorAddress: o.restaurant?.address ?? o.store?.address ?? '',
            rider: riderName,
            riderPhone: riderPhone,
            status: (MAP_STATUS_CLASSES[statusKey] || 'pending') as any,
            eta: o.status === 'DELIVERED' ? 'Done' : (o.status === 'PREPARING' ? '20 min' : (o.status === 'OUT_FOR_DELIVERY' ? '12 min' : '15 min')),
            location: o.deliveryAddress?.addressLine1 ?? 'Dindigul',
            paymentStatus: paymentStatus as any,
            paymentMethod: paymentMethod as any,
            amount: totalAmount,
            items: itemsList.reduce((sum: number, it: any) => sum + it.quantity, 0),
            itemsList,
            fees: {
                subtotal,
                deliveryFee,
                platformFee,
                gstTax,
                discount,
                total: computedTotal,
            },
            priority: 'medium',
            createdAt: o.createdAt ? new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
            timeline: [
                { status: 'placed', label: 'Order Placed', time: o.createdAt ? new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently', done: true, active: false },
                { status: 'accepted', label: 'Vendor Accepted', time: '—', done: statusKey !== 'pending', active: statusKey === 'confirmed' },
                { status: 'preparing', label: 'Preparing', time: '—', done: ['preparing', 'shopping', 'pickedup', 'out_for_delivery', 'delivered'].includes(statusKey), active: statusKey === 'preparing' },
                { status: 'pickedup', label: 'Picked Up by Rider', time: '—', done: ['pickedup', 'out_for_delivery', 'delivered'].includes(statusKey), active: statusKey === 'pickedup' },
                { status: 'ontheway', label: 'On The Way', time: '—', done: ['out_for_delivery', 'delivered'].includes(statusKey), active: statusKey === 'out_for_delivery' },
                { status: 'delivered', label: 'Delivered', time: '—', done: statusKey === 'delivered', active: false },
            ],
            raw: o
        };
    };

    return (
        <div className="glass-card overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 border-b gap-3" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#FF6B00' }} />
                        <h3 className="text-sm font-semibold text-white">Live Orders</h3>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-medium" style={{ background: 'rgba(255,107,0,0.15)', color: '#FF6B00' }}>
                        {activeOrders.length} active in-flight
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <button
                            suppressHydrationWarning
                            onClick={() => setFilter('active')}
                            className="px-3 py-1 text-xs font-semibold rounded-md transition-all"
                            style={filter === 'active' ? { background: '#FF6B00', color: '#FFF' } : { color: '#94A3B8' }}
                        >
                            Active ({activeOrders.length})
                        </button>
                        <button
                            suppressHydrationWarning
                            onClick={() => setFilter('all')}
                            className="px-3 py-1 text-xs font-semibold rounded-md transition-all"
                            style={filter === 'all' ? { background: '#FF6B00', color: '#FFF' } : { color: '#94A3B8' }}
                        >
                            All ({orders.length})
                        </button>
                    </div>
                    <Link
                        href="/live-order-management"
                        className="flex items-center gap-1.5 text-xs font-medium hover:underline transition-colors"
                        style={{ color: '#FF6B00' }}
                    >
                        View all <ArrowRight size={12} />
                    </Link>
                </div>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
                {loading ? (
                    <div className="p-8 text-center text-xs text-[var(--muted-foreground)]">Loading orders...</div>
                ) : displayedOrders.length === 0 ? (
                    <div className="p-8 text-center text-xs text-[#94A3B8]">No active orders right now.</div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                {['Order ID', 'Customer', 'Vendor', 'Rider', 'Status', 'ETA', 'City', 'Amount'].map((h) => (
                                    <th key={`th-live-${h}`} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: '#64748B' }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {displayedOrders.map((order) => {
                                const statusKey = (order.status || 'PENDING').toLowerCase();
                                const riderName = order.deliveries?.[0]?.deliveryPartner?.name ?? 'Assigned to Fleet';
                                const eta = order.status === 'DELIVERED' ? 'Done' : (order.status === 'PREPARING' ? '20 min' : (order.status === 'OUT_FOR_DELIVERY' ? '12 min' : '15 min'));
                                const totalAmount = `₹${order.totalAmount}`;
                                const storeName = order.restaurant?.name ?? order.store?.name ?? 'DaGo Partner';
                                const city = order.restaurant?.city ?? order.store?.city ?? 'Dindigul';

                                return (
                                    <tr
                                        key={order.id}
                                        onClick={() => setDrawerOrder(convertToDrawerOrder(order))}
                                        className="border-b transition-colors cursor-pointer group"
                                        style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                                        title="Click to view order details and fee breakdown"
                                    >
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-mono font-semibold group-hover:underline" style={{ color: '#FF6B00' }}>
                                                #DG{order.id.substring(0, 8).toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-medium text-white group-hover:text-[#FF6B00] transition-colors whitespace-nowrap">
                                                {order.customer?.name ?? 'Customer'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs" style={{ color: '#94A3B8' }}>{storeName}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs whitespace-nowrap font-medium" style={{ color: riderName === 'Assigned to Fleet' ? '#F59E0B' : '#10B981' }}>
                                                {riderName}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`status-${MAP_STATUS_CLASSES[statusKey] || 'pending'} text-[11px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap`}>
                                                {STATUS_LABELS[statusKey] || order.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="flex items-center gap-1 text-xs whitespace-nowrap" style={{ color: eta === 'Done' ? '#10B981' : '#94A3B8' }}>
                                                {eta !== 'Done' && <Clock size={11} />}
                                                {eta}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs" style={{ color: '#64748B' }}>{city}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-semibold tabular-nums text-white">{totalAmount}</span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Order Detail Drawer */}
            {drawerOrder && (
                <OrderDetailDrawer
                    order={drawerOrder}
                    onClose={() => setDrawerOrder(null)}
                    onOpenMap={() => setDrawerOrder(null)}
                />
            )}
        </div>
    );
}