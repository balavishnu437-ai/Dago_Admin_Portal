'use client';

import AppLayout from '@/components/AppLayout';
import VendorManagementContent from './components/VendorManagementContent';

export default function VendorsPage() {
    return (
        <AppLayout pageTitle="Vendor Management" breadcrumb={['Admin', 'Vendors']}>
            <VendorManagementContent />
        </AppLayout>
    );
}
