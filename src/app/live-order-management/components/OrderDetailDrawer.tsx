'use client';

import React, { useState } from 'react';
import {
    X, Phone, MapPin, Package, CreditCard, Clock, Store,
    Bike, User, Mail, CheckCircle2, AlertCircle, MessageCircle,
    Receipt, Copy, Check, ExternalLink, ShieldCheck, ChevronRight
} from 'lucide-react';
import type { Order, OrderItem } from './orderData';
import OrderTimeline from './OrderTimeline';
import { toast } from 'sonner';

interface OrderDetailDrawerProps {
    order: Order;
    onClose: () => void;
    onOpenMap: () => void;
}

const STATUS_LABELS: Record<string, string> = {
    pending: 'Pending',
    accepted: 'Accepted',
    preparing: 'Preparing',
    shopping: 'Shopping',
    pickedup: 'Picked Up',
    ontheway: 'On The Way',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
};

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    pending: { bg: 'rgba(234,179,8,0.12)', text: '#EAB308', border: 'rgba(234,179,8,0.25)' },
    accepted: { bg: 'rgba(59,130,246,0.12)', text: '#3B82F6', border: 'rgba(59,130,246,0.25)' },
    preparing: { bg: 'rgba(249,115,22,0.12)', text: '#F97316', border: 'rgba(249,115,22,0.25)' },
    shopping: { bg: 'rgba(168,85,247,0.12)', text: '#A855F7', border: 'rgba(168,85,247,0.25)' },
    pickedup: { bg: 'rgba(14,165,233,0.12)', text: '#0EA5E9', border: 'rgba(14,165,233,0.25)' },
    ontheway: { bg: 'rgba(255,107,0,0.15)', text: '#FF6B00', border: 'rgba(255,107,0,0.3)' },
    delivered: { bg: 'rgba(16,185,129,0.12)', text: '#10B981', border: 'rgba(16,185,129,0.25)' },
    cancelled: { bg: 'rgba(239,68,68,0.12)', text: '#EF4444', border: 'rgba(239,68,68,0.25)' },
};

