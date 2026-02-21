'use client';

import { useEffect, useState } from 'react';
import { get } from '@/lib/api';
import { Search, Filter, MoreHorizontal, User, Shield, Briefcase, ChevronLeft, ChevronRight } from 'lucide-react';
import Avatar from '@/components/common/Avatar';

interface UserData {
    id: number;
    username: string;
    fullName: string;
    phone: string;
    userType: string;
    isAdmin: boolean;
    createdAt: string;
    profileImage?: string;
    status?: string;
}

interface PageResponse {
    content: UserData[];
    totalPages: number;
    totalElements: number;
    number: number;
    size: number;
}

interface ServiceResponse {
    data: PageResponse[];
    status: string;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(true);

    // Action States
    const [actionLoading, setActionLoading] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<number | null>(null);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [modalMode, setModalMode] = useState<'NONE' | 'PASSWORD' | 'ROLE' | 'CONFIRM'>('NONE');
    const [confirmAction, setConfirmAction] = useState<{ type: string, label: string, onConfirm: () => Promise<void> } | null>(null);

    // Form States
    const [newPassword, setNewPassword] = useState('');
    const [targetRole, setTargetRole] = useState('');

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRole, setSelectedRole] = useState<string>('');

    // Add User State
    const [showAddModal, setShowAddModal] = useState(false);
    const [newUser, setNewUser] = useState<{ username: string; password: string; fullName: string; phone: string; userType: string; profileImage?: string }>({
        username: '', password: '', fullName: '', phone: '', userType: 'CLIENT'
    });

    const fetchUsers = async (pageIndex: number) => {
        setLoading(true);
        try {
            let url = `/admin/users?pageIndex=${pageIndex}&pageSize=10`;
            if (searchQuery) url += `&search=${searchQuery}`;
            if (selectedRole) url += `&userType=${selectedRole}`;

            const response = await get<ServiceResponse>(url);
            if (response.data && response.data.length > 0) {
                const pageData = response.data[0];
                setUsers(pageData.content);
                setTotalPages(pageData.totalPages);
                setTotalElements(pageData.totalElements);
                setPage(pageData.number);
            } else {
                setUsers([]); // Reset if empty
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchUsers(0);
        }, 500); // Debounce search
        return () => clearTimeout(timer);
    }, [searchQuery, selectedRole]);

    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        try {
            // const { post } = await import('@/lib/api');

            // Using direct fetch for FormData to ensure proper boundary handling if needed
            // But lets try to stick to a simple strategy - the api wrapper in use elsewhere
            // Assuming standard fetch for now as in the original code
            const token = localStorage.getItem('token');
            const apiBase = typeof window !== 'undefined' ? `http://${window.location.hostname}:8080/api` : 'http://localhost:8080/api';
            const res = await fetch(`${apiBase}/files/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            const data = await res.json();

            if (res.ok && data.data && data.data.length > 0) {
                setNewUser({ ...newUser, profileImage: data.data[0].url });
            } else {
                alert('آپلود تصویر با خطا مواجه شد');
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('خطا در آپلود تصویر');
        } finally {
            setUploading(false);
        }
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            await import('@/lib/api').then(m => m.post('/admin/users', newUser));
            alert('کاربر با موفقیت ایجاد شد');
            setShowAddModal(false);
            setNewUser({ username: '', password: '', fullName: '', phone: '', userType: 'CLIENT', profileImage: undefined });
            fetchUsers(0);
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'خطا در ایجاد کاربر. ممکن است نام کاربری تکراری باشد.';
            alert(msg);
        } finally {
            setActionLoading(false);
        }
    };

    const getTypeBadge = (user: UserData) => {
        if (user.isAdmin) return <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><Shield className="w-3 h-3" /> مدیر</span>;
        if (user.userType === 'CONTRACTOR') return <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><Briefcase className="w-3 h-3" /> پیمانکار</span>;
        return <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><User className="w-3 h-3" /> کارفرما</span>;
    };

    // Action Handlers
    const openConfirmModal = (user: UserData, type: string, label: string, onConfirm: () => Promise<void>) => {
        setSelectedUser(user);
        setConfirmAction({ type, label, onConfirm });
        setModalMode('CONFIRM');
        setOpenMenuId(null);
    };

    const handleStatusChange = async (userId: number, status: string) => {
        setActionLoading(true);
        try {
            const { adminService } = await import('@/lib/admin-service');
            await adminService.changeStatus(userId, status);
            fetchUsers(page);
            setModalMode('NONE');
        } catch {
            alert('عملیات با خطا مواجه شد');
        } finally {
            setActionLoading(false);
        }
    };

    const handleRoleChange = async () => {
        if (!selectedUser || !targetRole) return;
        setActionLoading(true);
        try {
            const { adminService } = await import('@/lib/admin-service');
            await adminService.changeRole(selectedUser.id, targetRole);
            fetchUsers(page);
            setModalMode('NONE');
            setTargetRole('');
        } catch {
            alert('تغییر نقش با خطا مواجه شد');
        } finally {
            setActionLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!selectedUser || !newPassword) return;
        setActionLoading(true);
        try {
            const { adminService } = await import('@/lib/admin-service');
            await adminService.resetPassword(selectedUser.id, newPassword);
            alert('رمز عبور با موفقیت تغییر کرد');
            setModalMode('NONE');
            setNewPassword('');
        } catch {
            alert('تغییر رمز عبور با خطا مواجه شد');
        } finally {
            setActionLoading(false);
        }
    };

    const handleSoftDelete = async (userId: number) => {
        setActionLoading(true);
        try {
            const { adminService } = await import('@/lib/admin-service');
            await adminService.softDelete(userId);
            fetchUsers(page);
            setModalMode('NONE');
        } catch {
            alert('حذف کاربر با خطا مواجه شد');
        } finally {
            setActionLoading(false);
        }
    };

    const getAvatarUrl = (path?: string) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8080';
        return `${baseUrl}/${path}`.replace(/(?<!:)\/\/+/g, '/');
    };

    return (
        <div className="space-y-6 relative" onClick={() => setOpenMenuId(null)}>
            {/* Add User Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
                    <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6">
                            <h3 className="font-bold text-lg mb-4 text-gray-800">افزودن کاربر جدید</h3>
                            <form onSubmit={handleAddUser} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">نام کاربری</label>
                                        <input required type="text" className="w-full p-2 border border-gray-300 rounded-lg text-sm" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">رمز عبور</label>
                                        <input required type="text" className="w-full p-2 border border-gray-300 rounded-lg text-sm" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">نام کامل</label>
                                        <input required type="text" className="w-full p-2 border border-gray-300 rounded-lg text-sm" value={newUser.fullName} onChange={e => setNewUser({ ...newUser, fullName: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">شماره تماس</label>
                                        <input required type="text" className="w-full p-2 border border-gray-300 rounded-lg text-sm" value={newUser.phone} onChange={e => setNewUser({ ...newUser, phone: e.target.value })} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نقش کاربر</label>
                                    <select className="w-full p-2 border border-gray-300 rounded-lg text-sm" value={newUser.userType} onChange={e => setNewUser({ ...newUser, userType: e.target.value })}>
                                        <option value="CLIENT">کارفرما</option>
                                        <option value="CONTRACTOR">پیمانکار</option>
                                        <option value="ADMIN">مدیر</option>
                                    </select>
                                </div>
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">تصویر پروفایل</label>
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-16 h-16 rounded-full overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center">
                                            {newUser.profileImage ? (
                                                /* eslint-disable-next-line @next/next/no-img-element */
                                                < img src={newUser.profileImage} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="w-8 h-8 text-gray-400" />
                                            )}
                                            {uploading && (
                                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileUpload}
                                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                            />
                                            <p className="text-xs text-gray-400 mt-1">فرمت‌های مجاز: JPG, PNG</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-3 justify-end mt-6">
                                    <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">انصراف</button>
                                    <button type="submit" disabled={actionLoading} className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
                                        {actionLoading ? 'Connecting...' : 'ایجاد کاربر'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div >
            )
            }

            {/* Action Modals */}
            {
                modalMode === 'PASSWORD' && selectedUser && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
                            <h3 className="font-bold text-lg mb-4">تغییر رمز عبور: {selectedUser.fullName}</h3>
                            <input
                                type="text"
                                className="w-full p-3 border border-gray-300 rounded-xl mb-4"
                                placeholder="رمز عبور جدید..."
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <div className="flex gap-3 justify-end">
                                <button onClick={() => setModalMode('NONE')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">انصراف</button>
                                <button onClick={handleResetPassword} disabled={!newPassword || actionLoading} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                                    {actionLoading ? '...' : 'تغییر رمز'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {
                modalMode === 'ROLE' && selectedUser && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
                            <h3 className="font-bold text-lg mb-4">تغییر نقش: {selectedUser.fullName}</h3>
                            <select
                                className="w-full p-3 border border-gray-300 rounded-xl mb-4"
                                value={targetRole}
                                onChange={(e) => setTargetRole(e.target.value)}
                            >
                                <option value="">انتخاب نقش جدید...</option>
                                <option value="CLIENT">کارفرما</option>
                                <option value="CONTRACTOR">پیمانکار</option>
                                <option value="ADMIN">مدیر</option>
                            </select>
                            <div className="flex gap-3 justify-end">
                                <button onClick={() => setModalMode('NONE')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">انصراف</button>
                                <button onClick={handleRoleChange} disabled={!targetRole || actionLoading} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                                    {actionLoading ? '...' : 'تغییر نقش'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {
                modalMode === 'CONFIRM' && confirmAction && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
                            <h3 className="font-bold text-lg mb-2 text-red-600">هشدار سیستم</h3>
                            <p className="text-gray-600 mb-6">آیا از انجام عملیات &quot;{confirmAction.label}&quot; مطمئن هستید؟</p>
                            <div className="flex gap-3 justify-end">
                                <button onClick={() => setModalMode('NONE')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">انصراف</button>
                                <button
                                    onClick={async () => {
                                        if (confirmAction) await confirmAction.onConfirm();
                                    }}
                                    disabled={actionLoading}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                                >
                                    {actionLoading ? 'در حال انجام...' : 'تایید و ادامه'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مدیریت کاربران</h1>
                    <p className="text-gray-500 mt-1">لیست تمام کاربران سیستم ({totalElements} کاربر)</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2">
                        <Filter className="w-4 h-4 text-gray-500" />
                        <select
                            className="p-2 bg-transparent text-sm outline-none border-none text-gray-600"
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                        >
                            <option value="">همه نقش‌ها</option>
                            <option value="CLIENT">کارفرما</option>
                            <option value="CONTRACTOR">پیمانکار</option>
                            <option value="ADMIN">مدیر</option>
                        </select>
                    </div>
                    <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 flex items-center gap-2">
                        <User className="w-4 h-4" /> افزودن کاربر
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="جستجو بر اساس نام، شماره تلفن یا نام کاربری..."
                    className="flex-1 bg-transparent border-none outline-none text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-visible pb-24">
                <div className="overflow-visible min-h-[400px]">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">کاربر</th>
                                <th className="px-6 py-4">نوع حساب</th>
                                <th className="px-6 py-4">شماره تماس</th>
                                <th className="px-6 py-4">تاریخ عضویت</th>
                                <th className="px-6 py-4">وضعیت</th>
                                <th className="px-6 py-4 text-left">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600 mr-2"></div>
                                        در حال بارگذاری...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        هیچ کاربری یافت نشد.
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition-colors relative">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar
                                                    src={getAvatarUrl(user.profileImage)}
                                                    alt={user.fullName}
                                                    size={10}
                                                    className="w-10 h-10"
                                                />
                                                <div>
                                                    <div className="font-bold text-gray-900">{user.fullName || 'بدون نام'}</div>
                                                    <div className="text-xs text-gray-500">{user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {getTypeBadge(user)}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                                            {user.phone}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('fa-IR') : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs px-2 py-1 rounded-full border ${user.status === 'BANNED' ? 'bg-red-50 text-red-600 border-red-100' :
                                                user.status === 'SUSPENDED' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                    user.status === 'DELETED' ? 'bg-gray-50 text-gray-600 border-gray-100' :
                                                        'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                }`}>
                                                {user.status === 'BANNED' ? 'مسدود شده' :
                                                    user.status === 'SUSPENDED' ? 'تعلیق شده' :
                                                        user.status === 'DELETED' ? 'حذف شده' : 'فعال'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 relative">
                                            <div className="flex justify-end">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setOpenMenuId(openMenuId === user.id ? null : user.id);
                                                    }}
                                                    className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700 transition"
                                                >
                                                    <MoreHorizontal className="w-5 h-5" />
                                                </button>

                                                {/* Dropdown Menu */}
                                                {openMenuId === user.id && (
                                                    <div
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-1 text-right animate-in fade-in zoom-in-95 duration-100 origin-top-left"
                                                    >
                                                        <button
                                                            onClick={() => {
                                                                // Redirect to chat with this user
                                                                window.location.href = `/messages?userId=${user.id}`;
                                                            }}
                                                            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-emerald-600 flex items-center gap-2"
                                                        >
                                                            <span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg> ارسال پیام</span>
                                                        </button>
                                                        <button
                                                            onClick={() => { setSelectedUser(user); setModalMode('PASSWORD'); setOpenMenuId(null); }}
                                                            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-emerald-600 flex items-center gap-2"
                                                        >
                                                            🔑 تغییر رمز عبور
                                                        </button>
                                                        <button
                                                            onClick={() => { setSelectedUser(user); setModalMode('ROLE'); setOpenMenuId(null); }}
                                                            className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-emerald-600 flex items-center gap-2"
                                                        >
                                                            🛡️ تعیین نقش
                                                        </button>
                                                        <div className="h-px bg-gray-100 my-1"></div>
                                                        <button
                                                            onClick={() => openConfirmModal(user, 'suspend', 'مسدودسازی موقت کاربر', async () => handleStatusChange(user.id, 'SUSPENDED'))}
                                                            className="w-full px-4 py-2 text-sm text-amber-600 hover:bg-amber-50 flex items-center gap-2"
                                                        >
                                                            <span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> مسدودسازی</span>
                                                        </button>
                                                        <button
                                                            onClick={() => openConfirmModal(user, 'ban', 'مسدودسازی دائم (بن) کاربر', async () => handleStatusChange(user.id, 'BANNED'))}
                                                            className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                                        >
                                                            🚫 بن کردن
                                                        </button>
                                                        <button
                                                            onClick={() => openConfirmModal(user, 'delete', 'حذف حساب کاربری', async () => handleSoftDelete(user.id))}
                                                            className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                                        >
                                                            🗑️ حذف حساب
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-sm text-gray-500">
                        نمایش {users.length} از {totalElements} مورد
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchUsers(page - 1)}
                            disabled={page === 0}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-medium text-gray-700 px-2">
                            صفحه {(page + 1).toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
                        </span>
                        <button
                            onClick={() => fetchUsers(page + 1)}
                            disabled={page === totalPages - 1}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div >
    );
}
