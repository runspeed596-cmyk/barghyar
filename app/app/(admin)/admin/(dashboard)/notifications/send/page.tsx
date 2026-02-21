'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Users, MessageSquare, Send, ArrowLeft, Search, CheckCircle } from 'lucide-react';
import { Card } from '@/components/common/UIComponents';
import { post, get } from '@/lib/api';
import Avatar from '@/components/common/Avatar';


interface User {
    id: number;
    fullName: string;
    username: string;
    phoneNumber?: string;
    phone?: string;
    profileImage?: string;
}

export default function SendNotificationPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'USER' | 'BROADCAST' | 'SMS'>('USER');

    // User Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchedUser, setSearchedUser] = useState<User | null>(null);
    const [searchLoading, setSearchLoading] = useState(false);

    // Form State
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        message: ''
    });

    const handleSearchUser = async () => {
        if (!searchQuery) return;
        setSearchLoading(true);
        setSearchedUser(null);
        try {
            // Using existing admin users endpoint for search
            const res = await get<{ data: { content: User[] }[] }>(`/admin/users?search=${searchQuery}&pageIndex=0&pageSize=1`);
            if (res.data && res.data[0]?.content?.length > 0) {
                setSearchedUser(res.data[0].content[0]);
            } else {
                alert('کاربری با این مشخصات یافت نشد');
            }
        } catch {
            alert('خطا در جستجوی کاربر');
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (activeTab === 'USER') {
                if (!searchedUser) {
                    alert('لطفا ابتدا یک کاربر را انتخاب کنید');
                    return;
                }
                await post('/admin/notifications', {
                    userId: searchedUser.id,
                    title: formData.title,
                    message: formData.message
                });
            } else if (activeTab === 'BROADCAST') {
                await post('/admin/notifications/broadcast', {
                    title: formData.title,
                    message: formData.message
                });
            }
            alert('اعلان با موفقیت ارسال شد');
            router.push('/admin/notifications');
        } catch (error) {
            console.error(error);
            alert('خطا در ارسال اعلان');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">ارسال اعلان جدید</h1>
                    <p className="text-gray-500 mt-1">ارسال پیام به کاربران، همه اعضا یا پیامک</p>
                </div>
                <button
                    onClick={() => router.back()}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    بازگشت
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                    onClick={() => setActiveTab('USER')}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${activeTab === 'USER'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                        }`}
                >
                    <div className={`p-3 rounded-full ${activeTab === 'USER' ? 'bg-emerald-200' : 'bg-gray-100'}`}>
                        <User className="w-6 h-6" />
                    </div>
                    <span className="font-bold">کاربر خاص</span>
                </button>

                <button
                    onClick={() => setActiveTab('BROADCAST')}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${activeTab === 'BROADCAST'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                        }`}
                >
                    <div className={`p-3 rounded-full ${activeTab === 'BROADCAST' ? 'bg-blue-200' : 'bg-gray-100'}`}>
                        <Users className="w-6 h-6" />
                    </div>
                    <span className="font-bold">همه کاربران (Broadcast)</span>
                </button>

                <button
                    onClick={() => setActiveTab('SMS')}
                    className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 ${activeTab === 'SMS'
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                        }`}
                >
                    <div className={`p-3 rounded-full ${activeTab === 'SMS' ? 'bg-orange-200' : 'bg-gray-100'}`}>
                        <MessageSquare className="w-6 h-6" />
                    </div>
                    <span className="font-bold">پیامک (SMS)</span>
                </button>
            </div>

            <Card className="p-8">
                {activeTab === 'SMS' ? (
                    <div className="text-center py-12 text-gray-500">
                        <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-lg font-bold text-gray-700">به زودی...</h3>
                        <p>این قابلیت هنوز پیاده‌سازی نشده است.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSend} className="space-y-6">
                        {/* User Search for USER tab */}
                        {activeTab === 'USER' && (
                            <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <label className="block text-sm font-medium text-gray-700">انتخاب گیرنده</label>

                                {!searchedUser ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            className="flex-1 p-3 border border-gray-300 rounded-lg text-sm"
                                            placeholder="جستجو بر اساس نام کاربری، نام یا شماره تماس..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleSearchUser}
                                            disabled={!searchQuery || searchLoading}
                                            className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50"
                                        >
                                            {searchLoading ? '...' : <Search className="w-5 h-5" />}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-emerald-200 shadow-sm">
                                        <Avatar src={searchedUser.profileImage} alt={searchedUser.fullName} className="w-12 h-12" />
                                        <div className="flex-1">
                                            <div className="font-bold text-gray-900">{searchedUser.fullName}</div>
                                            <div className="text-sm text-gray-500">{searchedUser.username} | {searchedUser.phone}</div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => { setSearchedUser(null); setSearchQuery(''); }}
                                            className="text-red-500 text-sm hover:underline px-3"
                                        >
                                            تغییر کاربر
                                        </button>
                                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">عنوان اعلان</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full p-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-emerald-500 transition-colors"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    placeholder={activeTab === 'BROADCAST' ? "مثلا: جشنواره تخفیف پاییزی" : "مثلا: وضعیت سفارش شما"}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">متن پیام</label>
                                <textarea
                                    required
                                    className="w-full p-3 border border-gray-300 rounded-xl text-sm h-40 outline-none focus:border-emerald-500 transition-colors resize-none"
                                    value={formData.message}
                                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                                    placeholder="متن کامل پیام خود را اینجا بنویسید..."
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button
                                type="submit"
                                disabled={loading || (activeTab === 'USER' && !searchedUser)}
                                className="px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition flex items-center gap-2 shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:shadow-none"
                            >
                                <Send className="w-5 h-5" />
                                {loading ? 'در حال ارسال...' : 'ارسال نهایی پیام'}
                            </button>
                        </div>
                    </form>
                )}
            </Card>
        </div>
    );
}
