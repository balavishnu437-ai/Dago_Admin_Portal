'use client';

import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { BarChart2, Download, Loader2 } from 'lucide-react';
import { downloadReport } from '@/lib/api';
import { toast } from 'sonner';

export default function ReportsPage() {
    const [downloadingType, setDownloadingType] = useState<string | null>(null);

    const list = [
        { type: 'sales', title: 'Sales Report', desc: 'Daily, weekly, monthly sales summary', size: '1.2 MB' },
        { type: 'tax', title: 'Tax Report', desc: 'GST and tax collection summary', size: '890 KB' },
        { type: 'settlement', title: 'Settlement Report', desc: 'Vendor settlement history logs', size: '2.1 MB' },
        { type: 'transactions', title: 'Transaction History', desc: 'Complete payment gateway logs', size: '5.4 MB' },
    ];

    const handleDownload = async (type: string, title: string) => {
        setDownloadingType(type);
        try {
            const data = await downloadReport(type);
            if (!data || !data.csv) {
                throw new Error('No data received');
            }
            
            // Create Blob and trigger native browser file download
            const blob = new Blob([data.csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `dago_${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            toast.success(`${title} downloaded successfully!`);
        } catch (error) {
            console.error('Failed to download report:', error);
            toast.error(`Could not generate or download ${title}.`);
        } finally {
            setDownloadingType(null);
        }
    };

    return (
        <AppLayout pageTitle="Reports" breadcrumb={['Admin', 'Reports']}>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white">System Reports</h2>
                    <p className="text-xs mt-0.5 text-[#64748B]">Download audit logs and sales reports</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {list.map((item) => (
                        <div key={item.title} className="glass-card p-5 flex items-center gap-4 hover:bg-white/[0.01] transition-all">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(59,130,246,0.12)' }}>
                                <BarChart2 size={22} style={{ color: '#3B82F6' }} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                                <p className="text-xs text-[#64748B] mt-0.5">{item.desc} · {item.size}</p>
                            </div>
                            <button 
                                onClick={() => handleDownload(item.type, item.title)}
                                disabled={downloadingType !== null}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100" 
                                style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00' }}
                            >
                                {downloadingType === item.type ? (
                                    <>
                                        <Loader2 size={12} className="animate-spin" />
                                        <span>Generating...</span>
                                    </>
                                ) : (
                                    <>
                                        <Download size={12} />
                                        <span>Download</span>
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
