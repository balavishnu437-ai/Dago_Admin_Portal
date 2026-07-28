'use client';

import AppLayout from '@/components/AppLayout';
import DashboardContent from './components/DashboardContent';

export default function DashboardPage() {
    return (
        <AppLayout pageTitle="Dashboard" breadcrumb={['Admin', 'Dashboard']}>
            <DashboardContent />
        </AppLayout>
    );
}
