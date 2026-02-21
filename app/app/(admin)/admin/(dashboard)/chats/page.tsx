'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { get, del } from '@/lib/api';
import { Trash, MessageSquare, Folder, Lock, Flag } from 'lucide-react';
import Avatar from '@/components/common/Avatar';
import { Card, LoadingSpinner, Badge, Button } from '@/components/common/UIComponents';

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
    status?: string; // ACTIVE, BLOCKED
}

interface Message {
    id: number;
    sender: { id: number; fullName: string; profileImage?: string } | null;
    senderId?: number;
    content: string;
    createdAt: string;
    isRead: boolean;
    messageType: string;
    proposalId?: number;
    projectId?: number;
    projectTitle?: string;
    proposedPrice?: number;
    proposedTimeline?: string;
    coverLetter?: string;
}

interface ServiceResponse<T> {
    data: T[];
    status: string;
}

interface Page<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number;
}

export default function AdminChatsPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial Load
    useEffect(() => {
        loadConversations();
    }, []);

    // Load Messages when conversation selected
    useEffect(() => {
        if (selectedConversation) {
            loadMessages(selectedConversation.id);
        } else {
            setMessages([]);
        }
    }, [selectedConversation]);

    const loadConversations = async () => {
        try {
            const res = await get<ServiceResponse<Page<Conversation>>>('/admin/chats/conversations');
            // Check structure: ServiceResponse -> data[0] -> Page -> content
            if (res.data && res.data.length > 0) {
                setConversations(res.data[0].content || []);
            }
        } catch (e) {
            console.error('Failed to load conversations', e);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (convId: number) => {
        setMessagesLoading(true);
        try {
            const res = await get<ServiceResponse<Page<Message>>>(`/admin/chats/conversations/${convId}/messages?pageSize=100`);
            if (res.data && res.data.length > 0) {
                setMessages(res.data[0].content.reverse() || []);
                setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'auto' }), 100);
            }
        } catch (e) {
            console.error('Failed to load messages', e);
        } finally {
            setMessagesLoading(false);
        }
    };

    const handleDeleteMessage = async (id: number) => {
        if (!confirm('آیا از حذف این پیام اطمینان دارید؟')) return;
        try {
            await del(`/admin/chats/${id}`);
            if (selectedConversation) loadMessages(selectedConversation.id);
        } catch {
            alert('خطا در حذف پیام');
        }
    };

    const handleFreezeConversation = async () => {
        if (!selectedConversation) return;
        if (!confirm('آیا از مسدود کردن این گفتگو اطمینان دارید؟')) return;
        try {
            await postAction(`/admin/chats/conversations/${selectedConversation.id}/freeze`, {});
            alert('گفتگو مسدود شد');
            loadConversations(); // refresh status
        } catch {
            alert('خطا در عملیات');
        }
    };

    const handleWarnUser = async (userId: number, name: string) => {
        const reason = prompt(`دلیل اخطار به ${name} را وارد کنید:`);
        if (!reason) return;
        try {
            await postAction(`/admin/chats/users/${userId}/warn`, { reason });
            alert('اخطار ارسال شد');
        } catch {
            alert('خطا در ارسال اخطار');
        }
    };

    const handleFlagMessage = async (messageId: number) => {
        try {
            // Use import api just in case put isn't exported or works diff
            const { put } = await import('@/lib/api');
            await put(`/admin/chats/${messageId}/flag`);
            if (selectedConversation) loadMessages(selectedConversation.id);
        } catch {
            alert('خطا در عملیات');
        }
    };

    // Helper for post that isn't exported in plain form maybe
    const postAction = async (url: string, body: unknown) => {
        const { post } = await import('@/lib/api');
        return post(url, body);
    };

    const getAvatarUrl = (path?: string) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8080';
        return `${baseUrl}/${path}`.replace(/(?<!:)\/\/+/g, '/'); // Remove double slashes except http://
    };

    if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

    return (
        <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
            <div className="flex items-center justify-between shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مدیریت پیام‌ها</h1>
                    <p className="text-gray-500 mt-1">امکان مشاهده و مدیریت تمام گفتگوهای سیستم</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Sidebar: Conversations List */}
                <Card className="p-0 overflow-hidden flex flex-col h-full border-2 border-gray-100">
                    <div className="p-4 border-b border-gray-100 bg-gray-50">
                        <h2 className="font-bold text-gray-700 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5" />
                            لیست گفتگوها ({conversations.length})
                        </h2>
                    </div>

                    <div className="overflow-y-auto flex-1">
                        {conversations.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">گفتگویی یافت نشد</div>
                        ) : (
                            conversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedConversation(conv)}
                                    className={`w-full p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors text-right group relative
                                        ${selectedConversation?.id === conv.id ? 'bg-blue-50 border-r-4 border-r-blue-600' : 'border-r-4 border-r-transparent'}
                                    `}
                                >
                                    <div className="flex justify-between mb-2">
                                        <div className="flex -space-x-2 space-x-reverse overflow-hidden">
                                            <Avatar src={getAvatarUrl(conv.participant1.profileImage)} alt={conv.participant1.fullName} size={8} className="border-2 border-white" />
                                            <Avatar src={getAvatarUrl(conv.participant2.profileImage)} alt={conv.participant2.fullName} size={8} className="border-2 border-white" />
                                        </div>
                                        <span className="text-xs text-gray-400 font-mono">{new Date(conv.lastMessageAt || '').toLocaleDateString('fa-IR')}</span>
                                    </div>

                                    <div className="text-sm font-bold text-gray-800 mb-1 truncate">
                                        {conv.participant1.fullName} <span className="text-gray-400 text-xs px-1">&</span> {conv.participant2.fullName}
                                    </div>

                                    {conv.projectTitle && (
                                        <div className="text-xs text-blue-600 mb-1 flex items-center gap-1">
                                            <Folder className="w-3 h-3" />
                                            <span className="truncate max-w-[180px]">{conv.projectTitle}</span>
                                        </div>
                                    )}

                                    <div className="text-xs text-gray-500 truncate h-5">
                                        {conv.lastMessageContent || '...'}
                                    </div>

                                    {conv.status === 'BLOCKED' && (
                                        <div className="absolute top-2 left-2">
                                            <Lock className="w-4 h-4 text-red-500" />
                                        </div>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </Card>

                {/* Chat Area */}
                <Card className="lg:col-span-2 p-0 overflow-hidden flex flex-col h-full border-2 border-gray-100">
                    {selectedConversation ? (
                        <>
                            {/* Header */}
                            <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center shrink-0">
                                <div>
                                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                        گفتگو:
                                        <Link href={`/profiles/${selectedConversation.participant1.id}`} className="hover:text-blue-600 hover:underline">
                                            {selectedConversation.participant1.fullName}
                                        </Link>
                                        و
                                        <Link href={`/profiles/${selectedConversation.participant2.id}`} className="hover:text-blue-600 hover:underline">
                                            {selectedConversation.participant2.fullName}
                                        </Link>
                                        {selectedConversation.status === 'BLOCKED' && <Badge variant="danger">مسدود شده</Badge>}
                                    </h3>
                                    {selectedConversation.projectTitle && (
                                        <Link href={`/projects/${selectedConversation.projectId}`} target="_blank" className="text-sm text-blue-500 hover:underline flex items-center gap-1 mt-1">
                                            پروژه: {selectedConversation.projectTitle}
                                        </Link>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <Button size="sm" variant="secondary" onClick={() => handleWarnUser(selectedConversation.participant1.id, selectedConversation.participant1.fullName)}>
                                        <span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> اخطار به {selectedConversation.participant1.fullName.split(' ')[0]}</span>
                                    </Button>
                                    <Button size="sm" variant="secondary" onClick={() => handleWarnUser(selectedConversation.participant2.id, selectedConversation.participant2.fullName)}>
                                        <span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> اخطار به {selectedConversation.participant2.fullName.split(' ')[0]}</span>
                                    </Button>
                                    <Button size="sm" variant="danger" onClick={handleFreezeConversation}>
                                        🚫 مسدودسازی گفتگو
                                    </Button>
                                </div>
                            </div>

                            {/* Messages List */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50 relative">
                                {messagesLoading && (
                                    <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
                                        <LoadingSpinner />
                                    </div>
                                )}

                                {messages.map(msg => {
                                    const isP1 = msg.senderId === selectedConversation.participant1.id;
                                    const sender = isP1 ? selectedConversation.participant1 : selectedConversation.participant2;

                                    return (
                                        <div key={msg.id} className={`flex gap-3 ${isP1 ? 'flex-row' : 'flex-row-reverse'}`}>
                                            <div className="shrink-0 flex flex-col items-center">
                                                <Link href={`/profiles/${sender.id}`}>
                                                    <Avatar src={getAvatarUrl(sender.profileImage)} alt={sender.fullName} size={10} className="hover:ring-2 ring-blue-500 transition-all cursor-pointer" />
                                                </Link>
                                                <Link href={`/profiles/${sender.id}`} className="text-[10px] text-gray-500 mt-1 max-w-[60px] truncate text-center hover:text-blue-600">
                                                    {sender.fullName}
                                                </Link>
                                            </div>

                                            <div className={`group max-w-[70%] rounded-2xl p-4 shadow-sm relative text-right
                                                ${msg.content.startsWith('[FLAGGED]') ? 'bg-red-50 border border-red-200' : 'bg-white'}
                                            `}>
                                                {/* Admin Controls */}
                                                <div className="absolute top-2 -left-12 hidden group-hover:flex flex-col gap-1">
                                                    <button onClick={() => handleDeleteMessage(msg.id)} className="p-1.5 bg-white text-red-500 rounded-full shadow hover:bg-red-50" title="حذف پیام">
                                                        <Trash className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleFlagMessage(msg.id)} className="p-1.5 bg-white text-yellow-500 rounded-full shadow hover:bg-yellow-50" title="پرچم‌گذاری">
                                                        <Flag className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {msg.messageType === 'PROPOSAL_CARD' ? (
                                                    <div className="border-r-4 border-green-500 pr-3">
                                                        <p className="font-bold text-green-700 text-sm mb-1">کارت پیشنهاد</p>
                                                        {msg.proposedPrice && <p className="text-xs">💰 {msg.proposedPrice.toLocaleString('fa-IR')}</p>}
                                                        {msg.proposedTimeline && <p className="text-xs">⏱ {msg.proposedTimeline}</p>}
                                                        <p className="text-sm mt-2">{msg.coverLetter}</p>
                                                    </div>
                                                ) : (
                                                    <p className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">
                                                        {msg.content}
                                                    </p>
                                                )}

                                                <p className="text-[10px] text-gray-400 mt-2 text-left font-mono">
                                                    {new Date(msg.createdAt).toLocaleString('fa-IR')}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}

                                <div ref={messagesEndRef} />
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-slate-50/50">
                            <MessageSquare className="w-16 h-16 mb-4 opacity-50" />
                            <p>یک گفتگو را از لیست انتخاب کنید</p>
                            <p className="text-sm mt-2 opacity-75">جزئیات پیام‌ها و ابزارهای مدیریتی اینجا نمایش داده می‌شوند</p>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
