'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Tag, Percent, Users, Plus, X, Loader2 } from 'lucide-react';
import { getCoupons, createCoupon } from '@/lib/api';
import { toast } from 'sonner';

interface Coupon {
    id: string;
    code: string;
    discount: string;
    minOrder: string;
    type: string;
    usage: number;
    status: string;
    createdAt: string;
}

export default function CouponsPage() {
    const [couponsList, setCouponsList] = useState<Coupon[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form inputs state
    const [code, setCode] = useState('');
    const [discount, setDiscount] = useState('');
    const [minOrder, setMinOrder] = useState('');
    const [type, setType] = useState('Flat');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchCoupons = async () => {
        setIsLoading(true);
        try {
            const data = await getCoupons();
            setCouponsList(data || []);
        } catch (error: any) {
            console.error('Failed to fetch coupons:', error);
            toast.error('Could not load coupons. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleCreateCoupon = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!code || !discount || !minOrder || !type) {
            toast.error('Please fill in all fields.');
            return;
        }

        setIsSubmitting(true);
        try {
            await createCoupon({
                code: code.trim().toUpperCase(),
                discount: discount.trim(),
                minOrder: minOrder.trim(),
                type
            });
            toast.success(`Coupon "${code.toUpperCase()}" created and broadcasted successfully!`);
            setIsModalOpen(false);
            // Reset fields
            setCode('');
            setDiscount('');
            setMinOrder('');
            setType('Flat');
            // Refresh list
            fetchCoupons();
        } catch (error: any) {
            console.error('Failed to create coupon:', error);
            toast.error(error.response?.data?.message || 'Error creating coupon. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Calculate quick metrics
    const activeCount = couponsList.filter(c => c.status === 'Active').length;
    
    // Format numbers
    const totalDiscountAmount = couponsList.reduce((acc, c) => {
        const num = parseInt(c.discount.replace(/\D/g, ''));
        return acc + (isNaN(num) ? 0 : num * c.usage);
    }, 0);

    return (
        <AppLayout pageTitle="Coupons & Referrals" breadcrumb={['Admin', 'Coupons']}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-white">Coupons & Referral Management</h2>
                        <p className="text-xs mt-0.5 text-[#64748B]">Create, monitor and manage discount coupons and referral rewards</p>
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold self-start hover:opacity-90 active:scale-[0.98] transition-all" 
                        style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white' }}
                    >
                        <Plus size={14} /> Create Coupon
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="glass-card p-5">
                        <Tag size={20} className="text-[#FF6B00] mb-2" />
                        <h3 className="text-sm font-semibold text-white">Active Coupons</h3>
                        <p className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : activeCount}</p>
                    </div>
                    <div className="glass-card p-5">
                        <Percent size={20} className="text-[#10B981] mb-2" />
                        <h3 className="text-sm font-semibold text-white">Total Discount Given</h3>
                        <p className="text-2xl font-bold text-white mt-1">₹{isLoading ? '...' : totalDiscountAmount.toLocaleString()}</p>
                    </div>
                    <div className="glass-card p-5">
                        <Users size={20} className="text-[#3B82F6] mb-2" />
                        <h3 className="text-sm font-semibold text-white">Referral Conversions</h3>
                        <p className="text-2xl font-bold text-white mt-1">340</p>
                    </div>
                </div>

                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto scrollbar-thin">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#64748B]">CODE</th>
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#64748B]">DISCOUNT</th>
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#64748B]">MIN ORDER</th>
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#64748B]">TYPE</th>
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#64748B]">USAGE</th>
                                    <th className="text-left px-5 py-3 text-xs font-semibold text-[#64748B]">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-8 text-center text-[#64748B]">
                                            <div className="flex items-center justify-center gap-2">
                                                <Loader2 size={16} className="animate-spin text-[#FF6B00]" />
                                                <span>Loading coupons...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : couponsList.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-8 text-center text-[#64748B]">
                                            No coupons found. Click "Create Coupon" to add one.
                                        </td>
                                    </tr>
                                ) : couponsList.map((c) => (
                                    <tr key={c.id} className="border-b hover:bg-white/[0.01]" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                                        <td className="px-5 py-3 text-sm font-bold text-[#FF6B00]">{c.code}</td>
                                        <td className="px-5 py-3 text-sm text-white">{c.discount}</td>
                                        <td className="px-5 py-3 text-sm text-white">{c.minOrder}</td>
                                        <td className="px-5 py-3 text-sm text-[#94A3B8]">{c.type}</td>
                                        <td className="px-5 py-3 text-sm text-[#94A3B8]">{c.usage} times</td>
                                        <td className="px-5 py-3">
                                            <span 
                                                className="text-[10px] font-semibold px-2 py-0.5 rounded-full" 
                                                style={{ 
                                                    background: c.status === 'Active' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', 
                                                    color: c.status === 'Active' ? '#10B981' : '#EF4444' 
                                                }}
                                            >
                                                {c.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Dialog */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}>
                    <div className="w-full max-w-md rounded-2xl flex flex-col p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200" style={{ background: 'rgba(15,15,22,0.98)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        {/* Modal Header */}
                        <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Tag size={18} className="text-[#FF6B00]" />
                                Create New Coupon
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                                <X size={16} style={{ color: '#94A3B8' }} />
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handleCreateCoupon} className="space-y-4 mt-4">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-[#94A3B8]">Coupon Code</label>
                                <input 
                                    type="text" 
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                                    placeholder="e.g. WELCOME100" 
                                    className="w-full px-3 py-2 rounded-xl text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] transition-all"
                                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                                    required
                                    disabled={isSubmitting}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-[#94A3B8]">Discount</label>
                                    <input 
                                        type="text" 
                                        value={discount}
                                        onChange={(e) => setDiscount(e.target.value)}
                                        placeholder="e.g. ₹100 Off or 10%" 
                                        className="w-full px-3 py-2 rounded-xl text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] transition-all"
                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-[#94A3B8]">Min Order Value</label>
                                    <input 
                                        type="text" 
                                        value={minOrder}
                                        onChange={(e) => setMinOrder(e.target.value)}
                                        placeholder="e.g. ₹299" 
                                        className="w-full px-3 py-2 rounded-xl text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#FF6B00] transition-all"
                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-[#94A3B8]">Coupon Type</label>
                                <select 
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#FF6B00] transition-all cursor-pointer"
                                    style={{ background: 'rgba(15,15,22,1)', border: '1px solid rgba(255,255,255,0.08)' }}
                                    disabled={isSubmitting}
                                >
                                    <option value="Flat">Flat discount</option>
                                    <option value="Percentage">Percentage discount</option>
                                    <option value="Delivery">Free Delivery</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2 bg-[#FF6B00]/10 p-3 rounded-xl border border-[#FF6B00]/20">
                                <Users size={16} className="text-[#FF6B00] shrink-0" />
                                <p className="text-[11px] text-[#94A3B8]">
                                    Creating this coupon will broadcast a WhatsApp alert notification to all registered customers automatically.
                                </p>
                            </div>

                            {/* Modal Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                                <button 
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/5 transition-all text-[#94A3B8]"
                                    disabled={isSubmitting}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all text-white disabled:opacity-50 disabled:scale-100" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin" />
                                            <span>Creating...</span>
                                        </>
                                    ) : (
                                        <span>Create & Broadcast</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
