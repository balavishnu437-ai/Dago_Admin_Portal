'use client';

import React, { useState, useEffect } from 'react';
import { Search, Bell, HelpCircle, LogOut, ChevronDown, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getMe, logoutAdmin } from '@/lib/api';
import { toast } from 'sonner';

interface TopbarProps {
    pageTitle: string;
    breadcrumb?: string[];
    onMobileMenuToggle?: () => void;
}

const NOTIFICATIONS = [
    { id: 'notif-1', text: '3 orders stuck in Preparing for 45+ min', type: 'error', time: '2 min ago' },
    { id: 'notif-2', text: 'New vendor KYC pending: Sharma Sweets', type: 'warning', time: '8 min ago' },
    { id: 'notif-3', text: '₹12,400 settlement due to 4 vendors', type: 'info', time: '22 min ago' },
    { id: 'notif-4', text: 'Rider Rahul Kumar went offline mid-delivery', type: 'error', time: '35 min ago' },
    { id: 'notif-5', text: 'Daily revenue target achieved — ₹2.4L', type: 'success', time: '1 hr ago' },
];

export default function Topbar({ pageTitle, breadcrumb, onMobileMenuToggle }: TopbarProps) {
    const [notifOpen, setNotifOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const router = useRouter();

    useEffect(() => {
        getMe()
            .then((data) => {
                setProfile(data);
            })
            .catch((err) => {
                console.warn('Could not fetch active profile:', err.message);
            });
    }, []);

    const handleSignOut = () => {
        logoutAdmin();
        toast.success('Signed out successfully.');
        router.push('/admin-login');
    };

    const notifColors: Record<string, string> = {
        error: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
        success: '#10B981',
    };

    // Calculate details from live profile
    const userRole = profile?.role || 'Super Admin';
    const rawName = profile?.email ? profile.email.split('@')[0] : 'Suresh Adkar';
    const displayName = rawName.split('.').map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
    const userEmail = profile?.email || 'suresh@dagocommerce.in';
    const avatarInitials = profile?.email 
        ? profile.email.substring(0, 2).toUpperCase() 
        : (profile?.role ? profile.role.substring(0, 2).toUpperCase() : 'SA');

    return (
        <header
            className="fixed top-0 right-0 z-30 flex items-center px-4 lg:px-6 gap-4"
            style={{
                height: 'var(--header-height)',
                left: 0,
                background: 'rgba(10,10,15,0.9)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}
        >
            {/* Mobile menu */}
            <button
                onClick={onMobileMenuToggle}
                className="lg:hidden p-2 rounded-lg nav-item"
                suppressHydrationWarning
            >
                <Menu size={20} />
            </button>

            {/* Title + Breadcrumb */}
            <div className="flex-1 min-w-0">
                <h1 className="text-base font-semibold text-white truncate">{pageTitle}</h1>
                {breadcrumb && breadcrumb.length > 0 && (
                    <p className="text-xs hidden sm:block" style={{ color: '#64748B' }}>
                        {breadcrumb.join(' / ')}
                    </p>
                )}
            </div>

            {/* Search */}
            <div
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl flex-1 max-w-xs"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
                <Search size={14} style={{ color: '#64748B' }} />
                <input
                    type="text"
                    placeholder="Search anything... ⌘K"
                    className="bg-transparent text-sm outline-none flex-1 placeholder-muted-foreground"
                    style={{ color: '#94A3B8' }}
                    suppressHydrationWarning
                />
            </div>

            {/* Notifications */}
            <div className="relative">
                <button
                    onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
                    className="relative p-2 rounded-xl nav-item"
                    suppressHydrationWarning
                >
                    <Bell size={18} />
                    <span
                        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                        style={{ background: '#FF6B00' }}
                    />
                </button>

                {notifOpen && (
                    <div
                        className="absolute right-0 top-full mt-2 w-80 rounded-xl overflow-hidden z-50 shadow-2xl fade-in"
                        style={{ background: 'rgba(26,26,36,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                            <span className="text-sm font-semibold text-white">Notifications</span>
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,107,0,0.15)', color: '#FF6B00' }}>
                                {NOTIFICATIONS.length} new
                            </span>
                        </div>
                        <div className="max-h-72 overflow-y-auto scrollbar-thin">
                            {NOTIFICATIONS.map((n) => (
                                <div key={n.id} className="flex gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer border-b last:border-b-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                                    <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: notifColors[n.type] }} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-white leading-relaxed">{n.text}</p>
                                        <p className="text-[11px] mt-0.5" style={{ color: '#64748B' }}>{n.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="px-4 py-2.5 text-center">
                            <button className="text-xs font-medium" style={{ color: '#FF6B00' }}>View all notifications</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Help */}
            <button className="p-2 rounded-xl nav-item hidden sm:flex" suppressHydrationWarning>
                <HelpCircle size={18} />
            </button>

            {/* User */}
            <div className="relative">
                <button
                    onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl nav-item"
                    suppressHydrationWarning
                >
                    <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                        style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                    >
                        {avatarInitials}
                    </div>
                    <div className="hidden sm:block text-left">
                        <p className="text-xs font-semibold text-white leading-tight">{displayName}</p>
                        <p className="text-[10px] uppercase tracking-wider mt-0.5 font-bold" style={{ color: '#FF6B00' }}>{userRole}</p>
                    </div>
                    <ChevronDown size={14} style={{ color: '#64748B' }} />
                </button>

                {userOpen && (
                    <div
                        className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden z-50 shadow-2xl fade-in"
                        style={{ background: 'rgba(26,26,36,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                            <p className="text-xs font-semibold text-white">{displayName}</p>
                            <p className="text-[11px]" style={{ color: '#64748B' }}>{userEmail}</p>
                        </div>
                        <div className="py-1">
                            <button onClick={() => { setUserOpen(false); router.push('/settings'); }} className="w-full text-left px-4 py-2.5 text-sm nav-item flex items-center gap-2">
                                Profile
                            </button>
                            <button onClick={() => { setUserOpen(false); router.push('/settings'); }} className="w-full text-left px-4 py-2.5 text-sm nav-item flex items-center gap-2">
                                Settings
                            </button>
                            <button onClick={() => { setUserOpen(false); router.push('/super-admin'); }} className="w-full text-left px-4 py-2.5 text-sm nav-item flex items-center gap-2">
                                Super Admin Panel
                            </button>
                            <div className="border-t my-1" style={{ borderColor: 'rgba(255,255,255,0.08)' }} />
                            <button
                                onClick={handleSignOut}
                                className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors"
                                style={{ color: '#EF4444' }}
                                suppressHydrationWarning
                            >
                                <LogOut size={14} />
                                Sign Out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}