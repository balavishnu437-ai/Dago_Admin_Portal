'use client';

import React from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

const data = [
    { metric: 'On-Time', value: 87 },
    { metric: 'Acceptance', value: 92 },
    { metric: 'Rating', value: 78 },
    { metric: 'Completion', value: 94 },
    { metric: 'Distance', value: 71 },
    { metric: 'Speed', value: 83 },
];

export default function RiderRadarChart({ data: dynamicData }: { data?: any[] }) {
    const chartData = dynamicData && dynamicData.length > 0 ? dynamicData.map(d => ({
        metric: d.subject,
        value: d.A
    })) : data;

    return (
        <div className="glass-card p-5 h-full">
            <div className="mb-2">
                <h3 className="text-sm font-semibold text-white">Rider Performance</h3>
                <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Avg across active riders</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={chartData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748B', fontSize: 10 }} />
                    <Radar
                        name="Performance"
                        dataKey="value"
                        stroke="var(--primary)"
                        fill="var(--primary)"
                        fillOpacity={0.15}
                        strokeWidth={1.5}
                    />
                    <Tooltip
                        contentStyle={{
                            background: 'rgba(26,26,36,0.95)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: 10,
                            color: '#F8FAFC',
                            fontSize: 12,
                        }}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    );
}