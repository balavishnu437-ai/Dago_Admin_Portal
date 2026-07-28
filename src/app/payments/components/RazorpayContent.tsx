'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { CreditCard, Wallet, TrendingUp, ArrowDownToLine, RefreshCw, CheckCircle, Clock, XCircle, Download, Filter, Search, Receipt, Building2, Smartphone, Banknote, BarChart2, Eye, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { getDashboardPayments } from '@/lib/api';
import AdminSendMoneyModal from '@/components/AdminSendMoneyModal';

interface Transaction {
    id: string;
    type: string;
    customer: string;
    amount: string;
    method: 'upi' | 'card' | 'wallet' | 'cash' | 'netbanking';
    status: 'success' | 'pending' | 'failed' | 'refunded';
    date: string;
    razorpayId: string;
}

function mapApiPayment(p: any, idx: number): Transaction {
    const methodMap: Record<string, Transaction['method']> = {
        RAZORPAY: 'card', QR: 'upi', CASH: 'cash', CARD: 'card', UPI: 'upi',
        WALLET: 'wallet', NETBANKING: 'netbanking',
    };
    const statusMap: Record<string, Transaction['status']> = {
        COMPLETED: 'success', PENDING: 'pending', FAILED: 'failed', REFUNDED: 'refunded',
    };
    const customer = p.order?.customer?.name || p.order?.customer?.user?.phoneNumber || 'Customer';
    const vendor = p.order?.restaurant?.name || p.order?.store?.name || '—';
    return {
        id: `TXN-${String(idx + 1).padStart(3, '0')}`,
        type: 'Order Payment',
        customer,
        amount: `₹${(p.amount ?? 0).toLocaleString('en-IN')}`,
        method: methodMap[p.paymentMethod] ?? 'cash',
        status: statusMap[p.status] ?? 'pending',
        date: p.createdAt ? new Date(p.createdAt).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }) : '—',
        razorpayId: p.razorpayOrderId || p.id?.substring(0, 20) || '—',
    };
}

const METHOD_ICONS: Record<string, React.ElementType> = {
    upi: Smartphone, card: CreditCard, wallet: Wallet, cash: Banknote, netbanking: Building2,
};

const METHOD_COLORS: Record<string, string> = {
    upi: '#A855F7', card: '#3B82F6', wallet: '#FF6B00', cash: '#10B981', netbanking: '#14B8A6',
};

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
    success: { bg: 'rgba(16,185,129,0.12)', color: '#10B981' },
    pending: { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B' },
    failed: { bg: 'rgba(239,68,68,0.12)', color: '#EF4444' },
    refunded: { bg: 'rgba(59,130,246,0.12)', color: '#3B82F6' },
};

