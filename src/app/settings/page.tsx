'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Save, Loader2, User, Key, Mail, Phone } from 'lucide-react';
import { getSettings, saveSettings, getMe, updateMe } from '@/lib/api';
import { toast } from 'sonner';

export default function SettingsPage() {
    // Delivery Settings
    const [commissionFee, setCommissionFee] = useState<string>('10');
    const [defaultDeliveryFee, setDefaultDeliveryFee] = useState<string>('30');
    const [paymentQrUrl, setPaymentQrUrl] = useState<string>('');
    
    // Profile Settings
    const [email, setEmail] = useState<string>('');
    const [phoneNumber, setPhoneNumber] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const [isLoading, setIsLoading] = useState(true);
    const [isSavingSettings, setIsSavingSettings] = useState(false);
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [settingsRes, profileRes] = await Promise.all([
                getSettings().catch(err => {
                    console.error('Failed to load global settings:', err);
                    return null;
                }),
                getMe().catch(err => {
                    console.error('Failed to load user profile:', err);
                    return null;
                })
            ]);

            if (settingsRes) {
                setCommissionFee(String(settingsRes.commissionFee));
                setDefaultDeliveryFee(String(settingsRes.defaultDeliveryFee));
                setPaymentQrUrl(settingsRes.paymentQrUrl || '');
            }

            if (profileRes) {
                setEmail(profileRes.email || '');
                setPhoneNumber(profileRes.phoneNumber || '');
            }
        } catch (error) {
            console.error('Error loading dashboard settings:', error);
            toast.error('Could not retrieve settings data.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPaymentQrUrl(reader.result as string);
                toast.success('QR Code loaded successfully. Save configuration to apply!');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveSettings = async () => {
        const comm = parseFloat(commissionFee);
        const deliv = parseFloat(defaultDeliveryFee);

        if (isNaN(comm) || comm < 0 || comm > 100) {
            toast.error('Please enter a valid platform commission fee percentage (0-100).');
            return;
        }

        if (isNaN(deliv) || deliv < 0) {
            toast.error('Please enter a valid default delivery fee.');
            return;
        }

        setIsSavingSettings(true);
        try {
            await saveSettings({
                commissionFee: comm,
                defaultDeliveryFee: deliv,
                paymentQrUrl: paymentQrUrl.trim() || undefined
            } as any);
            toast.success('Configuration saved successfully!');
        } catch (error) {
            console.error('Failed to save settings:', error);
            toast.error('Failed to save configuration.');
        } finally {
            setIsSavingSettings(false);
        }
    };

    const handleSaveProfile = async () => {
        if (!phoneNumber.trim()) {
            toast.error('Phone number cannot be empty.');
            return;
        }

        setIsSavingProfile(true);
        try {
            const payload: any = {
                email: email.trim(),
                phoneNumber: phoneNumber.trim()
            };
            if (password) {
                payload.password = password;
            }

            await updateMe(payload);
            toast.success('Profile updated successfully!');
            setPassword(''); // Clear password field
            
            // Reload Topbar profile trigger
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new Event('storage'));
            }
        } catch (error) {
            console.error('Failed to save profile:', error);
            toast.error('Failed to update profile details.');
        } finally {
            setIsSavingProfile(false);
        }
    };

    return (
        <AppLayout pageTitle="Settings" breadcrumb={['Admin', 'Settings']}>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white">System Settings & Profile</h2>
                    <p className="text-xs mt-0.5 text-[#64748B]">Manage platform parameters and update your admin profile settings</p>
                </div>

                {isLoading ? (
                    <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
                        <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
                        <p className="text-sm text-[#94A3B8]">Loading settings data...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Margins Settings Card */}
                        <div className="glass-card p-6 space-y-4 flex flex-col justify-between">
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-white/5">
                                    <Save size={16} className="text-[#FF6B00]" />
                                    <span>Delivery & Margins</span>
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Platform commission fee (%)</label>
                                        <input 
                                            type="number" 
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={commissionFee} 
                                            onChange={(e) => setCommissionFee(e.target.value)}
                                            disabled={isSavingSettings}
                                            placeholder="10"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Default Delivery Fee (₹)</label>
                                        <input 
                                            type="number" 
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={defaultDeliveryFee} 
                                            onChange={(e) => setDefaultDeliveryFee(e.target.value)}
                                            disabled={isSavingSettings}
                                            placeholder="30"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase">Payment QR Code (Only Visible to WhatsApp Customer)</label>
                                        <div className="flex flex-col gap-3">
                                            {paymentQrUrl && (
                                                <div className="w-24 h-24 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center bg-white/5 relative group">
                                                    <img src={paymentQrUrl} alt="Payment QR" className="max-w-full max-h-full object-contain" />
                                                    <button 
                                                        onClick={() => setPaymentQrUrl('')}
                                                        className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] font-bold text-red-500 transition-all"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            )}
                                            <div className="flex gap-2">
                                                <input 
                                                    type="text" 
                                                    className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B00]" 
                                                    value={paymentQrUrl} 
                                                    onChange={(e) => setPaymentQrUrl(e.target.value)}
                                                    disabled={isSavingSettings}
                                                    placeholder="Paste QR Link or Browse File →"
                                                />
                                                <label className="px-3 py-2 rounded-xl text-xs font-semibold text-white bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 flex items-center justify-center shrink-0">
                                                    <span>Browse</span>
                                                    <input 
                                                        type="file" 
                                                        accept="image/*" 
                                                        className="hidden" 
                                                        onChange={handleQrUpload} 
                                                        disabled={isSavingSettings}
                                                    />
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4">
                                <button 
                                    onClick={handleSaveSettings}
                                    disabled={isSavingSettings}
                                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                >
                                    {isSavingSettings ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin" />
                                            <span>Saving Settings...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save size={14} />
                                            <span>Save Configuration</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Admin Profile Settings Card */}
                        <div className="glass-card p-6 space-y-4 flex flex-col justify-between">
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-white/5">
                                    <User size={16} className="text-[#FF6B00]" />
                                    <span>Admin Profile Settings</span>
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase flex items-center gap-1.5">
                                            <Mail size={12} />
                                            <span>Email address</span>
                                        </label>
                                        <input 
                                            type="email" 
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={email} 
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={isSavingProfile}
                                            placeholder="admin@dagocommerce.in"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase flex items-center gap-1.5">
                                            <Phone size={12} />
                                            <span>Phone number</span>
                                        </label>
                                        <input 
                                            type="text" 
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={phoneNumber} 
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            disabled={isSavingProfile}
                                            placeholder="910000000000"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#64748B] mb-2 uppercase flex items-center gap-1.5">
                                            <Key size={12} />
                                            <span>New Password</span>
                                        </label>
                                        <input 
                                            type="password" 
                                            className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6B00]" 
                                            value={password} 
                                            onChange={(e) => setPassword(e.target.value)}
                                            disabled={isSavingProfile}
                                            placeholder="Leave blank to keep existing password"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4">
                                <button 
                                    onClick={handleSaveProfile}
                                    disabled={isSavingProfile}
                                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100" 
                                    style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                                >
                                    {isSavingProfile ? (
                                        <>
                                            <Loader2 size={14} className="animate-spin" />
                                            <span>Saving Profile...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save size={14} />
                                            <span>Save Profile</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
