'use client';

import AppLayout from '@/components/AppLayout';
import DeliveryPartnersContent from './components/DeliveryPartnersContent';

export default function DeliveryPartnersPage() {
    return (
        <AppLayout pageTitle="Delivery Partner Management" breadcrumb={['Admin', 'Delivery Partners']}>
            <DeliveryPartnersContent />
        </AppLayout>
    );
}
