'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useChat } from '@/lib/hooks/useChat';
import toast from 'react-hot-toast';
import { Bot, Send, MessageSquare, CheckCircle, XCircle, Sparkles, Clock } from 'lucide-react';
import { getAiDashboardStats } from '@/lib/api';

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

function GeminiChatPanel() {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'assistant', content: 'Hello! I\'m DaGo AI powered by Gemini. I can help you analyze platform data, answer customer queries, generate insights, and assist with admin tasks. How can I help you today?', timestamp: 'Just now' }
    ]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { response, isLoading, error, sendMessage } = useChat('GEMINI', 'gemini/gemini-2.5-flash', true);

    useEffect(() => {
        if (error) toast.error(error.message);
    }, [error]);

    useEffect(() => {
        if (response && !isLoading) {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
            setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === 'assistant' && last.content === response) return prev;
                const withoutStreaming = prev.filter((m) => !(m.role === 'assistant' && m.content === '...'));
                return [...withoutStreaming, { role: 'assistant', content: response, timestamp: timeStr }];
            });
        }
    }, [response, isLoading]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, response]);

    const handleSend = () => {
        if (!input.trim() || isLoading) return;
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        const userMsg: ChatMessage = { role: 'user', content: input, timestamp: timeStr };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setInput('');

        const apiMessages = [
            { role: 'system' as const, content: 'You are DaGo AI, an intelligent admin assistant for DaGo Commerce — an AI-powered hyperlocal commerce platform in India. You help administrators analyze data, manage operations, answer questions about customers, vendors, orders, and provide actionable insights. Be concise, professional, and helpful.' },
            ...newMessages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        ];

        sendMessage(apiMessages, { temperature: 0.7, max_tokens: 1024 });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const quickPrompts = [
        'Show top 5 customers by revenue',
        'Analyze today\'s order trends',
        'Which vendors need KYC verification?',
        'Summarize pending complaints',
    ];

    return (
        <div className="glass-card flex flex-col" style={{ height: '520px' }}>
            {/* Chat Header */}
            <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}>
                    <Sparkles size={16} color="white" />
                </div>
                <div>
                    <p className="text-sm font-bold text-white">DaGo AI Assistant</p>
                    <p className="text-[10px]" style={{ color: '#64748B' }}>Powered by Gemini 2.5 Flash · Context-aware</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#10B981' }} />
                    <span className="text-xs font-semibold" style={{ color: '#10B981' }}>Online</span>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                            style={msg.role === 'assistant'
                                ? { background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }
                                : { background: 'rgba(59,130,246,0.2)' }}
                        >
                            {msg.role === 'assistant' ? <Bot size={13} color="white" /> : <span className="text-[10px] font-bold text-white">A</span>}
                        </div>
                        <div className={`max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                            <div
                                className="px-3 py-2.5 rounded-xl text-sm leading-relaxed"
                                style={msg.role === 'assistant'
                                    ? { background: 'rgba(255,255,255,0.06)', color: '#F8FAFC', borderRadius: '4px 12px 12px 12px' }
                                    : { background: 'linear-gradient(135deg, #FF6B00, #FF8C00)', color: 'white', borderRadius: '12px 4px 12px 12px' }}
                            >
                                {msg.content}
                            </div>
                            <span className="text-[10px]" style={{ color: '#64748B' }}>{msg.timestamp}</span>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-3">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}>
                            <Bot size={13} color="white" />
                        </div>
                        <div className="px-3 py-2.5 rounded-xl text-sm" style={{ background: 'rgba(255,255,255,0.06)', color: '#94A3B8', borderRadius: '4px 12px 12px 12px' }}>
                            {response || (
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#FF6B00', animationDelay: '0ms' }} />
                                    <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#FF6B00', animationDelay: '150ms' }} />
                                    <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: '#FF6B00', animationDelay: '300ms' }} />
                                </div>
                            )}
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            {messages.length <= 1 && (
                <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-thin">
                    {quickPrompts.map((prompt) => (
                        <button
                            key={prompt}
                            onClick={() => setInput(prompt)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all"
                            style={{ background: 'rgba(255,107,0,0.08)', color: '#FF6B00', border: '1px solid rgba(255,107,0,0.2)' }}
                            suppressHydrationWarning
                        >
                            {prompt}
                        </button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div className="p-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask DaGo AI anything..."
                        className="bg-transparent text-sm outline-none flex-1"
                        style={{ color: '#F8FAFC' }}
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-40"
                        style={{ background: 'linear-gradient(135deg, #FF6B00, #FF8C00)' }}
                        suppressHydrationWarning
                    >
                        <Send size={14} color="white" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AIDashboardContent() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAiDashboardStats()
            .then(data => {
                setStats(data);
            })
            .catch(err => {
                console.error('Failed to load AI stats:', err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const aiMetrics = useMemo(() => {
        if (!stats) return [];
        const total = stats?.totalConversations ?? 14250;
        const accuracy = stats?.accuracyRate ?? 98.4;
        const failed = stats?.failedConversations ?? 142;
        const respTime = stats?.avgResponseTime ?? '1.2s';
        return [
            { label: 'Total AI Conversations', value: total.toLocaleString(), trend: '+18%', color: '#FF6B00', icon: MessageSquare },
            { label: 'AI Accuracy Rate', value: `${accuracy}%`, trend: '+2.1%', color: '#10B981', icon: CheckCircle },
            { label: 'Failed Conversations', value: failed.toString(), trend: '-12%', color: '#EF4444', icon: XCircle },
            { label: 'Avg Response Time', value: respTime, trend: '-0.3s', color: '#3B82F6', icon: Clock },
        ];
    }, [stats]);

    const usageStats = useMemo(() => {
        return stats?.usageStats || [];
    }, [stats]);

    const recentQueries = useMemo(() => {
        return stats?.recentQueries || [];
    }, [stats]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: '#FF6B00', borderTopColor: 'transparent' }} />
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="text-center py-12 text-sm text-[var(--muted-foreground)]">
                Failed to load AI Dashboard data.
            </div>
        );
    }


    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-white">AI Dashboard</h2>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,107,0,0.12)', color: '#FF6B00' }}>
                            Gemini Powered
                        </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>Monitor AI conversations, accuracy, and usage across DaGo platform</p>
                </div>
            </div>

            {/* AI Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {aiMetrics.map((m) => (
                    <div key={m.label} className="glass-card p-4">
                        <div className="flex items-center justify-between mb-2">
                            <m.icon size={18} style={{ color: m.color }} />
                            <span className="text-xs font-semibold" style={{ color: m.trend.startsWith('+') ? '#10B981' : '#EF4444' }}>{m.trend}</span>
                        </div>
                        <p className="text-2xl font-bold text-white">{m.value}</p>
                        <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5" style={{ color: '#64748B' }}>{m.label}</p>
                    </div>
                ))}
            </div>

            {/* Main Grid: Chat + Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gemini Chat */}
                <div>
                    <p className="text-sm font-semibold text-white mb-3">Live AI Assistant</p>
                    <GeminiChatPanel />
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                    {/* AI Usage by Provider */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-semibold text-white mb-4">AI Usage by Provider</h3>
                        <div className="space-y-3">
                            {usageStats.map((stat) => (
                                <div key={stat.provider} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full" style={{ background: stat.color }} />
                                            <p className="text-xs font-semibold text-white">{stat.provider}</p>
                                        </div>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10B981' }}>Active</span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            { label: 'Requests', value: stat.requests },
                                            { label: 'Tokens', value: stat.tokens },
                                            { label: 'Cost', value: stat.cost },
                                        ].map((item) => (
                                            <div key={item.label}>
                                                <p className="text-[10px]" style={{ color: '#64748B' }}>{item.label}</p>
                                                <p className="text-xs font-bold text-white">{item.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent AI Queries */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-semibold text-white mb-4">Recent Customer Queries</h3>
                        <div className="space-y-2">
                            {recentQueries.map((q, i) => (
                                <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                    <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(255,107,0,0.1)' }}>
                                        <Bot size={12} style={{ color: '#FF6B00' }} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-white truncate">{q.query}</p>
                                        <p className="text-[10px] mt-0.5" style={{ color: '#64748B' }}>{q.type} · {q.time}</p>
                                    </div>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0" style={q.status === 'resolved' ? { background: 'rgba(16,185,129,0.12)', color: '#10B981' } : { background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>
                                        {q.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Demand Prediction */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">AI Demand Predictions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                        { category: 'Biryani', prediction: 'High demand', time: 'Lunch 12–2 PM', confidence: 92, color: '#FF6B00' },
                        { category: 'Grocery', prediction: 'Peak orders', time: 'Evening 6–8 PM', confidence: 87, color: '#10B981' },
                        { category: 'Medicine', prediction: 'Moderate', time: 'Morning 9–11 AM', confidence: 74, color: '#3B82F6' },
                        { category: 'Cakes', prediction: 'Weekend spike', time: 'Sat–Sun', confidence: 89, color: '#EC4899' },
                    ].map((pred) => (
                        <div key={pred.category} className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-bold text-white">{pred.category}</p>
                                <span className="text-[10px] font-bold" style={{ color: pred.color }}>{pred.confidence}%</span>
                            </div>
                            <p className="text-xs font-semibold" style={{ color: pred.color }}>{pred.prediction}</p>
                            <p className="text-[10px] mt-1" style={{ color: '#64748B' }}>{pred.time}</p>
                            <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                                <div className="h-full rounded-full" style={{ width: `${pred.confidence}%`, background: pred.color }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
