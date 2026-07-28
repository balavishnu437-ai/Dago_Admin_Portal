'use client';

import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


interface MetricCardProps {
    id: string;
    label: string;
    value: string;
    subValue?: string;
    trend?: number;
    trendLabel?: string;
    icon: LucideIcon;
    iconColor: string;
    iconBg: string;
    alert?: boolean;
    pulse?: boolean;
    colSpan?: number;
}

export default function MetricCard({
    label, value, subValue, trend, trendLabel, icon: Icon,
    iconColor, iconBg, alert, pulse,
}: MetricCardProps) {
    const trendPositive = (trend ?? 0) >= 0;

    return (
        <div
            className="glass-card p-5 flex flex-col gap-3 relative overflow-hidden"
            style={alert ? { borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.05)' } : {}}
        >
            {/* Background icon watermark */}
            <div className="absolute -right-3 -bottom-3 opacity-5">
                <Icon size={80} />
            </div>

            <div className="flex items-start justify-between">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: iconBg }}
                >
                    {pulse ? (
                        <div className="relative">
                            <Icon size={18} style={{ color: iconColor }} />
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full pulse-dot" style={{ background: iconColor }} />
                        </div>
                    ) : (
                        <Icon size={18} style={{ color: iconColor }} />
                    )}
                </div>

                {trend !== undefined && (
                    <div
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold"
                        style={{
                            background: trendPositive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                            color: trendPositive ? '#10B981' : '#EF4444',
                        }}
                    >
                        {trendPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>

            <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: '#64748B' }}>{label}</p>
                <p className="text-2xl xl:text-3xl font-bold text-white tabular-nums leading-tight">{value}</p>
                {subValue && <p className="text-xs mt-1" style={{ color: '#94A3B8' }}>{subValue}</p>}
                {trendLabel && <p className="text-xs mt-1" style={{ color: '#64748B' }}>{trendLabel}</p>}
            </div>
        </div>
    );
}