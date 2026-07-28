'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { getComplaints, resolveComplaint } from '@/lib/api';
import { toast } from 'sonner';

interface Complaint {
    id: string;
    customerName: string;
    issue: string;
    status: string;
    createdAt: string;
}

export default function ComplaintsPage() {
    const [complaintsList, setComplaintsList] = useState<Complaint[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [resolvingId, setResolvingId] = useState<string | null>(null);

    const fetchComplaints = async (silent = false) => {
        if (!silent) setIsLoading(true);
        try {
            const data = await getComplaints();
            const list = Array.isArray(data) ? data : (data?.complaints || data?.data || []);
            setComplaintsList(list);
        } catch (error) {
            console.error('Failed to load complaints:', error);
            setComplaintsList([]);
            toast.error('Could not load complaints log.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, []);

    const handleResolve = async (id: string) => {
        setResolvingId(id);
        try {
            await resolveComplaint(id);
            toast.success(`Complaint ${id} resolved successfully!`);
            fetchComplaints(true);
        } catch (error) {
            console.error('Failed to resolve complaint:', error);
            toast.error('Failed to resolve complaint. Please try again.');
        } finally {
            setResolvingId(null);
        }
    };

    function formatRelativeTime(dateString: string) {
        const now = new Date();
        const created = new Date(dateString);
        const diffMs = now.getTime() - created.getTime();
        
        if (diffMs < 0) return 'Just now';
        
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 60) {
            return `${diffMins || 1} min${diffMins !== 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hr${diffHours !== 1 ? 's' : ''} ago`;
        } else {
            return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        }
    }

    return (
        <AppLayout pageTitle="Complaints Log" breadcrumb={['Admin', 'Complaints']}>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white">Complaints & Disputes</h2>
                    <p className="text-xs mt-0.5 text-[#64748B]">Manage customer complaints and refund disputes</p>
                </div>

                {isLoading ? (
                    <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
                        <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
                        <p className="text-sm text-[#94A3B8]">Loading complaints log...</p>
                    </div>
                ) : !Array.isArray(complaintsList) || complaintsList.length === 0 ? (
                    <div className="glass-card p-12 text-center text-[#94A3B8]">
                        No complaints registered.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {complaintsList.map((item) => (
                            <div key={item.id} className="glass-card p-4 flex items-center justify-between transition-all hover:bg-white/[0.01]">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-semibold text-white">{item.customerName}</p>
                                        <span className="text-[10px] font-mono text-[#64748B]">{item.id.substring(0, 8).toUpperCase()}</span>
                                    </div>
                                    <p className="text-xs text-[#94A3B8] mt-0.5">{item.issue} · {formatRelativeTime(item.createdAt)}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1" style={item.status === 'Resolved' ? { background: 'rgba(16,185,129,0.12)', color: '#10B981' } : { background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>
                                        {item.status === 'Resolved' ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
                                        {item.status}
                                    </span>
                                    {item.status === 'Pending' && (
                                        <button 
                                            onClick={() => handleResolve(item.id)}
                                            disabled={resolvingId !== null}
                                            className="px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center gap-1" 
                                            style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00' }}
                                        >
                                            {resolvingId === item.id && <Loader2 size={10} className="animate-spin" />}
                                            Resolve
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
