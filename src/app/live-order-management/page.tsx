'use client';

import AppLayout from '@/components/AppLayout';
import dynamic from 'next/dynamic';

const LiveOrdersContent = dynamic(
    () => import('./components/LiveOrdersContent'),
    {
        ssr: false,
        loading: () => (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#FF6B00', borderTopColor: 'transparent' }} />
            </div>
        ),
    }
);

export default function LiveOrdersPage() {
    return (
        <AppLayout pageTitle="Live Orders" breadcrumb={['Admin', 'Live Orders']}>
            <LiveOrdersContent />
        </AppLayout>
    );
}
