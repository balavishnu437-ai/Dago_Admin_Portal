'use client';

import React from 'react';
import { X, Phone, MapPin, Package, CreditCard, Clock, Store } from 'lucide-react';
import type { Order } from './orderData';
import OrderTimeline from './OrderTimeline';
import Icon from '@/components/ui/AppIcon';


interface OrderDetailDrawerProps {
    order: Order;
    onClose: () => void;
    onOpenMap: () => void;
}

const STATUS_LABELS: Record<string, string> = {
    pending: 'Pending', accepted: 'Accepted', preparing: 'Preparing',
    shopping: 'Shopping', pickedup: 'Picked Up', ontheway: 'On The Way',
    delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function OrderDetailDrawer({ order, onClose, onOpenMap }: OrderDetailDrawerProps) {
    return (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
            <div
                className="w-full max-w-md h-full overflow-y-auto scrollbar-thin slide-up"
                style={{ background: 'rgba(18,18,28,0.99)', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
            >
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b" style={{ background: 'rgba(18,18,28,0.99)', borderColor: 'rgba(255,255,255,0.08)' }}>
                    <div>
                        <h3 className="text-sm font-bold text-white font-mono">{order.id}</h3>
                        <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Placed at {order.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`status-${order.status} text-[11px] font-semibold px-2.5 py-1 rounded-lg`}>
                            {STATUS_LABELS[order.status]}
                        </span>
                        <button onClick={onClose} className="p-2 rounded-xl nav-item">
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className="p-5 space-y-5">
                    {/* Customer */}
                    <div className="glass-card p-4 space-y-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>Customer</p>
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                            >
                                {order.customerAvatar}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white">{order.customer}</p>
                                <p className="text-xs" style={{ color: '#64748B' }}>{order.customerPhone}</p>
                            </div>
                            <button className="p-2 rounded-xl" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>
                                <Phone size={14} />
                            </button>
                        </div>
                        <div className="flex items-start gap-2 pt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                            <MapPin size={13} className="mt-0.5 shrink-0" style={{ color: '#64748B' }} />
                            <p className="text-xs" style={{ color: '#94A3B8' }}>{order.location}</p>
                        </div>
                    </div>

                    {/* Vendor */}
                    <div className="glass-card p-4 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>Vendor</p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(245,158,11,0.15)' }}>
                                <Store size={18} style={{ color: '#F59E0B' }} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white">{order.vendor}</p>
                                <p className="text-xs" style={{ color: '#64748B' }}>{order.vendorCategory} · {order.vendorCity}</p>
                            </div>
                        </div>
                    </div>

                    {/* Rider */}
                    <div className="glass-card p-4 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>Delivery Partner</p>
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                                style={{ background: order.rider === 'Unassigned' ? 'rgba(239,68,68,0.2)' : 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                            >
                                {order.rider === 'Unassigned' ? '?' : order.rider.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold" style={{ color: order.rider === 'Unassigned' ? '#EF4444' : '#F8FAFC' }}>
                                    {order.rider}
                                </p>
                                {order.riderPhone !== '—' && (
                                    <p className="text-xs" style={{ color: '#64748B' }}>{order.riderPhone}</p>
                                )}
                            </div>
                            {order.rider !== 'Unassigned' ? (
                                <div className="flex gap-2">
                                    <button className="p-2 rounded-xl" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>
                                        <Phone size={14} />
                                    </button>
                                    <button
                                        onClick={onOpenMap}
                                        className="p-2 rounded-xl text-xs font-medium"
                                        style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00' }}
                                    >
                                        <MapPin size={14} />
                                    </button>
                                </div>
                            ) : (
                                <button
                                    className="text-xs px-3 py-1.5 rounded-lg font-medium"
                                    style={{ background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                                >
                                    Assign
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Order Info */}
                    <div className="glass-card p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748B' }}>Order Details</p>
                        <div className="space-y-2.5">
                            {[
                                { icon: Package, label: 'Items', value: `${order.items} item${order.items > 1 ? 's' : ''}` },
                                { icon: CreditCard, label: 'Payment', value: `${order.paymentMethod} · ${order.paymentStatus.toUpperCase()}` },
                                { icon: Clock, label: 'ETA', value: order.eta === 'Done' ? 'Delivered' : order.eta },
                            ].map((row) => {
                                const Icon = row.icon;
                                return (
                                    <div key={`detail-${row.label}`} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Icon size={13} style={{ color: '#64748B' }} />
                                            <span className="text-xs" style={{ color: '#64748B' }}>{row.label}</span>
                                        </div>
                                        <span className="text-xs font-semibold text-white">{row.value}</span>
                                    </div>
                                );
                            })}
                            <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                                <span className="text-sm font-semibold text-white">Total Amount</span>
                                <span className="text-base font-bold tabular-nums" style={{ color: '#FF6B00' }}>{order.amount}</span>
                            </div>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="glass-card p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider mb-4" style={{ color: '#64748B' }}>Order Timeline</p>
                        <OrderTimeline steps={order.timeline} isCancelled={order.status === 'cancelled'} />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
                            style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                        >
                            Edit Order
                        </button>
                        <button
                            className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
                            style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                            Cancel Order
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}