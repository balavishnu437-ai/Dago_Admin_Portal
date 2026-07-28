'use client';

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface AppLayoutProps {
    children: React.ReactNode;
    pageTitle: string;
    breadcrumb?: string[];
}

export default function AppLayout({ children, pageTitle, breadcrumb }: AppLayoutProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="min-h-screen" style={{ background: 'var(--background)' }}>
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-30 lg:hidden"
                    style={{ background: 'rgba(0,0,0,0.6)' }}
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`lg:block ${mobileOpen ? 'block' : 'hidden'}`}>
                <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
            </div>

            {/* Topbar */}
            <Topbar
                pageTitle={pageTitle}
                breadcrumb={breadcrumb}
                onMobileMenuToggle={() => setMobileOpen(!mobileOpen)}
            />

            {/* Main content */}
            <main
                className="sidebar-transition"
                style={{
                    marginLeft: collapsed ? '64px' : '240px',
                    paddingTop: 'var(--header-height)',
                    minHeight: '100vh',
                }}
            >
                <div className="p-4 lg:p-6 xl:p-8 max-w-screen-2xl">
                    {children}
                </div>
            </main>
        </div>
    );
}