export default function OrderDetailDrawer({ order, onClose, onOpenMap }: OrderDetailDrawerProps) {
    const [copied, setCopied] = useState(false);

    const handleCopyId = () => {
        navigator.clipboard.writeText(order.id);
        setCopied(true);
        toast.success(`Copied order ID ${order.id}`);
        setTimeout(() => setCopied(false), 2000);
    };

    // Calculate items list and fee breakdown if not already defined
    const rawAmountNum = parseFloat(order.amount.replace(/[^\d.]/g, '')) || 0;
    
    // Items
    const itemsList: OrderItem[] = order.itemsList && order.itemsList.length > 0
        ? order.itemsList
        : [
            {
                id: 'fallback-item-1',
                name: `${order.vendor} Special Item`,
                quantity: order.items || 1,
                price: rawAmountNum ? Math.round(rawAmountNum / (order.items || 1)) : 180,
                totalPrice: rawAmountNum || 180,
                isVeg: true,
            }
        ];

    // Fees
    const calculatedSubtotal = itemsList.reduce((acc, it) => acc + (it.totalPrice || (it.price * it.quantity)), 0);
    const fees = order.fees || {
        subtotal: calculatedSubtotal || rawAmountNum,
        deliveryFee: rawAmountNum > 500 ? 0 : 35,
        platformFee: 10,
        gstTax: Math.round((calculatedSubtotal || rawAmountNum) * 0.05),
        discount: 0,
        total: rawAmountNum || calculatedSubtotal,
    };

    const statusStyle = STATUS_COLORS[order.status] || STATUS_COLORS.pending;

    const handlePrintSlip = () => {
        window.print();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg h-full overflow-y-auto scrollbar-thin slide-up flex flex-col"
                style={{ background: '#0F0F17', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b shrink-0"
                    style={{ background: 'rgba(15,15,23,0.96)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.08)' }}
                >
                    <div className="flex items-center gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-base font-bold text-white font-mono tracking-wide">{order.id}</span>
                                <button
                                    onClick={handleCopyId}
                                    title="Copy Order ID"
                                    className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                                >
                                    {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                                </button>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">Placed at {order.createdAt}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span
                            className="text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 capitalize"
                            style={{ background: statusStyle.bg, color: statusStyle.text, border: `1px solid ${statusStyle.border}` }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: statusStyle.text }} />
                            {STATUS_LABELS[order.status] || order.status}
                        </span>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="p-6 space-y-5 flex-1">
                    {/* Quick Stats Highlights */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="glass-card p-3.5 rounded-2xl text-center border border-white/5 bg-white/[0.02]">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Fee</p>
                            <p className="text-lg font-bold text-[#FF6B00] mt-0.5">{order.amount}</p>
                            <span className="text-[10px] text-slate-500">{order.paymentMethod}</span>
                        </div>
                        <div className="glass-card p-3.5 rounded-2xl text-center border border-white/5 bg-white/[0.02]">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Items</p>
                            <p className="text-lg font-bold text-white mt-0.5">{itemsList.reduce((sum, it) => sum + it.quantity, 0)}</p>
                            <span className="text-[10px] text-slate-500">{itemsList.length} unique items</span>
                        </div>
                        <div className="glass-card p-3.5 rounded-2xl text-center border border-white/5 bg-white/[0.02]">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Est. Time</p>
                            <p className="text-lg font-bold text-emerald-400 mt-0.5">{order.eta}</p>
                            <span className="text-[10px] text-slate-500 capitalize">{order.status}</span>
                        </div>
                    </div>

                    {/* Customer Information Card */}
                    <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                                <User size={13} /> Customer Details
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                <ShieldCheck size={11} /> Verified Customer
                            </span>
                        </div>

                        <div className="flex items-start gap-3.5">
                            <div
                                className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-lg"
                                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                            >
                                {order.customerAvatar}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-bold text-white truncate">{order.customer}</h4>
                                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                                    <Phone size={11} className="text-slate-500" />
                                    {order.customerPhone}
                                </p>
                                {order.customerEmail && (
                                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                                        <Mail size={11} className="text-slate-500" />
                                        {order.customerEmail}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5">
                                {order.customerPhone && order.customerPhone !== '—' && (
                                    <a
                                        href={`tel:${order.customerPhone.replace(/\s+/g, '')}`}
                                        title="Call Customer"
                                        className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-all border border-emerald-500/20"
                                    >
                                        <Phone size={14} />
                                    </a>
                                )}
                                {order.customerPhone && order.customerPhone !== '—' && (
                                    <a
                                        href={`https://wa.me/${order.customerPhone.replace(/[^\d]/g, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title="WhatsApp Customer"
                                        className="p-2.5 rounded-xl bg-emerald-600/15 text-emerald-300 hover:bg-emerald-600/25 transition-all border border-emerald-600/20"
                                    >
                                        <MessageCircle size={14} />
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        <div className="flex items-start gap-2 pt-2.5 border-t border-white/5">
                            <MapPin size={14} className="mt-0.5 shrink-0 text-[#FF6B00]" />
                            <div className="flex-1">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Delivery Address</p>
                                <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">{order.location}</p>
                            </div>
                        </div>
                    </div>

                    {/* Ordered Items Breakdown */}
                    <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-3">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                                <Package size={13} /> Ordered Items
                            </span>
                            <span className="text-xs font-semibold text-slate-400">
                                {itemsList.length} item{itemsList.length > 1 ? 's' : ''}
                            </span>
                        </div>

                        <div className="space-y-2">
                            {itemsList.map((item, idx) => {
                                const itemTotal = item.totalPrice || (item.price * item.quantity);
                                return (
                                    <div
                                        key={item.id || idx}
                                        className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 transition-all flex items-start justify-between gap-3"
                                    >
                                        <div className="flex items-start gap-2.5 min-w-0">
                                            {/* Veg / Non-Veg Indicator */}
                                            <div className="mt-1 shrink-0">
                                                <div
                                                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                                        item.isVeg === false
                                                            ? 'border-red-500/60 bg-red-950/20'
                                                            : 'border-emerald-500/60 bg-emerald-950/20'
                                                    }`}
                                                >
                                                    <div
                                                        className={`w-1.5 h-1.5 rounded-full ${
                                                            item.isVeg === false ? 'bg-red-500' : 'bg-emerald-500'
                                                        }`}
                                                    />
                                                </div>
                                            </div>

                                            {/* Item Info */}
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-1.5 py-0.5 rounded-md bg-[#FF6B00]/15 text-[#FF6B00] font-bold text-[11px]">
                                                        {item.quantity}x
                                                    </span>
                                                    <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                                                </div>
                                                <p className="text-[11px] text-slate-400 mt-0.5 pl-7">
                                                    ₹{item.price.toLocaleString('en-IN')} each
                                                </p>
                                                {item.notes && (
                                                    <p className="text-[10px] text-amber-400/90 italic mt-0.5 pl-7">
                                                        Note: {item.notes}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <p className="text-xs font-bold text-white tabular-nums">
                                                ₹{itemTotal.toLocaleString('en-IN')}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Total Fee & Payment Breakdown */}
                    <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-3">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                                <CreditCard size={13} /> Bill & Fee Breakdown
                            </span>
                            <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                    order.paymentStatus === 'paid'
                                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                        : order.paymentStatus === 'cod'
                                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                }`}
                            >
                                {order.paymentStatus === 'paid' ? 'PAID' : order.paymentStatus === 'cod' ? 'CASH ON DELIVERY' : 'PAYMENT PENDING'}
                            </span>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between text-slate-300">
                                <span>Items Subtotal</span>
                                <span className="font-semibold text-white tabular-nums">₹{fees.subtotal.toLocaleString('en-IN')}</span>
                            </div>

                            <div className="flex items-center justify-between text-slate-400">
                                <span className="flex items-center gap-1">
                                    Delivery Partner Fee
                                    {fees.deliveryFee === 0 && (
                                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">FREE</span>
                                    )}
                                </span>
                                <span className="font-medium text-slate-300 tabular-nums">
                                    {fees.deliveryFee === 0 ? '₹0' : `₹${fees.deliveryFee.toLocaleString('en-IN')}`}
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-slate-400">
                                <span>Platform & Packaging Fee</span>
                                <span className="font-medium text-slate-300 tabular-nums">₹{fees.platformFee.toLocaleString('en-IN')}</span>
                            </div>

                            <div className="flex items-center justify-between text-slate-400">
                                <span>Taxes & GST (5%)</span>
                                <span className="font-medium text-slate-300 tabular-nums">₹{fees.gstTax.toLocaleString('en-IN')}</span>
                            </div>

                            {fees.discount > 0 && (
                                <div className="flex items-center justify-between text-emerald-400">
                                    <span>Discount / Coupon Applied</span>
                                    <span className="font-semibold tabular-nums">-₹{fees.discount.toLocaleString('en-IN')}</span>
                                </div>
                            )}

                            {/* Total Grand Fee */}
                            <div
                                className="flex items-center justify-between pt-3 border-t border-white/10 mt-2"
                                style={{ background: 'rgba(255,107,0,0.04)', padding: '10px 12px', borderRadius: '12px' }}
                            >
                                <div>
                                    <span className="text-sm font-bold text-white">Grand Total Fee</span>
                                    <p className="text-[10px] text-slate-400">Payment via {order.paymentMethod}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xl font-extrabold text-[#FF6B00] tabular-nums tracking-tight">
                                        {order.amount.startsWith('₹') ? order.amount : `₹${order.amount}`}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Vendor / Restaurant Info */}
                    <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                            <Store size={13} /> Vendor / Restaurant
                        </span>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-500/15 text-amber-400 border border-amber-500/20">
                                <Store size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-white truncate">{order.vendor}</p>
                                <p className="text-xs text-slate-400">
                                    {order.vendorCategory} · {order.vendorCity}
                                </p>
                                {order.vendorAddress && (
                                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{order.vendorAddress}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Delivery Partner / Rider */}
                    <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                            <Bike size={13} /> Delivery Partner
                        </span>
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-md"
                                style={{
                                    background: order.rider === 'Unassigned'
                                        ? 'rgba(239,68,68,0.2)'
                                        : 'linear-gradient(135deg, #FF6B00, #FF8C00)'
                                }}
                            >
                                {order.rider === 'Unassigned' ? '?' : order.rider.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold" style={{ color: order.rider === 'Unassigned' ? '#EF4444' : '#F8FAFC' }}>
                                    {order.rider}
                                </p>
                                {order.riderPhone && order.riderPhone !== '—' && (
                                    <p className="text-xs text-slate-400 flex items-center gap-1">
                                        <Phone size={10} /> {order.riderPhone}
                                    </p>
                                )}
                            </div>

                            {order.rider !== 'Unassigned' ? (
                                <div className="flex items-center gap-1.5">
                                    {order.riderPhone && order.riderPhone !== '—' && (
                                        <a
                                            href={`tel:${order.riderPhone.replace(/\s+/g, '')}`}
                                            title="Call Delivery Partner"
                                            className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-all border border-emerald-500/20"
                                        >
                                            <Phone size={13} />
                                        </a>
                                    )}
                                    <button
                                        onClick={onOpenMap}
                                        title="Track on Map"
                                        className="p-2 rounded-xl text-xs font-medium bg-[#FF6B00]/15 text-[#FF6B00] hover:bg-[#FF6B00]/25 transition-all border border-[#FF6B00]/25 flex items-center gap-1"
                                    >
                                        <MapPin size={13} />
                                        <span>Map</span>
                                    </button>
                                </div>
                            ) : (
                                <span className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/20">
                                    Pending Rider
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="glass-card p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B00] flex items-center gap-1.5">
                            <Clock size={13} /> Live Order Timeline
                        </span>
                        <OrderTimeline steps={order.timeline} isCancelled={order.status === 'cancelled'} />
                    </div>
                </div>

                {/* Footer Action Buttons */}
                <div
                    className="p-4 border-t shrink-0 flex items-center gap-3"
                    style={{ background: 'rgba(15,15,23,0.98)', borderColor: 'rgba(255,255,255,0.08)' }}
                >
                    {order.rider !== 'Unassigned' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <button
                            onClick={onOpenMap}
                            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white transition-all shadow-lg flex items-center justify-center gap-2 hover:opacity-95"
                            style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                        >
                            <MapPin size={14} /> Track Live Rider
                        </button>
                    )}
                    <button
                        onClick={handlePrintSlip}
                        className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center gap-1.5"
                    >
                        <Receipt size={14} /> Print Receipt
                    </button>
                    <button
                        onClick={onClose}
                        className="py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}