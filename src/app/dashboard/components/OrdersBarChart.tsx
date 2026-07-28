'use client';

import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell
} from 'recharts';

const data = [
    { hour: '00', orders: 28 },
    { hour: '01', orders: 14 },
    { hour: '02', orders: 9 },
    { hour: '03', orders: 6 },
    { hour: '04', orders: 11 },
    { hour: '05', orders: 19 },
    { hour: '06', orders: 45 },
    { hour: '07', orders: 78 },
    { hour: '08', orders: 112 },
    { hour: '09', orders: 134 },
    { hour: '10', orders: 118 },
    { hour: '11', orders: 142 },
    { hour: '12', orders: 198 },
    { hour: '13', orders: 187 },
    { hour: '14', orders: 156 },
    { hour: '15', orders: 143 },
    { hour: '16', orders: 168 },
    { hour: '17', orders: 192 },
    { hour: '18', orders: 234 },
    { hour: '19', orders: 267 },
    { hour: '20', orders: 245 },
    { hour: '21', orders: 212 },
    { hour: '22', orders: 178 },
    { hour: '23', orders: 98 },
];

const peak = Math.max(...data.map((d) => d.orders));

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-strong rounded-xl p-3 shadow-2xl">
                <p className="text-xs font-semibold mb-1" style={{ color: '#94A3B8' }}>{label}:00 hrs</p>
                <p className="text-sm font-bold text-white">{payload[0].value} orders</p>
            </div>
        );
    }
    return null;
};

export default function OrdersBarChart({ data: dynamicData }: { data?: any[] }) {
    const chartData = dynamicData && dynamicData.length > 0 ? dynamicData.map(d => ({
        hour: d.hour.replace('h', ''),
        orders: d.orders
    })) : data;

    const peakVal = Math.max(...chartData.map((d) => d.orders));

    return (
        <div className="glass-card p-5 h-full">
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h3 className="text-sm font-semibold text-white">Orders by Hour</h3>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Today · Hourly Distribution</p>
                </div>
                <span className="text-xs px-2 py-1 rounded-lg font-medium" style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00' }}>
                    {peakVal} peak orders
                </span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barSize={8}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                        dataKey="hour"
                        tick={{ fill: '#64748B', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        interval={3}
                        tickFormatter={(v) => `${v}h`}
                    />
                    <YAxis tick={{ fill: '#64748B', fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="orders" radius={[3, 3, 0, 0]}>
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`cell-orders-${index}`}
                                fill={entry.orders === peakVal ? 'var(--primary)' : 'rgba(255,107,0,0.25)'}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}