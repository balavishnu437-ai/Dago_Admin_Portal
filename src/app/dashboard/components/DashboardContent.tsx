import React, { useState, useEffect } from 'react';
import {
    ShoppingCart, Zap, CheckCircle, XCircle, Users, Store,
    Truck, Radio, Building2, IndianRupee, TrendingUp, AlertTriangle,
    Wallet, Banknote, CreditCard, RefreshCw, Star
} from 'lucide-react';
import MetricCard from './MetricCard';
import RevenueChart from './RevenueChart';
import OrdersBarChart from './OrdersBarChart';
import GrowthLineChart from './GrowthLineChart';
import AIUsageChart from './AIUsageChart';
import RiderRadarChart from './RiderRadarChart';
import LiveOrdersTable from './LiveOrdersTable';
import SystemHealthStrip from './SystemHealthStrip';
import { getDashboardStats } from '@/lib/api';

export default function DashboardContent() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getDashboardStats()
            .then((data) => {
                setStats(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Failed to load dashboard stats:', err);
                setLoading(false);
            });
    }, []);

    const ordersCount = stats ? (stats.totalOrders ?? stats.ordersCount ?? 0) : null;
    const liveOrdersCount = stats ? (stats.liveOrders ?? 0) : null;
    const completedOrdersCount = stats ? (stats.completedOrders ?? 0) : null;
    const cancelledOrdersCount = stats ? (stats.cancelledOrders ?? 0) : null;

    const customersCount = stats ? (stats.totalCustomers ?? stats.customersCount ?? 0) : null;
    const restaurantsCount = stats ? (stats.totalVendors ?? stats.restaurantsCount ?? 0) : null;
    const partnersCount = stats ? (stats.deliveryPartners ?? stats.partnersCount ?? 0) : null;
    const activeRidersCount = stats ? (stats.activeRiders ?? 0) : null;

    const onlineVendorsCount = stats ? (stats.onlineVendors ?? 0) : null;
    const dailyRevenue = stats ? (stats.dailyRevenue ?? 0) : null;
    const weeklyRevenue = stats ? (stats.weeklyRevenue ?? 0) : null;
    const monthlyRevenue = stats ? (stats.monthlyRevenue ?? stats.totalRevenue ?? 0) : null;

    const pendingPayments = stats ? (stats.pendingPayments ?? 0) : null;
    const cashCollected = stats ? (stats.cashCollected ?? 0) : null;
    const onlinePayments = stats ? (stats.onlinePayments ?? 0) : null;
    const refundRequests = stats ? (stats.refundRequests ?? 0) : null;
    const avgRating = stats ? (stats.averageRating ?? stats.averageRestaurantRating ?? 4.8) : null;

    const completionPercentage = ordersCount ? Math.round((completedOrdersCount / ordersCount) * 100) : 0;
    const cancellationPercentage = ordersCount ? Math.round((cancelledOrdersCount / ordersCount) * 100) : 0;
    const onlineVendorsPercentage = restaurantsCount ? Math.round((onlineVendorsCount / restaurantsCount) * 100) : 0;

    const metrics = [
        // Row 1
        { id: 'metric-total-orders', label: 'Total Orders', value: ordersCount !== null ? ordersCount.toLocaleString() : '...', subValue: 'Since platform launch', trend: 0, trendLabel: 'Platform count', icon: ShoppingCart, iconColor: '#3B82F6', iconBg: 'rgba(59,130,246,0.15)' },
        { id: 'metric-live-orders', label: 'Live Orders', value: liveOrdersCount !== null ? liveOrdersCount.toLocaleString() : '...', subValue: 'Right now in flight', trend: 0, trendLabel: 'Active status', icon: Zap, iconColor: '#FF6B00', iconBg: 'rgba(255,107,0,0.15)', pulse: true },
        { id: 'metric-completed', label: 'Completed Orders', value: completedOrdersCount !== null ? completedOrdersCount.toLocaleString() : '...', subValue: `${completionPercentage}% completion rate`, trend: 0, trendLabel: 'Delivered', icon: CheckCircle, iconColor: '#10B981', iconBg: 'rgba(16,185,129,0.15)' },
        { id: 'metric-cancelled', label: 'Cancelled Orders', value: cancelledOrdersCount !== null ? cancelledOrdersCount.toLocaleString() : '...', subValue: `${cancellationPercentage}% cancellation rate`, trend: 0, trendLabel: 'Cancelled', icon: XCircle, iconColor: '#EF4444', iconBg: 'rgba(239,68,68,0.15)', alert: false },
        // Row 2
        { id: 'metric-customers', label: 'Total Customers', value: customersCount !== null ? customersCount.toLocaleString() : '...', subValue: 'Verified accounts', trend: 0, trendLabel: 'Registered', icon: Users, iconColor: '#8B5CF6', iconBg: 'rgba(139,92,246,0.15)' },
        { id: 'metric-vendors', label: 'Total Vendors', value: restaurantsCount !== null ? restaurantsCount.toLocaleString() : '...', subValue: 'Active on platform', trend: 0, trendLabel: 'Onboarded', icon: Store, iconColor: '#F59E0B', iconBg: 'rgba(245,158,11,0.15)' },
        { id: 'metric-delivery-partners', label: 'Delivery Partners', value: partnersCount !== null ? partnersCount.toLocaleString() : '...', subValue: 'Registered riders', trend: 0, trendLabel: 'Fleet size', icon: Truck, iconColor: '#14B8A6', iconBg: 'rgba(20,184,166,0.15)' },
        { id: 'metric-active-riders', label: 'Active Riders', value: activeRidersCount !== null ? activeRidersCount.toLocaleString() : '...', subValue: 'Currently online', trend: 0, trendLabel: 'Online fleet', icon: Radio, iconColor: '#EC4899', iconBg: 'rgba(236,72,153,0.15)', alert: false },
        // Row 3
        { id: 'metric-online-vendors', label: 'Online Vendors', value: onlineVendorsCount !== null ? onlineVendorsCount.toLocaleString() : '...', subValue: `${onlineVendorsPercentage}% of total vendors`, trend: 0, trendLabel: 'Open stores', icon: Building2, iconColor: '#6366F1', iconBg: 'rgba(99,102,241,0.15)' },
        { id: 'metric-daily-revenue', label: 'Daily Revenue', value: dailyRevenue !== null ? `₹${dailyRevenue.toLocaleString()}` : '...', subValue: 'Today · GMV', trend: 0, trendLabel: 'Revenue today', icon: IndianRupee, iconColor: '#10B981', iconBg: 'rgba(16,185,129,0.15)' },
        { id: 'metric-weekly-revenue', label: 'Weekly Revenue', value: weeklyRevenue !== null ? `₹${weeklyRevenue.toLocaleString()}` : '...', subValue: 'Last 7 days · GMV', trend: 0, trendLabel: 'Last 7 days', icon: TrendingUp, iconColor: '#3B82F6', iconBg: 'rgba(59,130,246,0.15)' },
        { id: 'metric-monthly-revenue', label: 'Monthly Revenue', value: monthlyRevenue !== null ? `₹${monthlyRevenue.toLocaleString()}` : '...', subValue: 'Last 30 days · MTD', trend: 0, trendLabel: 'Last 30 days', icon: TrendingUp, iconColor: '#FF6B00', iconBg: 'rgba(255,107,0,0.15)' },
        // Row 4
        { id: 'metric-pending-payments', label: 'Pending Payments', value: pendingPayments !== null ? `₹${pendingPayments.toLocaleString()}` : '...', subValue: 'Transactions pending', trend: 0, trendLabel: 'Pending payout', icon: AlertTriangle, iconColor: '#F59E0B', iconBg: 'rgba(255,158,11,0.15)', alert: true },
        { id: 'metric-cash-collected', label: 'Cash Collected', value: cashCollected !== null ? `₹${cashCollected.toLocaleString()}` : '...', subValue: 'By riders today (COD)', trend: 0, trendLabel: 'COD settlements', icon: Banknote, iconColor: '#10B981', iconBg: 'rgba(16,185,129,0.15)' },
        { id: 'metric-online-payments', label: 'Online Payments', value: onlinePayments !== null ? `₹${onlinePayments.toLocaleString()}` : '...', subValue: 'UPI + Cards + Wallet', trend: 0, trendLabel: 'Digital payments', icon: CreditCard, iconColor: '#3B82F6', iconBg: 'rgba(59,130,246,0.15)' },
        { id: 'metric-refunds', label: 'Refund Requests', value: refundRequests !== null ? refundRequests.toLocaleString() : '...', subValue: 'Refunds processing', trend: 0, trendLabel: 'Unresolved', icon: RefreshCw, iconColor: '#EF4444', iconBg: 'rgba(239,68,68,0.15)', alert: true },
        // Row 5 — single
        { id: 'metric-satisfaction', label: 'Customer Satisfaction', value: avgRating !== null ? `${Number(avgRating).toFixed(1)} / 5.0` : '...', subValue: 'Based on vendor ratings', trend: 0, trendLabel: 'Platform avg', icon: Star, iconColor: '#F59E0B', iconBg: 'rgba(245,158,11,0.15)' },
    ];

    return (
        <div className="space-y-6">
            {/* KPI Bento Grid — 4 cols, 5 rows */}
            {/* Row 1-4: 4 cards each */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
                {metrics.slice(0, 16).map((m) => (
                    <MetricCard key={m.id} {...m} />
                ))}
            </div>
            {/* Row 5: 1 card spanning full width */}
            <div className="grid grid-cols-1">
                <MetricCard key={metrics[16].id} {...metrics[16]} />
            </div>
            {/* Charts Row 1: Revenue (wide) + Orders Bar */}
            <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-5 gap-4">
                <div className="lg:col-span-3 xl:col-span-3">
                    <RevenueChart data={stats?.revenueTrend} />
                </div>
                <div className="lg:col-span-2 xl:col-span-2">
                    <OrdersBarChart data={stats?.hourlyOrders} />
                </div>
            </div>
            {/* Charts Row 2: Growth + Rider Radar + AI Usage */}
            <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 gap-4">
                <div className="lg:col-span-1">
                    <GrowthLineChart data={stats?.platformGrowth} />
                </div>
                <div className="lg:col-span-1">
                    <RiderRadarChart data={stats?.riderPerformance} />
                </div>
                <div className="lg:col-span-1">
                    <AIUsageChart data={stats?.aiUsage} />
                </div>
            </div>
            {/* Live Orders Table */}
            <LiveOrdersTable />
            {/* System Health */}
            <SystemHealthStrip />
        </div>
    );
}