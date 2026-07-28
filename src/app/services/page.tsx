'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Grid3X3, Loader2 } from 'lucide-react';
import { getServiceDiagnostics } from '@/lib/api';
import { toast } from 'sonner';

interface ServiceDiagnostic {
    name: string;
    status: string;
    version: string;
    latency: string;
}

export default function ServicesPage() {
    const [services, setServices] = useState<ServiceDiagnostic[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getServiceDiagnostics()
            .then(data => {
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.services)
                    ? data.services
                    : Array.isArray(data?.data)
                    ? data.data
                    : [];
                setServices(list);
            })
            .catch(err => {
                console.error('Failed to load services:', err);
                toast.error('Could not retrieve service diagnostics.');
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    const servicesList = Array.isArray(services) ? services : [];

    return (
        <AppLayout pageTitle="Services Status" breadcrumb={['Admin', 'Services']}>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white">System Service Diagnostics</h2>
                    <p className="text-xs mt-0.5 text-[#64748B]">Monitor healthy status and latency across backend microservices</p>
                </div>

                {isLoading ? (
                    <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
                        <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
                        <p className="text-sm text-[#94A3B8]">Running system diagnostics...</p>
                    </div>
                ) : servicesList.length === 0 ? (
                    <div className="glass-card p-12 text-center text-[#94A3B8]">
                        Could not retrieve status of any microservices.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {servicesList.map((item) => (
                            <div key={item.name} className="glass-card p-4 flex items-center justify-between hover:bg-white/[0.01] transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(16,185,129,0.1)' }}>
                                        <Grid3X3 size={18} style={{ color: '#10B981' }} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-white">{item.name}</p>
                                        <p className="text-xs text-[#64748B] mt-0.5">Version {item.version} · Latency {item.latency}</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>{item.status}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
