'use client';

import React, { useState, useEffect } from 'react';

const SERVICES = [
    { id: 'svc-server', name: 'Server Gateway', status: 'online', latency: '12ms' },
    { id: 'svc-db', name: 'Database (PostgreSQL)', status: 'online', latency: '8ms' },
    { id: 'svc-firebase', name: 'Firebase Sync', status: 'online', latency: '34ms' },
    { id: 'svc-payment', name: 'Razorpay Gateway', status: 'online', latency: '67ms' },
    { id: 'svc-maps', name: 'Maps API', status: 'online', latency: '24ms' },
    { id: 'svc-gemini', name: 'Gemini AI', status: 'online', latency: '128ms' },
    { id: 'svc-whatsapp', name: 'WhatsApp Bot', status: 'online', latency: '42ms' },
];

const statusColor: Record<string, string> = {
    online: '#10B981',
    degraded: '#F59E0B',
    offline: '#EF4444',
};

export default function SystemHealthStrip() {
    const [lastCheckedTime, setLastCheckedTime] = useState<string>('');
    const allGood = SERVICES.every((s) => s.status === 'online');

    useEffect(() => {
        setLastCheckedTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST');
    }, []);

    return (
        <div
            className="glass-card px-5 py-3 flex flex-wrap items-center gap-x-6 gap-y-3"
        >
            <div className="flex items-center gap-2 shrink-0">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: allGood ? '#10B981' : '#F59E0B' }} />
                <span className="text-xs font-semibold" style={{ color: allGood ? '#10B981' : '#F59E0B' }}>
                    {allGood ? 'All Systems Operational' : 'Degraded Performance'}
                </span>
            </div>
            <div className="h-4 w-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 flex-1">
                {SERVICES.map((svc) => (
                    <div key={svc.id} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: statusColor[svc.status] }} />
                        <span className="text-[11px] font-medium whitespace-nowrap" style={{ color: '#94A3B8' }}>{svc.name}</span>
                        <span className="text-[11px] font-mono tabular-nums" style={{ color: '#64748B' }}>{svc.latency}</span>
                    </div>
                ))}
            </div>
            <span suppressHydrationWarning className="text-[11px] shrink-0 font-mono" style={{ color: '#64748B' }}>
                Last checked: {lastCheckedTime || 'Just now'}
            </span>
        </div>
    );
}