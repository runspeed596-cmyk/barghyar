
'use client';

import { useEffect, useState } from 'react';
import { get, post } from '@/lib/api';
import { Save, AlertCircle, CheckCircle, Globe, Lock, Palette, CreditCard } from 'lucide-react';

interface Setting {
    keyName: string;
    value: string;
}

export default function AdminSettingsPage() {
    const [settings, setSettings] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [activeTab, setActiveTab] = useState<'general' | 'branding' | 'security' | 'financial'>('general');

    // Initial Defaults
    const defaultKeys = [
        // General
        'site_title', 'site_description', 'contact_email', 'contact_phone', 'footer_about', 'footer_copyright',
        // Branding
        'primary_color', 'secondary_color', 'logo_url', 'favicon_url',
        // Financial
        'tax_rate', 'platform_fee',
        // Security / System
        'maintenance_mode', 'registration_enabled', 'require_email_verification', 'max_login_attempts'
    ];

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const response = await get<{ data: Setting[] }>('/admin/settings');
            // Verify structure: if data is array of settings
            const data: Setting[] = Array.isArray(response.data) ? response.data : [];

            // const items = Array.isArray(data) ? data : (response.data as unknown as Setting[]) || [];
            // Simplified:
            const items = data;

            const settingsMap: Record<string, string> = {};
            items.forEach((s) => {
                if (s.keyName) settingsMap[s.keyName] = s.value;
            });

            // Ensure defaults exist
            defaultKeys.forEach(key => {
                if (!settingsMap[key]) settingsMap[key] = '';
            });

            setSettings(settingsMap);
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = (key: string, value: string) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        setSaving(true);
        setStatus(null);
        try {
            // Convert map to array
            const payload = Object.entries(settings).map(([key, value]) => ({
                keyName: key,
                value: value
            }));

            await post('/admin/settings', payload);
            setStatus({ type: 'success', text: 'تنظیمات با موفقیت ذخیره شد' });
        } catch {
            setStatus({ type: 'error', text: 'خطا در ذخیره تنظیمات' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-12 text-center text-gray-500">در حال بارگذاری تنظیمات...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">تنظیمات پلتفرم</h1>
                    <p className="text-gray-500 mt-1">مدیریت پیکربندی‌های عمومی سایت</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition flex items-center gap-2 disabled:opacity-70"
                >
                    {saving ? 'در حال ذخیره...' : <><Save className="w-5 h-5" /> ذخیره تغییرات</>}
                </button>
            </div>

            {status && (
                <div className={`p-4 rounded-xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}>
                    {status.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <p className="text-sm font-medium">{status.text}</p>
                </div>
            )}

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto pb-1">
                <button
                    onClick={() => setActiveTab('general')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'general' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    <Globe className="w-4 h-4" />
                    عمومی
                </button>
                <button
                    onClick={() => setActiveTab('branding')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'branding' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    <Palette className="w-4 h-4" />
                    برندینگ و ظاهر
                </button>
                <button
                    onClick={() => setActiveTab('financial')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'financial' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    <CreditCard className="w-4 h-4" />
                    مالی
                </button>
                <button
                    onClick={() => setActiveTab('security')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'security' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                    <Lock className="w-4 h-4" />
                    امنیت و سیستم
                </button>
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* General Tab */}
                {activeTab === 'general' && (
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">عنوان سایت</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.site_title || ''}
                                    onChange={e => handleChange('site_title', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">توضیحات متا (SEO)</label>
                                <textarea
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl h-20"
                                    value={settings.site_description || ''}
                                    onChange={e => handleChange('site_description', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">تلفن پشتیبانی</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.contact_phone || ''}
                                    onChange={e => handleChange('contact_phone', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">ایمیل پشتیبانی</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.contact_email || ''}
                                    onChange={e => handleChange('contact_email', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">درباره ما (فوتر)</label>
                                <textarea
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl h-24"
                                    value={settings.footer_about || ''}
                                    onChange={e => handleChange('footer_about', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">متن کپی‌رایت</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.footer_copyright || ''}
                                    onChange={e => handleChange('footer_copyright', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Branding Tab */}
                {activeTab === 'branding' && (
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">رنگ اصلی (Primary)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        className="w-12 h-12 rounded-lg cursor-pointer border-none"
                                        value={settings.primary_color || '#22c55e'}
                                        onChange={e => handleChange('primary_color', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl uppercase"
                                        value={settings.primary_color || ''}
                                        onChange={e => handleChange('primary_color', e.target.value)}
                                        placeholder="#000000"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">رنگ ثانویه (Secondary)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        className="w-12 h-12 rounded-lg cursor-pointer border-none"
                                        value={settings.secondary_color || '#3b82f6'}
                                        onChange={e => handleChange('secondary_color', e.target.value)}
                                    />
                                    <input
                                        type="text"
                                        className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl uppercase"
                                        value={settings.secondary_color || ''}
                                        onChange={e => handleChange('secondary_color', e.target.value)}
                                        placeholder="#000000"
                                    />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">لینک لوگو</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.logo_url || ''}
                                    placeholder="https://example.com/logo.png"
                                    onChange={e => handleChange('logo_url', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">لینک فاوآیکون</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.favicon_url || ''}
                                    placeholder="https://example.com/favicon.ico"
                                    onChange={e => handleChange('favicon_url', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Financial Tab */}
                {activeTab === 'financial' && (
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">کارمزد پلتفرم (درصد)</label>
                                <input
                                    type="number"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.platform_fee || ''}
                                    onChange={e => handleChange('platform_fee', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">مالیات بر ارزش افزوده (درصد)</label>
                                <input
                                    type="number"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                                    value={settings.tax_rate || ''}
                                    onChange={e => handleChange('tax_rate', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div>
                                <h3 className="font-bold text-gray-800">حالت تعمیر و نگهداری</h3>
                                <p className="text-sm text-gray-500 mt-1">در صورت فعال‌سازی، سایت برای کاربران غیرقابل دسترس خواهد بود.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={settings.maintenance_mode === 'true'}
                                    onChange={e => handleChange('maintenance_mode', e.target.checked ? 'true' : 'false')}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-[-100%] peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div>
                                <h3 className="font-bold text-gray-800">ثبت‌نام کاربر جدید</h3>
                                <p className="text-sm text-gray-500 mt-1">اجازه ثبت‌نام به کاربران جدید داده شود.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={settings.registration_enabled !== 'false'}
                                    onChange={e => handleChange('registration_enabled', e.target.checked ? 'true' : 'false')}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-[-100%] peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div>
                                <h3 className="font-bold text-gray-800">تایید ایمیل اجباری</h3>
                                <p className="text-sm text-gray-500 mt-1">کاربران پس از ثبت نام باید ایمیل خود را تایید کنند.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={settings.require_email_verification === 'true'}
                                    onChange={e => handleChange('require_email_verification', e.target.checked ? 'true' : 'false')}
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-[-100%] peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                            </label>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
