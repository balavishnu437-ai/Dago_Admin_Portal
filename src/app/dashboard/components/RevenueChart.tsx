'use client';

import React from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer
} from 'recharts';

const data = [
    { day: '07 Jun', revenue: 142000, orders: 312 },
    { day: '08 Jun', revenue: 168000, orders: 378 },
    { day: '09 Jun', revenue: 155000, orders: 341 },
    { day: '10 Jun', revenue: 189000, orders: 423 },
    { day: '11 Jun', revenue: 172000, orders: 387 },
    { day: '12 Jun', revenue: 198000, orders: 445 },
    { day: '13 Jun', revenue: 185000, orders: 412 },
    { day: '14 Jun', revenue: 210000, orders: 467 },
    { day: '15 Jun', revenue: 195000, orders: 438 },
    { day: '16 Jun', revenue: 223000, orders: 501 },
    { day: '17 Jun', revenue: 240000, orders: 534 },
    { day: '18 Jun', revenue: 218000, orders: 489 },
    { day: '19 Jun', revenue: 256000, orders: 572 },
    { day: '20 Jun', revenue: 243000, orders: 543 },
    { day: '21 Jun', revenue: 267000, orders: 598 },
    { day: '22 Jun', revenue: 251000, orders: 561 },
    { day: '23 Jun', revenue: 278000, orders: 621 },
    { day: '24 Jun', revenue: 265000, orders: 592 },
    { day: '25 Jun', revenue: 289000, orders: 645 },
    { day: '26 Jun', revenue: 298000, orders: 667 },
    { day: '27 Jun', revenue: 274000, orders: 612 },
    { day: '28 Jun', revenue: 312000, orders: 698 },
    { day: '29 Jun', revenue: 301000, orders: 673 },
    { day: '30 Jun', revenue: 334000, orders: 747 },
    { day: '01 Jul', revenue: 287000, orders: 641 },
    { day: '02 Jul', revenue: 318000, orders: 712 },
    { day: '03 Jul', revenue: 345000, orders: 772 },
    { day: '04 Jul', revenue: 329000, orders: 736 },
    { day: '05 Jul', revenue: 358000, orders: 801 },
    { day: '06 Jul', revenue: 241000, orders: 539 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-strong rounded-xl p-3 shadow-2xl" style={{ minWidth: 160 }}>
                <p className="text-xs font-semibold mb-2" style={{ color: '#94A3B8' }}>{label}</p>
                <p className="text-sm font-bold text-white">₹{(payload[0].value / 1000).toFixed(1)}K</p>
                <p className="text-xs" style={{ color: '#64748B' }}>{payload[0].payload.orders} orders</p>
            </div>
        );
    }
    return null;
};

export default function RevenueChart({ data: dynamicData }: { data?: any[] }) {
    const chartData = dynamicData && dynamicData.length > 0 ? dynamicData : data;

    return (
        <div className="glass-card p-5 h-full">
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h3 className="text-sm font-semibold text-white">Revenue Trend</h3>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Last 30 days · GMV in ₹</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded-lg font-medium" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>
                        +18.4% vs prev month
                    </span>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                        dataKey="day"
                        tick={{ fill: '#64748B', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        interval={4}
                    />
                    <YAxis
                        tick={{ fill: '#64748B', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        fill="url(#revenueGrad)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}