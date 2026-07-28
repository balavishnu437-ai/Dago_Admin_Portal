import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';
import { getDashboardOrders } from '@/lib/api';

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

    useEffect(() => {
        getDashboardOrders()
            .then(data => {
                if (Array.isArray(data)) setOrders(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
    const displayedOrders = (filter === 'active' ? (activeOrders.length > 0 ? activeOrders : orders) : orders).slice(0, 10);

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
                                        className="border-b transition-colors cursor-pointer"
                                        style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                                    >
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-mono font-semibold" style={{ color: '#FF6B00' }}>
                                                #DG{order.id.substring(0, 8).toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-medium text-white whitespace-nowrap">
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
        </div>
    );
}