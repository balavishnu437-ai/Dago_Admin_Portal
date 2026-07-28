'use client';

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
    { name: 'Gemini AI', value: 48, color: '#3B82F6' },
    { name: 'WhatsApp AI', value: 34, color: '#10B981' },
    { name: 'OpenAI', value: 18, color: '#A855F7' },
];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-strong rounded-xl p-3 shadow-2xl">
                <p className="text-xs font-bold text-white">{payload[0].name}</p>
                <p className="text-xs" style={{ color: '#94A3B8' }}>{payload[0].value}% of total</p>
            </div>
        );
    }
    return null;
};

export default function AIUsageChart({ data: dynamicData }: { data?: any[] }) {
    const chartData = dynamicData && dynamicData.length > 0 ? dynamicData : data;

    const totalConversations = chartData.reduce((acc, curr) => acc + curr.value, 0);
    
    // Normalize values to percentages for pie chart display
    const chartDataWithPercent = chartData.map(item => {
        const pct = totalConversations > 0 ? Math.round((item.value / totalConversations) * 100) : item.value;
        return {
            ...item,
            percent: pct
        };
    });

    const displayTotal = totalConversations >= 1000 ? `${(totalConversations / 1000).toFixed(1)}K` : totalConversations;

    return (
        <div className="glass-card p-5 h-full">
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-white">AI Usage Breakdown</h3>
                <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>This month · {displayTotal} conversations</p>
            </div>
            <div className="flex items-center gap-4">
                <ResponsiveContainer width={120} height={120}>
                    <PieChart>
                        <Pie
                            data={chartDataWithPercent}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={55}
                            paddingAngle={3}
                            dataKey="percent"
                        >
                            {chartDataWithPercent.map((entry, index) => (
                                <Cell key={`cell-ai-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2.5">
                    {chartDataWithPercent.map((item) => (
                        <div key={`ai-legend-${item.name}`} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                                <span className="text-xs" style={{ color: '#94A3B8' }}>{item.name}</span>
                            </div>
                            <span className="text-xs font-bold tabular-nums text-white">{item.percent}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}