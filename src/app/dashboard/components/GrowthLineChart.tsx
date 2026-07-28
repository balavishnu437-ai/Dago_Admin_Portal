'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
    { month: 'Jan', customers: 4200, vendors: 180 },
    { month: 'Feb', customers: 5800, vendors: 210 },
    { month: 'Mar', customers: 7100, vendors: 248 },
    { month: 'Apr', customers: 8900, vendors: 291 },
    { month: 'May', customers: 11200, vendors: 334 },
    { month: 'Jun', customers: 13400, vendors: 378 },
    { month: 'Jul', customers: 15800, vendors: 412 },
    { month: 'Aug', customers: 14200, vendors: 398 },
    { month: 'Sep', customers: 16900, vendors: 445 },
    { month: 'Oct', customers: 18400, vendors: 487 },
    { month: 'Nov', customers: 17100, vendors: 472 },
    { month: 'Dec', customers: 19800, vendors: 521 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-strong rounded-xl p-3 shadow-2xl">
                <p className="text-xs font-semibold mb-2" style={{ color: '#94A3B8' }}>{label} 2025</p>
                {payload.map((p: any) => (
                    <p key={`tip-${p.name}`} className="text-xs font-medium" style={{ color: p.color }}>
                        {p.name === 'customers' ? 'Customers' : 'Vendors'}: {p.value.toLocaleString('en-IN')}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function GrowthLineChart({ data: dynamicData }: { data?: any[] }) {
    const chartData = dynamicData && dynamicData.length > 0 ? dynamicData : data;

    return (
        <div className="glass-card p-5 h-full">
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h3 className="text-sm font-semibold text-white">Platform Growth</h3>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Customers & Vendors · 2025</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ background: '#3B82F6' }} />
                        <span className="text-[11px]" style={{ color: '#64748B' }}>Customers</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ background: '#10B981' }} />
                        <span className="text-[11px]" style={{ color: '#64748B' }}>Vendors</span>
                    </div>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="customers" stroke="#3B82F6" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="vendors" stroke="#10B981" strokeWidth={2} dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}