export default function RazorpayContent() {
    const [activeTab, setActiveTab] = useState<'transactions' | 'settlements' | 'refunds' | 'reports'>('transactions');
    const [search, setSearch] = useState('');
    const [methodFilter, setMethodFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
    const [showSendMoneyModal, setShowSendMoneyModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const PAGE_SIZE = 6;

    useEffect(() => {
        getDashboardPayments()
            .then((data: any[]) => {
                if (Array.isArray(data)) setAllTransactions(data.map(mapApiPayment));
            })
            .catch((err) => console.error('Failed to load payments:', err))
            .finally(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => allTransactions.filter((t) => {
        const matchSearch = !search || t.customer.toLowerCase().includes(search.toLowerCase()) || t.id.toLowerCase().includes(search.toLowerCase()) || t.razorpayId.toLowerCase().includes(search.toLowerCase());
        const matchMethod = methodFilter === 'all' || t.method === methodFilter;
        return matchSearch && matchMethod;
    }), [allTransactions, search, methodFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // Compute real metrics
    const totalRevenue = allTransactions.filter(t => t.status === 'success').reduce((s, t) => s + parseFloat(t.amount.replace(/[₹,]/g, '')), 0);
    const pendingAmt = allTransactions.filter(t => t.status === 'pending').reduce((s, t) => s + parseFloat(t.amount.replace(/[₹,]/g, '')), 0);
    const refundAmt = allTransactions.filter(t => t.status === 'refunded').reduce((s, t) => s + parseFloat(t.amount.replace(/[₹,]/g, '')), 0);
    const failedAmt = allTransactions.filter(t => t.status === 'failed').reduce((s, t) => s + parseFloat(t.amount.replace(/[₹,]/g, '')), 0);

    const metrics = [
        { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, sub: 'All time', color: '#10B981', icon: TrendingUp },
        { label: 'Pending Settlements', value: `₹${pendingAmt.toLocaleString('en-IN')}`, sub: `${allTransactions.filter(t => t.status === 'pending').length} payments`, color: '#F59E0B', icon: Clock },
        { label: 'Refunds Processed', value: `₹${refundAmt.toLocaleString('en-IN')}`, sub: `${allTransactions.filter(t => t.status === 'refunded').length} refunds`, color: '#3B82F6', icon: RefreshCw },
        { label: 'Failed Transactions', value: `₹${failedAmt.toLocaleString('en-IN')}`, sub: `${allTransactions.filter(t => t.status === 'failed').length} failed`, color: '#EF4444', icon: XCircle },
    ];

    // Compute real payment method breakdown
    const methodTotals: Record<string, number> = { upi: 0, card: 0, wallet: 0, cash: 0, netbanking: 0 };
    allTransactions.filter(t => t.status === 'success').forEach(t => {
        methodTotals[t.method] = (methodTotals[t.method] ?? 0) + parseFloat(t.amount.replace(/[₹,]/g, ''));
    });
    const breakdownTotal = Object.values(methodTotals).reduce((s, v) => s + v, 0) || 1;
    const paymentBreakdown = [
        { method: 'UPI', value: `₹${methodTotals.upi.toLocaleString('en-IN')}`, pct: Math.round((methodTotals.upi / breakdownTotal) * 100), color: '#A855F7' },
        { method: 'Cards', value: `₹${methodTotals.card.toLocaleString('en-IN')}`, pct: Math.round((methodTotals.card / breakdownTotal) * 100), color: '#3B82F6' },
        { method: 'Wallet', value: `₹${methodTotals.wallet.toLocaleString('en-IN')}`, pct: Math.round((methodTotals.wallet / breakdownTotal) * 100), color: '#FF6B00' },
        { method: 'Cash', value: `₹${methodTotals.cash.toLocaleString('en-IN')}`, pct: Math.round((methodTotals.cash / breakdownTotal) * 100), color: '#10B981' },
        { method: 'Net Banking', value: `₹${methodTotals.netbanking.toLocaleString('en-IN')}`, pct: Math.round((methodTotals.netbanking / breakdownTotal) * 100), color: '#14B8A6' },
    ];

    if (loading) return (
        <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#FF6B00', borderTopColor: 'transparent' }} />
        </div>
    );



    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-white">Payment Management</h2>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>
                            Razorpay Connected
                        </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Monitor transactions, settlements, and refunds via Razorpay</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowSendMoneyModal(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all"
                        style={{ background: 'linear-gradient(135deg, #10B981, #059669)', border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 2px 10px rgba(16,185,129,0.2)' }}
                        suppressHydrationWarning
                    >
                        <Send size={14} /> Send Money
                    </button>
                    <button
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all"
                        style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981', border: '1px solid rgba(16,185,129,0.2)' }}
                        suppressHydrationWarning
                    >
                        <Download size={14} /> Export Report
                    </button>
                </div>
            </div>

            {/* Razorpay Status Banner */}
            <div className="glass-card p-4 flex items-center gap-4" style={{ borderColor: 'rgba(16,185,129,0.2)', background: 'rgba(16,185,129,0.04)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(16,185,129,0.15)' }}>
                    <CheckCircle size={20} style={{ color: '#10B981' }} />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-white">Razorpay Gateway Active</p>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Merchant ID: rzp_live_DaGoCommerce · API Version: v1 · Webhook: Connected</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#10B981' }} />
                    <span className="text-xs font-semibold" style={{ color: '#10B981' }}>Live Mode</span>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {metrics.map((m) => (
                    <div key={m.label} className="glass-card p-4">
                        <div className="flex items-center justify-between mb-2">
                            <m.icon size={18} style={{ color: m.color }} />
                            <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                        </div>
                        <p className="text-xl font-bold text-white">{m.value}</p>
                        <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5" style={{ color: '#64748B' }}>{m.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: m.color }}>{m.sub}</p>
                    </div>
                ))}
            </div>

            {/* Payment Breakdown */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Payment Method Breakdown</h3>
                <div className="space-y-3">
                    {paymentBreakdown.map((item) => (
                        <div key={item.method} className="flex items-center gap-3">
                            <p className="text-xs font-semibold w-20 shrink-0" style={{ color: '#94A3B8' }}>{item.method}</p>
                            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                                <div className="h-full rounded-full transition-all" style={{ width: `${item.pct}%`, background: item.color }} />
                            </div>
                            <p className="text-xs font-semibold w-16 text-right" style={{ color: item.color }}>{item.value}</p>
                            <p className="text-xs w-8 text-right" style={{ color: '#64748B' }}>{item.pct}%</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {[
                    { id: 'transactions', label: 'Transactions' },
                    { id: 'settlements', label: 'Settlements' },
                    { id: 'refunds', label: 'Refunds' },
                    { id: 'reports', label: 'Reports' },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-all"
                        style={activeTab === tab.id
                            ? { background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white' }
                            : { color: '#64748B' }}
                        suppressHydrationWarning
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'transactions' && (
                <div className="space-y-4">
                    {/* Search & Filter */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl flex-1" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                            <Search size={14} style={{ color: '#64748B' }} />
                            <input
                                type="text"
                                placeholder="Search by customer, transaction ID, Razorpay ID..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                className="bg-transparent text-sm outline-none flex-1"
                                style={{ color: '#F8FAFC' }}
                            />
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {['all', 'upi', 'card', 'wallet', 'cash', 'netbanking'].map((m) => (
                                <button
                                    key={m}
                                    onClick={() => { setMethodFilter(m); setPage(1); }}
                                    className="px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-all"
                                    style={methodFilter === m
                                        ? { background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white' }
                                        : { background: 'rgba(255,255,255,0.05)', color: '#64748B', border: '1px solid rgba(255,255,255,0.08)' }}
                                    suppressHydrationWarning
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Transactions Table */}
                    <div className="glass-card overflow-hidden">
                        <div className="overflow-x-auto scrollbar-thin">
                            <table className="w-full">
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                        {['Transaction ID', 'Type', 'Customer', 'Method', 'Amount', 'Status', 'Razorpay ID', 'Date', 'Actions'].map((col) => (
                                            <th key={col} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>{col}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginated.map((txn) => {
                                        const MethodIcon = METHOD_ICONS[txn.method];
                                        const ss = STATUS_STYLES[txn.status];
                                        return (
                                            <tr key={txn.id} className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                                                <td className="px-4 py-3 text-xs font-mono font-semibold" style={{ color: '#FF6B00' }}>{txn.id}</td>
                                                <td className="px-4 py-3 text-xs text-white">{txn.type}</td>
                                                <td className="px-4 py-3 text-xs text-white">{txn.customer}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-1.5">
                                                        <MethodIcon size={13} style={{ color: METHOD_COLORS[txn.method] }} />
                                                        <span className="text-xs font-semibold uppercase" style={{ color: METHOD_COLORS[txn.method] }}>{txn.method}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm font-bold text-white">{txn.amount}</td>
                                                <td className="px-4 py-3">
                                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize" style={{ background: ss.bg, color: ss.color }}>
                                                        {txn.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-[10px] font-mono" style={{ color: '#64748B' }}>{txn.razorpayId}</td>
                                                <td className="px-4 py-3 text-xs" style={{ color: '#64748B' }}>{txn.date}</td>
                                                <td className="px-4 py-3">
                                                    <button className="p-1.5 rounded-lg nav-item" suppressHydrationWarning>
                                                        <Eye size={13} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center justify-between px-4 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                            <p className="text-xs" style={{ color: '#64748B' }}>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-1.5 rounded-lg nav-item disabled:opacity-40" suppressHydrationWarning><ChevronLeft size={14} /></button>
                                <span className="text-xs font-semibold text-white">{page} / {Math.max(1, totalPages)}</span>
                                <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg nav-item disabled:opacity-40" suppressHydrationWarning><ChevronRight size={14} /></button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'settlements' && (
                <div className="space-y-3">
                    <p className="text-sm font-semibold text-white">Pending Vendor Settlements</p>
                    {[
                        { vendor: 'Biryani Palace', amount: '₹12,400', orders: 45, due: 'Today' },
                        { vendor: 'TechZone Electronics', amount: '₹23,400', orders: 12, due: 'Tomorrow' },
                        { vendor: 'Fresh Mart', amount: '₹8,900', orders: 67, due: 'In 2 days' },
                    ].map((s) => (
                        <div key={s.vendor} className="glass-card p-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-white">{s.vendor}</p>
                                <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{s.orders} orders · Due {s.due}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <p className="text-lg font-bold" style={{ color: '#FF6B00' }}>{s.amount}</p>
                                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }} suppressHydrationWarning>
                                    <ArrowDownToLine size={13} /> Settle
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'refunds' && (
                <div className="space-y-3">
                    <p className="text-sm font-semibold text-white">Refund Requests</p>
                    {[
                        { customer: 'Anita Patel', order: 'DG-001145', amount: '₹340', reason: 'Wrong items', status: 'processed' },
                        { customer: 'Sunita Rao', order: 'DG-001089', amount: '₹890', reason: 'Order not delivered', status: 'pending' },
                        { customer: 'Vikram Joshi', order: 'DG-001034', amount: '₹220', reason: 'Damaged product', status: 'pending' },
                    ].map((r) => (
                        <div key={r.order} className="glass-card p-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-white">{r.customer}</p>
                                <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{r.order} · {r.reason}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <p className="text-sm font-bold" style={{ color: '#EF4444' }}>{r.amount}</p>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize" style={r.status === 'processed' ? { background: 'rgba(16,185,129,0.12)', color: '#10B981' } : { background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>
                                    {r.status}
                                </span>
                                {r.status === 'pending' && (
                                    <button className="px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(59,130,246,0.12)', color: '#3B82F6' }} suppressHydrationWarning>Process</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'reports' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                        { title: 'Sales Report', desc: 'Daily, weekly, monthly sales summary', icon: BarChart2, color: '#3B82F6' },
                        { title: 'Tax Report', desc: 'GST and tax collection summary', icon: Receipt, color: '#10B981' },
                        { title: 'Settlement Report', desc: 'Vendor settlement history', icon: Building2, color: '#F59E0B' },
                        { title: 'Transaction History', desc: 'Complete transaction log', icon: CreditCard, color: '#A855F7' },
                    ].map((r) => (
                        <div key={r.title} className="glass-card p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: `rgba(${r.color.slice(1).match(/.{2}/g)?.map(h => parseInt(h, 16)).join(',')},0.12)` }}>
                                <r.icon size={22} style={{ color: r.color }} />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-semibold text-white">{r.title}</p>
                                <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{r.desc}</p>
                            </div>
                            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00' }} suppressHydrationWarning>
                                <Download size={12} /> Download
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Instant Admin Money Transfer Modal */}
            <AdminSendMoneyModal
                isOpen={showSendMoneyModal}
                onClose={() => setShowSendMoneyModal(false)}
            />
        </div>
    );
}
