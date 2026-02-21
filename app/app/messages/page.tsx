'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { get, post } from '@/lib/api';
import { Card, LoadingSpinner, Button } from '@/components/common/UIComponents';

interface Participant {
    id: number;
    fullName: string;
    username?: string;
    profileImage?: string;
}

interface Conversation {
    id: number;
    participant1: Participant;
    participant2: Participant;
    lastMessageContent?: string;
    lastMessageAt?: string;
    projectId?: number;
    projectTitle?: string;
    proposalId?: number;
}

interface Message {
    id: number;
    sender: { id: number; fullName: string; profileImage?: string } | null;
    senderId?: number;
    content: string;
    createdAt: string;
    isRead: boolean;
    messageType: 'TEXT' | 'PROPOSAL_CARD' | 'SYSTEM';
    proposalId?: number;
    projectId?: number;
    projectTitle?: string;
    proposedPrice?: number;
    proposedTimeline?: string;
    coverLetter?: string;
}

export default function MessagesPage() {
    const { isAuthenticated, user } = useAuth();
    const router = useRouter();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const [initialUserCheckDone, setInitialUserCheckDone] = useState(false);

    const searchParams = useSearchParams();
    const conversationIdParam = searchParams.get('conversationId');
    const userIdParam = searchParams.get('userId');

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        const loadConversations = async () => {
            try {
                const res = await get<{ content: Conversation[] }>('/chat/conversations');
                if (res?.content) {
                    setConversations(res.content);

                    // Logic to handle userId param (start new chat or find existing)
                    if (userIdParam && !initialUserCheckDone) {
                        const targetUserId = Number(userIdParam);
                        const existing = res.content.find(c =>
                            (c.participant1.id === targetUserId) || (c.participant2.id === targetUserId)
                        );

                        if (existing) {
                            setSelectedConversation(existing);
                            // Remove param from URL without reload to clean up
                            window.history.replaceState(null, '', '/messages');
                        } else {
                            // Create new conversation
                            try {
                                const newConv = await post<Conversation>('/chat/conversations', { targetUserId });
                                if (newConv) {
                                    setConversations(prev => [newConv, ...prev]);
                                    setSelectedConversation(newConv);
                                    window.history.replaceState(null, '', '/messages');
                                }
                            } catch (e) {
                                console.error("Failed to create conversation", e);
                            }
                        }
                        setInitialUserCheckDone(true);
                    } else if (conversationIdParam && !initialUserCheckDone) {
                        // Auto-select conversation if param exists
                        const targetId = Number(conversationIdParam);
                        const targetConv = res.content.find(c => c.id === targetId);
                        if (targetConv) {
                            setSelectedConversation(targetConv);
                        }
                        setInitialUserCheckDone(true);
                    }
                }
            } catch (e) {
                console.log('Error loading conversations');
            } finally {
                setLoading(false);
            }
        };
        loadConversations();

        const interval = setInterval(loadConversations, 10000);
        return () => clearInterval(interval);
    }, [isAuthenticated, router, conversationIdParam, userIdParam, initialUserCheckDone]);

    useEffect(() => {
        if (!selectedConversation) return;

        const loadMessages = async () => {
            try {
                const res = await get<{ content: Message[] }>(`/chat/conversations/${selectedConversation.id}/messages`);
                if (res?.content) {
                    setMessages(res.content.reverse());
                    // Scroll immediately
                    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' }), 100);
                }
            } catch (e) {
                console.log('Error loading messages');
            }
        };

        loadMessages();
        const interval = setInterval(loadMessages, 5000);
        return () => clearInterval(interval);
    }, [selectedConversation]);

    // Force scroll on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedConversation || sending) return;

        setSending(true);
        try {
            await post('/chat/messages', {
                conversationId: selectedConversation.id,
                content: newMessage
            });

            setNewMessage('');

            const res = await get<{ content: Message[] }>(`/chat/conversations/${selectedConversation.id}/messages`);
            if (res?.content) {
                setMessages(res.content.reverse());
                setTimeout(scrollToBottom, 100);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSending(false);
        }
    };

    const getParticipant = (conv: Conversation): Participant => {
        if (!user) return { id: 0, fullName: 'ناشناس' };
        return conv.participant1.id === Number(user.id) ? conv.participant2 : conv.participant1;
    };

    const formatPrice = (price?: number) => {
        if (!price) return '';
        const millions = Math.floor(price / 10000000);
        if (millions >= 1) return `${millions.toLocaleString('fa-IR')} میلیون تومان`;
        return `${(price / 10000).toLocaleString('fa-IR')} هزار تومان`;
    };

    const getProfileImageUrl = (image?: string) => {
        if (!image) return null;
        if (image.startsWith('http')) return image;
        return `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${image}`;
    };

    const getRelativeTime = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'همین الان';
        if (minutes < 60) return `${minutes} دقیقه پیش`;
        if (hours < 24) return `${hours} ساعت پیش`;
        if (days === 1) return 'دیروز';
        return `${days} روز پیش`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">پیام‌ها</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[650px]">
                {/* Conversations List */}
                <Card className="p-0 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gradient-to-l from-green-50 to-white">
                        <h2 className="font-semibold text-gray-700">مکالمات</h2>
                    </div>
                    <div className="overflow-y-auto h-[calc(100%-57px)]">
                        {conversations.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <div className="mb-4"><svg className="w-12 h-12 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg></div>
                                <p>هیچ مکالمه‌ای وجود ندارد</p>
                                <p className="text-sm mt-2">با شروع همکاری در پروژه‌ها، مکالمات شما اینجا نمایش داده می‌شود</p>
                            </div>
                        ) : (
                            conversations.map((conv) => {
                                const participant = getParticipant(conv);
                                const imageUrl = getProfileImageUrl(participant.profileImage);
                                return (
                                    <button
                                        key={conv.id}
                                        onClick={() => setSelectedConversation(conv)}
                                        className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 border-b border-gray-50 transition-colors text-right
                                        ${selectedConversation?.id === conv.id ? 'bg-green-50 border-r-4 border-r-green-500' : ''}`}
                                    >
                                        <Link href={`/profiles/${participant.id}`} onClick={(e) => e.stopPropagation()}>
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold shrink-0 overflow-hidden hover:ring-2 hover:ring-green-400 transition-all">
                                                {imageUrl ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    participant.fullName?.[0] || '؟'
                                                )}
                                            </div>
                                        </Link>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-gray-900 truncate">{participant.fullName || participant.username}</span>
                                                <span className="text-xs text-gray-400">{getRelativeTime(conv.lastMessageAt)}</span>
                                            </div>
                                            {conv.projectTitle && (
                                                <p className="text-xs text-green-600 font-medium truncate">📁 {conv.projectTitle}</p>
                                            )}
                                            <p className="text-sm text-gray-500 truncate">{conv.lastMessageContent || 'بدون پیام'}</p>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </Card>

                {/* Chat Area */}
                <Card className="lg:col-span-2 p-0 overflow-hidden flex flex-col">
                    {selectedConversation ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-gray-100 bg-gradient-to-l from-green-50 to-white flex items-center gap-3">
                                {(() => {
                                    const participant = getParticipant(selectedConversation);
                                    const imageUrl = getProfileImageUrl(participant.profileImage);
                                    return (
                                        <>
                                            <Link href={`/profiles/${participant.id}`}>
                                                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold overflow-hidden hover:ring-2 hover:ring-green-400 transition-all">
                                                    {imageUrl ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        participant.fullName?.[0] || '؟'
                                                    )}
                                                </div>
                                            </Link>
                                            <div className="flex-1">
                                                <Link href={`/profiles/${participant.id}`} className="font-semibold text-gray-900 hover:text-green-600 transition-colors">
                                                    {participant.fullName || participant.username}
                                                </Link>
                                                {selectedConversation.projectTitle && (
                                                    <Link href={`/projects/${selectedConversation.projectId}`} className="block text-xs text-green-600 hover:underline">
                                                        📁 {selectedConversation.projectTitle}
                                                    </Link>
                                                )}
                                            </div>
                                            {selectedConversation.projectId && (
                                                <div className="flex gap-2">
                                                    {selectedConversation.proposalId && (
                                                        <Button
                                                            size="sm"
                                                            className="bg-green-600 hover:bg-green-700 text-white"
                                                            onClick={async () => {
                                                                if (confirm('آیا از قبول پیشنهاد این کاربر اطمینان دارید؟')) {
                                                                    try {
                                                                        await post(`/projects/${selectedConversation.projectId}/proposals/${selectedConversation.proposalId}/accept`);
                                                                        alert('پیشنهاد با موفقیت پذیرفته شد');
                                                                        window.location.reload();
                                                                    } catch (e) {
                                                                        alert('خطا در پذیرش پیشنهاد');
                                                                    }
                                                                }
                                                            }}
                                                        >
                                                            قبول پیشنهاد
                                                        </Button>
                                                    )}
                                                    <Button size="sm" variant="secondary" onClick={() => router.push(`/projects/${selectedConversation.projectId}`)}>
                                                        مشاهده پروژه
                                                    </Button>
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                                {messages.length === 0 ? (
                                    <div className="text-center py-12 text-gray-400">
                                        <p>شروع مکالمه...</p>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isMe = msg.sender?.id === Number(user?.id) || msg.senderId === Number(user?.id);
                                        const isSystem = msg.messageType === 'SYSTEM';
                                        const isProposalCard = msg.messageType === 'PROPOSAL_CARD';

                                        // System Message
                                        if (isSystem) {
                                            return (
                                                <div key={msg.id} className="flex flex-col items-center gap-2 my-2">
                                                    <div className="bg-gray-200 text-gray-600 px-4 py-2 rounded-full text-sm text-center max-w-[80%]">
                                                        {msg.content}
                                                    </div>
                                                    {msg.projectId && (
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            className="text-xs h-7 bg-white border-green-200 text-green-700 hover:bg-green-50"
                                                            onClick={() => router.push(`/projects/${msg.projectId}`)}
                                                        >
                                                            مشاهده پروژه
                                                        </Button>
                                                    )}
                                                </div>
                                            );
                                        }

                                        // Proposal Card Message
                                        if (isProposalCard) {
                                            return (
                                                <div key={msg.id} className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}>
                                                    <div className="max-w-[85%] space-y-2">
                                                        {/* Proposal Summary Card */}
                                                        <div className={`rounded-2xl overflow-hidden shadow-md ${isMe ? 'bg-green-500' : 'bg-white border border-gray-200'}`}>
                                                            <div className={`p-4 ${isMe ? 'text-white' : 'text-gray-900'}`}>
                                                                <div className="flex items-center gap-2 mb-3">
                                                                    <span><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></span>
                                                                    <span className="font-bold">پیشنهاد جدید</span>
                                                                </div>

                                                                {msg.projectTitle && (
                                                                    <div className="mb-3">
                                                                        <p className={`text-sm ${isMe ? 'text-green-100' : 'text-gray-500'}`}>پروژه:</p>
                                                                        <p className="font-semibold">{msg.projectTitle}</p>
                                                                    </div>
                                                                )}

                                                                <div className="grid grid-cols-2 gap-3">
                                                                    {msg.proposedPrice && (
                                                                        <div>
                                                                            <p className={`text-sm ${isMe ? 'text-green-100' : 'text-gray-500'}`}>💰 قیمت:</p>
                                                                            <p className="font-bold">{formatPrice(msg.proposedPrice)}</p>
                                                                        </div>
                                                                    )}
                                                                    {msg.proposedTimeline && (
                                                                        <div>
                                                                            <p className={`text-sm ${isMe ? 'text-green-100' : 'text-gray-500'}`}>⏱ مدت:</p>
                                                                            <p className="font-bold">{msg.proposedTimeline}</p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Cover Letter Card */}
                                                        {msg.coverLetter && (
                                                            <div className={`rounded-2xl p-4 ${isMe ? 'bg-green-400 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                                                <p className={`text-sm mb-1 ${isMe ? 'text-green-100' : 'text-gray-500'}`}>توضیحات پیشنهاد:</p>
                                                                <p className="whitespace-pre-wrap">{msg.coverLetter}</p>
                                                            </div>
                                                        )}

                                                        {/* Action Buttons */}
                                                        {!isMe && msg.proposalId && (
                                                            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                                                                <Button
                                                                    size="sm"
                                                                    className="bg-green-600 hover:bg-green-700 text-white w-full"
                                                                    onClick={async () => {
                                                                        if (confirm('آیا از قبول این پیشنهاد اطمینان دارید؟')) {
                                                                            try {
                                                                                await post(`/projects/${msg.projectId}/proposals/${msg.proposalId}/accept`);
                                                                                alert('پیشنهاد با موفقیت پذیرفته شد');
                                                                                window.location.reload();
                                                                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                                                            } catch (e: any) {
                                                                                const msg = e.response?.data?.message || e.message || 'خطا در پذیرش پیشنهاد';
                                                                                alert(`خطا: ${msg}`);
                                                                            }
                                                                        }
                                                                    }}
                                                                >
                                                                    قبول پیشنهاد
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="secondary"
                                                                    className="w-full"
                                                                    onClick={() => router.push(`/projects/${msg.projectId}`)}
                                                                >
                                                                    مشاهده جزئیات
                                                                </Button>
                                                            </div>
                                                        )}
                                                        {!isMe && !msg.proposalId && msg.projectId && (
                                                            <div className="flex gap-2 mt-3">
                                                                <Button size="sm" onClick={() => router.push(`/projects/${msg.projectId}`)}>
                                                                    مشاهده پیشنهادات
                                                                </Button>
                                                            </div>
                                                        )}

                                                        <p className={`text-xs ${isMe ? 'text-green-200' : 'text-gray-400'}`}>
                                                            {getRelativeTime(msg.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        }

                                        // Normal Text Message
                                        return (
                                            <div
                                                key={msg.id}
                                                className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}
                                            >
                                                <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${isMe
                                                    ? 'bg-green-500 text-white rounded-br-md'
                                                    : 'bg-white text-gray-800 rounded-bl-md shadow-sm'
                                                    }`}>
                                                    <p className="whitespace-pre-wrap">{msg.content}</p>
                                                    <p className={`text-xs mt-1 ${isMe ? 'text-green-200' : 'text-gray-400'}`}>
                                                        {getRelativeTime(msg.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="پیام خود را بنویسید..."
                                        className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-green-500 focus:outline-none transition-colors"
                                    />
                                    <button
                                        type="submit"
                                        disabled={sending || !newMessage.trim()}
                                        className="bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                                    >
                                        {sending ? '...' : 'ارسال'}
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-400">
                            <div className="text-center">
                                <div className="mb-4"><svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg></div>
                                <p>یک مکالمه را انتخاب کنید</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
