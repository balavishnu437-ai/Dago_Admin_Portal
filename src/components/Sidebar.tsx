'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard, ShoppingCart, Users, Store, Truck, Brain,
    CreditCard, Tag, MessageCircle, Bell, AlertCircle, Star,
    BarChart2, Grid3X3, Settings, Shield, ChevronLeft, ChevronRight,
    Zap, MapPin, Map
} from 'lucide-react';
import Icon from '@/components/ui/AppIcon';



interface NavItem {
    id: string;
    label: string;
    href: string;
    icon: React.ElementType;
    badge?: number;
    superAdminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { id: 'nav-dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { id: 'nav-orders', label: 'Live Orders', href: '/live-order-management', icon: ShoppingCart, badge: 14 },
    { id: 'nav-customers', label: 'Customers', href: '/customers', icon: Users },
    { id: 'nav-vendors', label: 'Vendors', href: '/vendors', icon: Store },
    { id: 'nav-delivery', label: 'Delivery Partners', href: '/delivery-partners', icon: Truck },
    { id: 'nav-service-areas', label: 'Service Areas', href: '/service-areas', icon: MapPin },
    { id: 'nav-delivery-zones', label: 'Delivery Zones', href: '/delivery-zones', icon: Map },
    { id: 'nav-ai', label: 'AI Dashboard', href: '/ai-dashboard', icon: Brain },
    { id: 'nav-payments', label: 'Payments', href: '/payments', icon: CreditCard },
    { id: 'nav-coupons', label: 'Coupons & Referrals', href: '/coupons', icon: Tag },
    { id: 'nav-whatsapp', label: 'WhatsApp', href: '/whatsapp', icon: MessageCircle, badge: 3 },
    { id: 'nav-notifications', label: 'Notifications', href: '/notifications', icon: Bell },
    { id: 'nav-complaints', label: 'Complaints', href: '/complaints', icon: AlertCircle, badge: 7 },
    { id: 'nav-reviews', label: 'Reviews', href: '/reviews', icon: Star },
    { id: 'nav-reports', label: 'Reports', href: '/reports', icon: BarChart2 },
    { id: 'nav-services', label: 'Services', href: '/services', icon: Grid3X3 },
    { id: 'nav-settings', label: 'Settings', href: '/settings', icon: Settings },
    { id: 'nav-super-admin', label: 'Super Admin', href: '/super-admin', icon: Shield, superAdminOnly: true },
];

interface SidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
    const pathname = usePathname();

    const isActive = (href: string) => {
        if (href === '/dashboard' && pathname === '/') return true;
        return pathname === href || pathname.startsWith(href + '/');
    };

    return (
        <aside
            className={`fixed left-0 top-0 h-full z-40 flex flex-col sidebar-transition scrollbar-thin overflow-y-auto overflow-x-hidden`}
            style={{
                width: collapsed ? '64px' : '240px',
                background: 'rgba(10, 10, 15, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRight: '1px solid rgba(255,255,255,0.06)',
            }}
        >
            {/* Logo */}
            <div className={`flex items-center h-16 px-4 border-b shrink-0`} style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-2 min-w-0">
                    <div
                        className="flex items-center justify-center rounded-xl shrink-0 orange-glow-sm"
                        style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                    >
                        <Zap size={18} color="white" strokeWidth={2.5} />
                    </div>
                    {!collapsed && (
                        <div className="min-w-0 overflow-hidden">
                            <p className="text-sm font-bold text-white truncate leading-tight">DaGo</p>
                            <p className="text-[10px] font-medium truncate" style={{ color: '#64748B' }}>Commerce Admin</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 py-3 px-2 space-y-0.5">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            title={collapsed ? item.label : undefined}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 relative group ${active ? 'nav-item-active' : 'nav-item'
                                }`}
                        >
                            <div className="relative shrink-0">
                                <Icon size={18} strokeWidth={active ? 2 : 1.7} />
                                {item.badge && item.badge > 0 && (
                                    <span
                                        className="absolute -top-1.5 -right-1.5 text-[9px] font-bold rounded-full flex items-center justify-center"
                                        style={{
                                            background: '#FF6B00',
                                            color: 'white',
                                            minWidth: 14,
                                            height: 14,
                                            padding: '0 3px',
                                        }}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                            {!collapsed && (
                                <span className="text-sm font-medium truncate flex-1">{item.label}</span>
                            )}
                            {collapsed && (
                                <div
                                    className="absolute left-full ml-2 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50"
                                    style={{ background: 'rgba(26,26,36,0.95)', color: '#F8FAFC', border: '1px solid rgba(255,255,255,0.1)' }}
                                >
                                    {item.label}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Collapse Button */}
            <div className="p-2 border-t shrink-0" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <button
                    onClick={onToggle}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl nav-item transition-all"
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    suppressHydrationWarning
                >
                    {collapsed ? <ChevronRight size={16} /> : (
                        <>
                            <ChevronLeft size={16} />
                            <span className="text-xs font-medium">Collapse</span>
                        </>
                    )}
                </button>
            </div>
        </aside>
    );
}