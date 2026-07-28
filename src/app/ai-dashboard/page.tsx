'use client';

import AppLayout from '@/components/AppLayout';
import AIDashboardContent from './components/AIDashboardContent';

export default function AIDashboardPage() {
    return (
        <AppLayout pageTitle="AI Dashboard" breadcrumb={['Admin', 'AI Dashboard']}>
            <AIDashboardContent />
        </AppLayout>
    );
}
