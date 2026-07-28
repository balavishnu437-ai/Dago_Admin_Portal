'use client';

import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Star, Loader2 } from 'lucide-react';
import { getReviews } from '@/lib/api';
import { toast } from 'sonner';

interface Review {
    id: string;
    author: string;
    target: string;
    rating: number;
    text: string;
    createdAt: string;
}

export default function ReviewsPage() {
    const [reviewsList, setReviewsList] = useState<Review[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getReviews()
            .then(data => {
                const list = Array.isArray(data) ? data : (data?.reviews || data?.data || []);
                setReviewsList(list);
            })
            .catch(err => {
                console.error('Failed to load reviews:', err);
                setReviewsList([]);
                toast.error('Could not load customer reviews.');
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    function formatRelativeTime(dateString: string) {
        const now = new Date();
        const created = new Date(dateString);
        const diffMs = now.getTime() - created.getTime();
        
        if (diffMs < 0) return 'Just now';
        
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 60) {
            return `${diffMins || 1} min${diffMins !== 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hr${diffHours !== 1 ? 's' : ''} ago`;
        } else {
            return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        }
    }

    return (
        <AppLayout pageTitle="Reviews" breadcrumb={['Admin', 'Reviews']}>
            <div className="space-y-6">
                <div>
                    <h2 className="text-xl font-bold text-white">Ratings & Reviews Log</h2>
                    <p className="text-xs mt-0.5 text-[#64748B]">Monitor reviews given by customers to vendors and drivers</p>
                </div>

                {isLoading ? (
                    <div className="glass-card p-12 flex flex-col items-center justify-center gap-3">
                        <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
                        <p className="text-sm text-[#94A3B8]">Loading ratings and reviews...</p>
                    </div>
                ) : !Array.isArray(reviewsList) || reviewsList.length === 0 ? (
                    <div className="glass-card p-12 text-center text-[#94A3B8]">
                        No customer reviews found.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {reviewsList.map((item) => (
                            <div key={item.id} className="glass-card p-4 space-y-2 hover:bg-white/[0.01] transition-all">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="text-sm font-semibold text-white">{item.author}</span>
                                        <span className="text-xs text-[#64748B] ml-2">to {item.target}</span>
                                    </div>
                                    <span className="text-xs text-[#64748B]">{formatRelativeTime(item.createdAt)}</span>
                                </div>
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star key={s} size={12} fill={s <= item.rating ? '#F59E0B' : 'none'} style={{ color: '#F59E0B' }} />
                                    ))}
                                </div>
                                <p className="text-xs text-[#94A3B8] italic">"{item.text}"</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
