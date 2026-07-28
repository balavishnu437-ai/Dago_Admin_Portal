'use client';

import React from 'react';
import { X, MapPin, Navigation, Phone, Star } from 'lucide-react';
import type { Order } from './orderData';

import dynamic from 'next/dynamic';

const LeafletMap = dynamic(() => import('./LeafletMap'), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center w-full h-full text-xs font-semibold" style={{ color: '#64748B' }}>
            Loading Live Map...
        </div>
    )
});

interface MapModalProps {
    order: Order;
    onClose: () => void;
}

export default function MapModal({ order, onClose }: MapModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
            <div
                className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl fade-in"
                style={{ background: 'rgba(26,26,36,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <div>
                        <h3 className="text-sm font-semibold text-white">Live Tracking — {order.id}</h3>
                        <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{order.location}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl nav-item">
                        <X size={16} />
                    </button>
                </div>

                {/* Map Container */}
                <div
                    className="relative flex items-center justify-center overflow-hidden"
                    style={{ height: 320, background: 'rgba(15,15,22,0.8)' }}
                >
                    <LeafletMap order={order} />

                    {/* ETA badge */}
                    <div className="absolute bottom-4 left-4 px-4 py-2 rounded-xl font-semibold text-sm z-[1000]" style={{ background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.3)', backdropFilter: 'blur(10px)' }}>
                        ETA: {order.eta === 'Done' ? 'Delivered' : order.eta}
                    </div>
                </div>

                {/* Rider Info */}
                <div className="px-5 py-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                                style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                            >
                                {order.rider !== 'Unassigned' ? order.rider.split(' ').map(n => n[0]).join('') : '?'}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-white">{order.rider}</p>
                                <div className="flex items-center gap-1 mt-0.5">
                                    <Star size={11} style={{ color: '#F59E0B' }} fill="#F59E0B" />
                                    <span className="text-xs" style={{ color: '#64748B' }}>4.8 · {order.riderPhone}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all"
                                style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                            >
                                <Phone size={13} /> Call Rider
                            </button>
                            <button
                                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all"
                                style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)' }}
                            >
                                <Phone size={13} /> Call Customer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}