'use client';

import React from 'react';
import { CheckCircle, Circle, XCircle } from 'lucide-react';
import type { OrderTimelineStep } from './orderData';

interface OrderTimelineProps {
    steps: OrderTimelineStep[];
    isCancelled?: boolean;
}

export default function OrderTimeline({ steps, isCancelled }: OrderTimelineProps) {
    return (
        <div className="flex flex-col gap-0">
            {steps.map((step, idx) => {
                const isLast = idx === steps.length - 1;
                return (
                    <div key={`step-${step.status}-${idx}`} className="flex gap-3">
                        {/* Icon + Line */}
                        <div className="flex flex-col items-center">
                            <div className="shrink-0 mt-0.5">
                                {isCancelled && step.status === 'cancelled' ? (
                                    <XCircle size={18} style={{ color: '#EF4444' }} />
                                ) : step.done ? (
                                    <CheckCircle size={18} style={{ color: '#10B981' }} />
                                ) : step.active ? (
                                    <div className="w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center" style={{ borderColor: '#FF6B00' }}>
                                        <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#FF6B00' }} />
                                    </div>
                                ) : (
                                    <Circle size={18} style={{ color: '#374151' }} />
                                )}
                            </div>
                            {!isLast && (
                                <div className="w-px flex-1 my-1" style={{ background: step.done ? '#10B981' : 'rgba(255,255,255,0.1)', minHeight: 20 }} />
                            )}
                        </div>

                        {/* Content */}
                        <div className="pb-4 flex-1 min-w-0">
                            <p className={`text-xs font-semibold ${step.done || step.active ? 'text-white' : ''}`} style={!step.done && !step.active ? { color: '#374151' } : {}}>
                                {step.label}
                            </p>
                            {step.time !== '—' && (
                                <p className="text-[11px] mt-0.5" style={{ color: '#64748B' }}>{step.time}</p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}