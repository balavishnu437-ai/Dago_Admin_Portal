'use client';

import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Database, RefreshCw, Loader2 } from 'lucide-react';
import { runDatabaseSeeder, clearActiveCaches } from '@/lib/api';
import { toast } from 'sonner';

export default function SuperAdminPage() {
    const [isSeeding, setIsSeeding] = useState(false);
    const [isFlushing, setIsFlushing] = useState(false);

    const handleRunSeeder = async () => {
        const confirmReset = window.confirm("Are you sure you want to reset the database and re-seed defaults? This will clear all existing orders, transactions, and user logs.");
        if (!confirmReset) return;

        setIsSeeding(true);
        try {
            const res = await runDatabaseSeeder();
            toast.success(res.message || 'Database reset & seeded successfully!');
        } catch (error) {
            console.error('Failed to run database seeder:', error);
            toast.error('Failed to seed the database.');
        } finally {
            setIsSeeding(false);
        }
    };

    const handleClearCaches = async () => {
        setIsFlushing(true);
        try {
            const res = await clearActiveCaches();
            toast.success(res.message || 'Caches cleared successfully!');
        } catch (error) {
            console.error('Failed to flush caches:', error);
            toast.error('Failed to clear caches.');
        } finally {
            setIsFlushing(false);
        }
    };

    return (
        <AppLayout pageTitle="Super Admin Console" breadcrumb={['Admin', 'Super Admin']}>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white">Super Admin Management</h2>
                    <p className="text-xs mt-0.5 text-[#64748B]">Perform low-level system diagnostic tools and database cleanups</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="glass-card p-5 space-y-3">
                        <div className="flex items-center gap-2 text-[#FF6B00]">
                            <Database size={18} />
                            <h3 className="text-sm font-semibold text-white">Database Seed Data</h3>
                        </div>
                        <p className="text-xs text-[#94A3B8]">Reset database and re-seed default restaurants, menu structures, and products.</p>
                        <button 
                            onClick={handleRunSeeder}
                            disabled={isSeeding || isFlushing}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#FF6B00]/10 border border-[#FF6B00]/25 hover:bg-[#FF6B00]/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                            suppressHydrationWarning
                        >
                            {isSeeding ? (
                                <>
                                    <Loader2 size={12} className="animate-spin" />
                                    <span>Running Seeder...</span>
                                </>
                            ) : (
                                <span>Run Seeder</span>
                            )}
                        </button>
                    </div>

                    <div className="glass-card p-5 space-y-3">
                        <div className="flex items-center gap-2 text-[#FF6B00]">
                            <RefreshCw size={18} />
                            <h3 className="text-sm font-semibold text-white">Clear Active Caches</h3>
                        </div>
                        <p className="text-xs text-[#94A3B8]">Flush Redis and NestJS controller response payload caches instantly.</p>
                        <button 
                            onClick={handleClearCaches}
                            disabled={isSeeding || isFlushing}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#FF6B00]/10 border border-[#FF6B00]/25 hover:bg-[#FF6B00]/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                            suppressHydrationWarning
                        >
                            {isFlushing ? (
                                <>
                                    <Loader2 size={12} className="animate-spin" />
                                    <span>Flushing Cache...</span>
                                </>
                            ) : (
                                <span>Flush Cache</span>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
