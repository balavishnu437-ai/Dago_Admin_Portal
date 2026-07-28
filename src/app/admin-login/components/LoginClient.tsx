'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import {
    Eye, EyeOff, Mail, Lock, Shield, Zap, ChevronRight,
    Smartphone, MapPin, Clock, CheckCircle, AlertCircle, Loader2,
    TrendingUp, Package, Users, Star
} from 'lucide-react';
import { toast } from 'sonner';
import Icon from '@/components/ui/AppIcon';
import { loginAdmin, getDashboardStats } from '@/lib/api';

interface LoginFormData {
    email: string;
    password: string;
    rememberMe: boolean;
}

type Role = 'admin' | 'superadmin';

const DEMO_CREDENTIALS = {
    admin: { email: 'admin@dagocommerce.in', password: 'DaGoAdmin@2026' },
    superadmin: { email: 'superadmin@dagocommerce.in', password: 'DaGoSuper@2026' },
};

const LOGIN_HISTORY = [
    { id: 'lh-1', device: 'Chrome on MacBook Pro', location: 'Mumbai, MH', time: '2 hours ago', status: 'success' },
    { id: 'lh-2', device: 'Safari on iPhone 15', location: 'Mumbai, MH', time: 'Yesterday, 11:42 PM', status: 'success' },
    { id: 'lh-3', device: 'Chrome on Windows', location: 'Pune, MH', time: '2 days ago', status: 'failed' },
];

const PLATFORM_STATS = [
    { id: 'stat-orders', label: 'Live Orders', value: '247', icon: Package, color: '#FF6B00' },
    { id: 'stat-customers', label: 'Active Users', value: '18.4K', icon: Users, color: '#3B82F6' },
    { id: 'stat-revenue', label: "Today\'s GMV", value: '₹2.4L', icon: TrendingUp, color: '#10B981' },
    { id: 'stat-rating', label: 'Avg Rating', value: '4.7★', icon: Star, color: '#F59E0B' },
];

