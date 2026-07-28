'use client';

import AppLayout from '@/components/AppLayout';
import RazorpayContent from './components/RazorpayContent';

export default function PaymentsPage() {
    return (
        <AppLayout pageTitle="Razorpay Integration" breadcrumb={['Admin', 'Payments']}>
            <RazorpayContent />
        </AppLayout>
    );
}
