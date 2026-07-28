'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { MessageCircle, CheckCircle, AlertCircle, RefreshCw, Send, Loader2 } from 'lucide-react';
import { getWhatsappConfig } from '@/lib/api';
import { toast } from 'sonner';

interface WhatsappConfig {
    appId: string;
    phoneId: string;
    verifyToken: string;
    tokenLength: number;
    webhookUrl: string;
    status: string;
    stats: {
        received: number;
        sent: number;
    };
}

export default function WhatsappPage() {
    const [config, setConfig] = useState<WhatsappConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const loadConfig = async (silent = false) => {
        if (!silent) setIsLoading(true);
        try {
            const data = await getWhatsappConfig();
            setConfig(data);
        } catch (error: any) {
            console.error('Failed to load WhatsApp configuration:', error);
            toast.error('Failed to load WhatsApp integration details.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadConfig();
    }, []);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            await loadConfig(true);
            toast.success('Webhook status and message statistics refreshed!');
        } catch (error) {
            // Error is handled in loadConfig
        } finally {
            setIsRefreshing(false);
        }
    };

    const displayConfig = config || {
        appId: '...',
        phoneId: '...',
        verifyToken: '...',
        tokenLength: 0,
        webhookUrl: '...',
        status: 'Unconfigured',
        stats: { received: 0, sent: 0 }
    };

    const isHealthy = displayConfig.status === 'Healthy';

    return (
        <AppLayout pageTitle="WhatsApp Integration" breadcrumb={['Admin', 'WhatsApp']}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-white">WhatsApp Cloud API</h2>
                        <p className="text-xs mt-0.5 text-[#64748B]">Manage WhatsApp Meta integration, webhook config, and verify status</p>
                    </div>
                    <button 
                        onClick={handleRefresh}
                        disabled={isLoading || isRefreshing}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white self-start hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100" 
                        style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                    >
                        <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} /> 
                        {isRefreshing ? 'Refreshing...' : 'Refresh Webhook'}
                    </button>
                </div>

                {isLoading ? (
                    <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
                        <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
                        <p className="text-sm text-[#94A3B8]">Loading WhatsApp cloud connection state...</p>
                    </div>
                ) : (
                    <>
                        <div 
                            className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center gap-6" 
                            style={{ 
                                borderColor: isHealthy ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)', 
                                background: isHealthy ? 'rgba(16,185,129,0.05)' : 'rgba(239,68,68,0.05)' 
                            }}
                        >
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: isHealthy ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)' }}>
                                {isHealthy ? (
                                    <CheckCircle size={24} style={{ color: '#10B981' }} />
                                ) : (
                                    <AlertCircle size={24} style={{ color: '#EF4444' }} />
                                )}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-base font-bold text-white">
                                    {isHealthy ? 'Webhook Connection Verified' : 'Webhook Connection Warning'}
                                </h3>
                                <p className="text-xs text-[#94A3B8] mt-1">
                                    Token Length: {displayConfig.tokenLength} chars · Verify Token: {displayConfig.verifyToken} · Phone ID: {displayConfig.phoneId}
                                </p>
                            </div>
                            <div 
                                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold" 
                                style={{ 
                                    background: isHealthy ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', 
                                    color: isHealthy ? '#10B981' : '#EF4444' 
                                }}
                            >
                                <div className={`w-2 h-2 rounded-full ${isHealthy ? 'pulse-dot' : ''}`} style={{ background: isHealthy ? '#10B981' : '#EF4444' }} />
                                {displayConfig.status}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-card p-5 space-y-4">
                                <h3 className="text-sm font-bold text-white">API Configuration Details</h3>
                                <div className="space-y-3">
                                    {[
                                        { label: 'Meta Developer App ID', value: displayConfig.appId },
                                        { label: 'Phone Number ID', value: displayConfig.phoneId },
                                        { label: 'Verify Token', value: displayConfig.verifyToken },
                                        { label: 'Webhook Endpoint', value: displayConfig.webhookUrl },
                                    ].map((item) => (
                                        <div key={item.label} className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                                            <span className="text-xs text-[#64748B]">{item.label}</span>
                                            <span className="text-xs font-mono text-white select-all">{item.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="glass-card p-5 space-y-4">
                                <h3 className="text-sm font-bold text-white">Message Statistics</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                        <MessageCircle size={20} className="text-[#FF6B00] mx-auto mb-2" />
                                        <p className="text-xl font-bold text-white">{displayConfig.stats.received.toLocaleString()}</p>
                                        <p className="text-[10px] text-[#64748B] uppercase tracking-wider mt-0.5">Received</p>
                                    </div>
                                    <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                        <Send size={20} className="text-[#10B981] mx-auto mb-2" />
                                        <p className="text-xl font-bold text-white">{displayConfig.stats.sent.toLocaleString()}</p>
                                        <p className="text-[10px] text-[#64748B] uppercase tracking-wider mt-0.5">Sent</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
