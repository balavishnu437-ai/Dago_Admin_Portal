'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Bell, ShieldAlert, Check, Loader2 } from 'lucide-react';
import { getSystemNotifications, markAllNotificationsRead } from '@/lib/api';
import { toast } from 'sonner';

interface SystemNotification {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
}

export default function NotificationsPage() {
    const [notificationsList, setNotificationsList] = useState<SystemNotification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMarkingRead, setIsMarkingRead] = useState(false);

    const fetchNotifications = async (silent = false) => {
        if (!silent) setIsLoading(true);
        try {
            const data = await getSystemNotifications();
            const list = Array.isArray(data) ? data : (data?.notifications || data?.data || []);
            setNotificationsList(list);
        } catch (error) {
            console.error('Failed to load notifications:', error);
            setNotificationsList([]);
            toast.error('Could not load notifications.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleMarkAllRead = async () => {
        setIsMarkingRead(true);
        try {
            await markAllNotificationsRead();
            toast.success('All system alerts marked as read.');
            // Refresh list
            fetchNotifications(true);
        } catch (error) {
            console.error('Failed to mark all as read:', error);
            toast.error('Could not update notifications.');
        } finally {
            setIsMarkingRead(false);
        }
    };

    function formatRelativeTime(dateString: string) {
        const now = new Date();
        const created = new Date(dateString);
        const diffMs = now.getTime() - created.getTime();
        
        if (diffMs < 0) {
            return 'Just now';
        }
        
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
        <AppLayout pageTitle="Notifications" breadcrumb={['Admin', 'Notifications']}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-white">System Notifications</h2>
                        <p className="text-xs mt-0.5 text-[#64748B]">View system warnings, alerts, and operational messages</p>
                    </div>
                    <button 
                        onClick={handleMarkAllRead}
                        disabled={isLoading || isMarkingRead || !Array.isArray(notificationsList) || notificationsList.filter(n => !n.isRead).length === 0}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white self-start hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100" 
                        style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                    >
                        {isMarkingRead ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                <span>Marking...</span>
                            </>
                        ) : (
                            <>
                                <Check size={14} />
                                <span>Mark All Read</span>
                            </>
                        )}
                    </button>
                </div>

                {isLoading ? (
                    <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
                        <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
                        <p className="text-sm text-[#94A3B8]">Loading system notifications...</p>
                    </div>
                ) : !Array.isArray(notificationsList) || notificationsList.length === 0 ? (
                    <div className="glass-card p-12 text-center text-[#94A3B8]">
                        No system notifications at this time.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notificationsList.map((item) => (
                            <div 
                                key={item.id} 
                                className="glass-card p-4 flex items-center justify-between transition-all" 
                                style={!item.isRead ? { borderColor: 'rgba(255,107,0,0.3)', background: 'rgba(255,107,0,0.02)' } : {}}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={!item.isRead ? { background: 'rgba(255,107,0,0.15)' } : { background: 'rgba(255,255,255,0.05)' }}>
                                        {!item.isRead ? <ShieldAlert size={18} style={{ color: '#FF6B00' }} /> : <Bell size={18} style={{ color: '#94A3B8' }} />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-white">{item.title}</p>
                                        <p className="text-xs text-[#94A3B8] mt-0.5">{item.message}</p>
                                    </div>
                                </div>
                                <span className="text-xs text-[#64748B] shrink-0 ml-3">{formatRelativeTime(item.createdAt)}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