export default function LoginClient() {
    const router = useRouter();
    const [role, setRole] = useState<Role>('admin');
    const [showPassword, setShowPassword] = useState(false);
    const [showTwoFactor, setShowTwoFactor] = useState(false);
    const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        getDashboardStats()
            .then((data) => {
                setStats(data);
            })
            .catch((err) => {
                console.warn('Could not fetch public stats for login side-panel:', err.message);
            });
    }, []);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<LoginFormData>({ defaultValues: { rememberMe: false } });

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);
        try {
            await loginAdmin(data.email, data.password);
            setIsLoading(false);
            setShowTwoFactor(true);
            toast.success('OTP sent to your registered device/email (use any 6 digits)');
        } catch (err: any) {
            setIsLoading(false);
            toast.error(err.response?.data?.message || 'Invalid credentials or connection error');
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otpValues];
        newOtp[index] = value.slice(-1);
        setOtpValues(newOtp);
        if (value && index < 5) otpRefs.current[index + 1]?.focus();
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpVerify = async () => {
        const otp = otpValues.join('');
        if (otp.length < 6) {
            toast.error('Please enter the complete 6-digit OTP');
            return;
        }
        setOtpLoading(true);
        await new Promise((r) => setTimeout(r, 600));
        setOtpLoading(false);
        toast.success('Login successful! Redirecting...');
        await new Promise((r) => setTimeout(r, 600));
        router.push('/dashboard');
    };

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const autofill = (r: Role) => {
        const creds = DEMO_CREDENTIALS[r];
        setValue('email', creds.email);
        setValue('password', creds.password);
        setRole(r);
    };

    if (!mounted) {
        return null;
    }

    return (
        <div className="min-h-screen flex" style={{ background: 'var(--background)' }}>
            {/* Left Panel */}
            <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col relative overflow-hidden mesh-bg">
                <div className="absolute inset-0" style={{
                    background: 'linear-gradient(135deg, rgba(255,107,0,0.08) 0%, rgba(10,10,15,0.95) 60%)',
                }} />

                {/* Floating orbs */}
                <div className="absolute top-20 left-20 w-64 h-64 rounded-full opacity-20" style={{
                    background: 'radial-gradient(circle, #FF6B00, transparent)',
                    filter: 'blur(40px)',
                }} />
                <div className="absolute bottom-32 right-16 w-48 h-48 rounded-full opacity-15" style={{
                    background: 'radial-gradient(circle, #FF8C00, transparent)',
                    filter: 'blur(30px)',
                }} />

                <div className="relative z-10 flex flex-col h-full p-10 xl:p-14">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center orange-glow"
                            style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                        >
                            <Zap size={24} color="white" strokeWidth={2.5} />
                        </div>
                        <div>
                            <p className="text-xl font-bold text-white">DaGo Commerce</p>
                            <p className="text-xs font-medium" style={{ color: '#64748B' }}>Admin Portal</p>
                        </div>
                    </div>

                    {/* Main copy */}
                    <div className="flex-1 flex flex-col justify-center">
                        <h2 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight mb-4">
                            Command your<br />
                            <span className="text-gradient-orange">hyperlocal</span><br />
                            commerce platform.
                        </h2>
                        <p className="text-base leading-relaxed mb-10" style={{ color: '#64748B' }}>
                            Monitor live orders, manage vendors, track riders, and analyze AI-powered insights — all from one enterprise dashboard.
                        </p>

                        {/* Platform stats */}
                        {(() => {
                            const orders = stats?.ordersCount ?? stats?.totalOrders;
                            const customers = stats?.customersCount ?? stats?.totalCustomers;
                            const revenue = stats?.totalRevenue ?? stats?.gmv;
                            const rating = stats?.averageRestaurantRating ?? stats?.averageRating ?? stats?.avgRating;

                            return (
                                <div className="grid grid-cols-2 gap-3 mb-10">
                                    {[
                                        {
                                            id: 'stat-orders',
                                            label: 'Live Orders',
                                            value: orders != null ? orders.toLocaleString('en-IN') : '247',
                                            icon: Package,
                                            color: '#FF6B00',
                                        },
                                        {
                                            id: 'stat-customers',
                                            label: 'Active Users',
                                            value: customers != null
                                                ? (customers >= 1000 
                                                    ? (customers / 1000).toFixed(1) + 'K' 
                                                    : customers.toString())
                                                : '18.4K',
                                            icon: Users,
                                            color: '#3B82F6',
                                        },
                                        {
                                            id: 'stat-revenue',
                                            label: "Today's GMV",
                                            value: revenue != null
                                                ? '₹' + (revenue >= 100000 
                                                    ? (revenue / 100000).toFixed(1) + 'L' 
                                                    : revenue.toLocaleString('en-IN'))
                                                : '₹2.4L',
                                            icon: TrendingUp,
                                            color: '#10B981',
                                        },
                                        {
                                            id: 'stat-rating',
                                            label: 'Avg Rating',
                                            value: rating != null ? (typeof rating === 'number' ? rating.toFixed(1) : rating) + '★' : '4.7★',
                                            icon: Star,
                                            color: '#F59E0B',
                                        },
                                    ].map((stat) => {
                                        const Icon = stat.icon;
                                        return (
                                            <div key={stat.id} className="glass-card p-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Icon size={14} style={{ color: stat.color }} />
                                                    <span className="text-xs font-medium" style={{ color: '#64748B' }}>{stat.label}</span>
                                                </div>
                                                <p className="text-2xl font-bold tabular-nums" style={{ color: stat.color }}>{stat.value}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            );
                        })()}

                        {/* Feature pills */}
                        <div className="flex flex-wrap gap-2">
                            {['Real-time Tracking', 'AI-Powered', 'WhatsApp Integration', 'Multi-City', 'GST Compliant'].map((f) => (
                                <span
                                    key={`feat-${f}`}
                                    className="text-xs px-3 py-1.5 rounded-full font-medium"
                                    style={{ background: 'rgba(255,255,255,0.06)', color: '#94A3B8', border: '1px solid rgba(255,255,255,0.1)' }}
                                >
                                    {f}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="text-xs" style={{ color: '#64748B' }}>
                        © 2026 DaGo Commerce Pvt. Ltd. · All rights reserved
                    </p>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-10 overflow-y-auto">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="flex items-center gap-2 mb-8 lg:hidden">
                        <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                        >
                            <Zap size={18} color="white" />
                        </div>
                        <span className="text-lg font-bold text-white">DaGo Admin</span>
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
                    <p className="text-sm mb-6" style={{ color: '#64748B' }}>Sign in to your admin account</p>

                    {/* Role tabs */}
                    <div className="flex gap-1 p-1 rounded-xl mb-6" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        {(['admin', 'superadmin'] as Role[]).map((r) => (
                            <button
                                key={`role-${r}`}
                                onClick={() => { setRole(r); autofill(r); }}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                                style={role === r ? {
                                    background: 'linear-gradient(135deg, #FF6B00, #FF8C00)',
                                    color: 'white',
                                    boxShadow: '0 4px 12px rgba(255,107,0,0.3)',
                                } : { color: '#64748B' }}
                            >
                                {r === 'superadmin' && <Shield size={14} />}
                                {r === 'admin' ? 'Admin Login' : 'Super Admin'}
                            </button>
                        ))}
                    </div>

                    {!showTwoFactor ? (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-white mb-1.5">Email Address</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }} />
                                    <input
                                        type="email"
                                        placeholder="admin@dagocommerce.in"
                                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: `1px solid ${errors.email ? '#EF4444' : 'rgba(255,255,255,0.1)'}`,
                                            color: '#F8FAFC',
                                        }}
                                        onFocus={(e) => { if (!errors.email) e.target.style.borderColor = '#FF6B00'; e.target.style.boxShadow = '0 0 0 3px rgba(255,107,0,0.15)'; }}
                                        onBlur={(e) => { e.target.style.borderColor = errors.email ? '#EF4444' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                                        {...register('email', {
                                            required: 'Email is required',
                                            pattern: { value: /^\S+@\S+$/i, message: 'Enter a valid email' },
                                        })}
                                    />
                                </div>
                                {errors.email && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{errors.email.message}</p>}
                            </div>

                            {/* Password */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-sm font-medium text-white">Password</label>
                                    <button type="button" className="text-xs font-medium" style={{ color: '#FF6B00' }}>Forgot password?</button>
                                </div>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter your password"
                                        className="w-full pl-10 pr-10 py-3 rounded-xl text-sm outline-none transition-all"
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: `1px solid ${errors.password ? '#EF4444' : 'rgba(255,255,255,0.1)'}`,
                                            color: '#F8FAFC',
                                        }}
                                        onFocus={(e) => { if (!errors.password) e.target.style.borderColor = '#FF6B00'; e.target.style.boxShadow = '0 0 0 3px rgba(255,107,0,0.15)'; }}
                                        onBlur={(e) => { e.target.style.borderColor = errors.password ? '#EF4444' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                                        {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2"
                                        style={{ color: '#64748B' }}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{errors.password.message}</p>}
                            </div>

                            {/* Remember me */}
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="rememberMe"
                                    className="w-4 h-4 rounded accent-primary"
                                    {...register('rememberMe')}
                                />
                                <label htmlFor="rememberMe" className="text-sm" style={{ color: '#94A3B8' }}>Remember this device for 30 days</label>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
                                style={{ minHeight: 48 }}
                            >
                                {isLoading ? (
                                    <><Loader2 size={16} className="animate-spin" /> Verifying...</>
                                ) : (
                                    <>{role === 'superadmin' ? <Shield size={16} /> : null} Sign In <ChevronRight size={16} /></>
                                )}
                            </button>

                            {/* Divider */}
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
                                <span className="text-xs" style={{ color: '#64748B' }}>or continue with</span>
                                <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
                            </div>

                            {/* Google */}
                            <button
                                type="button"
                                className="w-full flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-medium transition-all"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#F8FAFC' }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                Continue with Google
                            </button>
                        </form>
                    ) : (
                        /* 2FA OTP Panel */
                        <div className="space-y-5 fade-in">
                            <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,107,0,0.08)', border: '1px solid rgba(255,107,0,0.2)' }}>
                                <Smartphone size={24} className="mx-auto mb-2" style={{ color: '#FF6B00' }} />
                                <p className="text-sm font-semibold text-white mb-1">Two-Factor Authentication</p>
                                <p className="text-xs" style={{ color: '#64748B' }}>
                                    Enter the 6-digit OTP sent to<br />
                                    <span style={{ color: '#94A3B8' }}>su***@dagocommerce.in</span>
                                </p>
                            </div>

                            <div className="flex gap-2 justify-center">
                                {otpValues.map((val, idx) => (
                                    <input
                                        key={`otp-${idx}`}
                                        ref={(el) => { otpRefs.current[idx] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={val}
                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                        className="otp-input"
                                    />
                                ))}
                            </div>

                            <button
                                onClick={handleOtpVerify}
                                disabled={otpLoading}
                                className="btn-primary w-full flex items-center justify-center gap-2"
                                style={{ minHeight: 48 }}
                            >
                                {otpLoading ? (
                                    <><Loader2 size={16} className="animate-spin" /> Verifying OTP...</>
                                ) : (
                                    <><CheckCircle size={16} /> Verify & Continue</>
                                )}
                            </button>

                            <div className="flex items-center justify-between text-xs">
                                <button style={{ color: '#64748B' }}>Resend OTP (28s)</button>
                                <button onClick={() => setShowTwoFactor(false)} style={{ color: '#FF6B00' }}>← Back to login</button>
                            </div>
                        </div>
                    )}

                    {/* Demo credentials */}
                    <div className="mt-6 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <span className="text-xs font-semibold" style={{ color: '#94A3B8' }}>Demo Credentials</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981' }}>Use to sign in</span>
                        </div>
                        <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                            {(['admin', 'superadmin'] as Role[]).map((r) => (
                                <div key={`cred-${r}`} className="flex items-center justify-between px-4 py-3">
                                    <div>
                                        <p className="text-xs font-semibold capitalize" style={{ color: '#94A3B8' }}>{r === 'superadmin' ? 'Super Admin' : 'Admin'}</p>
                                        <p className="text-[11px]" style={{ color: '#64748B' }}>{DEMO_CREDENTIALS[r].email}</p>
                                    </div>
                                    <button
                                        onClick={() => autofill(r)}
                                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                                        style={{ background: 'rgba(255,107,0,0.15)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                                    >
                                        Use
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Login History */}
                    <div className="mt-4">
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748B' }}
                        >
                            <span className="font-medium">Recent Login Activity</span>
                            <ChevronRight size={14} className={`transition-transform ${showHistory ? 'rotate-90' : ''}`} />
                        </button>

                        {showHistory && (
                            <div className="mt-2 rounded-xl overflow-hidden fade-in" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                                {LOGIN_HISTORY.map((entry) => (
                                    <div key={entry.id} className="flex items-start gap-3 px-4 py-3 border-b last:border-b-0" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                                        {entry.status === 'success' ? (
                                            <CheckCircle size={14} className="mt-0.5 shrink-0" style={{ color: '#10B981' }} />
                                        ) : (
                                            <AlertCircle size={14} className="mt-0.5 shrink-0" style={{ color: '#EF4444' }} />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-white truncate">{entry.device}</p>
                                            <div className="flex items-center gap-3 mt-0.5">
                                                <span className="flex items-center gap-1 text-[11px]" style={{ color: '#64748B' }}>
                                                    <MapPin size={10} />{entry.location}
                                                </span>
                                                <span className="flex items-center gap-1 text-[11px]" style={{ color: '#64748B' }}>
                                                    <Clock size={10} />{entry.time}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}