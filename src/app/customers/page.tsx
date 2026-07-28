'use client';

import AppLayout from '@/components/AppLayout';
import CustomerManagementContent from './components/CustomerManagementContent';

export default function CustomersPage() {
    return (
        <AppLayout pageTitle="Customer Management" breadcrumb={['Admin', 'Customers']}>
            <CustomerManagementContent />
        </AppLayout>
    );
}
