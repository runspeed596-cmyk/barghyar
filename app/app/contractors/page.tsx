'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getPublic } from '@/lib/api';

// Types
interface Specialty {
    code: string;
    name: string;
    icon: string;
    contractorCount: number;
    profileImages: string[];
    averageRating: number;
}

interface Contractor {
    id: number;
    fullName?: string;
    username?: string;
    bio?: string;
    profileImage?: string;
    skills?: string;
    experience?: string;
    hourlyRate?: number;
    specialties?: string;
    cityName?: string;
    province?: string;
    isProfileComplete?: boolean;
}

interface SpecialtyContractorsResponse {
    specialty: {
        code: string;
        name: string;
        icon: string;
    };
    contractors: Contractor[];
    totalCount: number;
    reviewCount: number;
    averageRating: number;
    currentPage: number;
    totalPages: number;
}

// SVG Icons for specialties (Upwork style)
const SpecialtyIcons: Record<string, React.ReactNode> = {
    WIRING: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
    ),
    PANEL_INSTALLATION: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M7 7h4v4H7zM13 7h4v4h-4zM7 13h4v4H7zM13 13h4v4h-4z" />
        </svg>
    ),
    INDUSTRIAL: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 21h18M5 21V7l5 4V7l5 4V7l4 3v11" />
        </svg>
    ),
    LIGHTING: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M9 18h6M12 2v1M4.22 4.22l.71.71M1 12h2M4.22 19.78l.71-.71M12 21v1M19.78 19.78l-.71-.71M21 12h2M19.78 4.22l-.71.71" />
            <circle cx="12" cy="12" r="4" />
        </svg>
    ),
    FIRE_ALARM: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
    ),
    CCTV: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="4" />
        </svg>
    ),
    INTERCOM: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="12" cy="10" r="3" />
            <path d="M7 17h10" />
        </svg>
    ),
    ELEVATOR: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" />
        </svg>
    ),
    UPS_BACKUP: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="6" y="7" width="12" height="10" rx="1" />
            <path d="M7 7V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v2M10 17v2M14 17v2M10 11h4M12 9v4" />
        </svg>
    ),
    SMART_HOME: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <path d="M9 22V12h6v10" />
        </svg>
    ),
    HVAC_ELECTRICAL: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 4h16v16H4zM4 12h16M9 4v8M15 4v8" />
        </svg>
    ),
    APPLIANCE_REPAIR: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
    ),
    AUTOMOTIVE: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M16 3h-2l-2 5H6L4 8H2v4h2l2 9h12l2-9h2V8h-2l-2-5z" />
            <circle cx="7" cy="17" r="2" />
            <circle cx="17" cy="17" r="2" />
        </svg>
    ),
    SOLAR: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
    ),
    GROUNDING: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
    ),
    DESIGN: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
    ),
    INSPECTION: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
        </svg>
    ),
    ENGINE_ROOM: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),
    MAINTENANCE: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
    ),
    AUTOMATION: (
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <path d="M12 11V7M8 7h8a4 4 0 0 0-8 0z" />
            <circle cx="8" cy="16" r="1" />
            <circle cx="16" cy="16" r="1" />
        </svg>
    ),
};

export default function ContractorsPage() {
    const [view, setView] = useState<'specialties' | 'contractors'>('specialties');
    const [specialties, setSpecialties] = useState<Specialty[]>([]);
    const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyContractorsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [contractorsLoading, setContractorsLoading] = useState(false);

    useEffect(() => {
        loadSpecialties();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadSpecialties = async () => {
        setLoading(true);
        try {
            const response = await getPublic<Specialty[]>('/contractors/specialties');
            if (Array.isArray(response)) {
                setSpecialties(response);
            } else {
                throw new Error('Invalid data');
            }
        } catch {
            setSpecialties(getFallbackSpecialties());
        } finally {
            setLoading(false);
        }
    };

    const loadContractorsBySpecialty = async (specialtyCode: string) => {
        setContractorsLoading(true);
        try {
            const response = await getPublic<SpecialtyContractorsResponse>(`/contractors/by-specialty/${specialtyCode}`);
            if (response) {
                setSelectedSpecialty(response);
                setView('contractors');
            }
        } catch {
            console.error('Failed to load contractors');
        } finally {
            setContractorsLoading(false);
        }
    };

    const handleBackToSpecialties = () => {
        setView('specialties');
        setSelectedSpecialty(null);
    };

    const getFallbackSpecialties = (): Specialty[] => {
        return [
            { code: 'WIRING', name: 'سیم‌کشی ساختمان', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'PANEL_INSTALLATION', name: 'نصب تابلو برق', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'INDUSTRIAL', name: 'برق صنعتی', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'LIGHTING', name: 'روشنایی و نورپردازی', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'FIRE_ALARM', name: 'سیستم‌های اعلام حریق', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'CCTV', name: 'دوربین مداربسته', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'INTERCOM', name: 'اینترکام و درب‌بازکن', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'ELEVATOR', name: 'برق آسانسور', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'UPS_BACKUP', name: 'UPS و برق اضطراری', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'SMART_HOME', name: 'سیستم‌های هوشمند', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'HVAC_ELECTRICAL', name: 'نصب کولر و اسپلیت', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'APPLIANCE_REPAIR', name: 'تعمیر لوازم خانگی', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'AUTOMOTIVE', name: 'برق خودرو', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'SOLAR', name: 'انرژی خورشیدی', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'GROUNDING', name: 'ارتینگ و صاعقه‌گیر', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'DESIGN', name: 'طراحی نقشه برق', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'INSPECTION', name: 'بازرسی و تست برق', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'ENGINE_ROOM', name: 'برق موتورخانه', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'MAINTENANCE', name: 'تعمیر و نگهداری', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
            { code: 'AUTOMATION', name: 'PLC و اتوماسیون', icon: '', contractorCount: 0, profileImages: [], averageRating: 0 },
        ];
    };

    const getProfileImageUrl = (path: string) => {
        if (!path) return null;
        if (path.startsWith('http')) return path;
        return `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${path}`;
    };

    const formatName = (fullName?: string, username?: string) => {
        return fullName || username || 'کاربر';
    };


    // ============== SPECIALTIES VIEW (UPWORK STYLE) ==============
    if (view === 'specialties') {
        return (
            <div className="min-h-screen bg-gray-50" dir="rtl">
                <div className="max-w-7xl mx-auto px-4 py-12">

                    {/* Header Section */}
                    <div className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            استخدام بهترین متخصصین برق
                        </h1>
                        <p className="text-gray-600 text-lg mb-6">
                            از میان ۲۰ تخصص مختلف، متخصص مورد نیاز خود را پیدا کنید
                        </p>
                        <Link
                            href="/projects/new"
                            className="inline-block bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-medium transition-colors"
                        >
                            ثبت پروژه جدید
                        </Link>
                    </div>

                    {/* Specialties Grid - Upwork Style */}
                    {loading ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {[...Array(20)].map((_, i) => (
                                <div key={i} className="bg-white rounded-lg h-40 animate-pulse shadow-sm"></div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {specialties.map((specialty) => (
                                <button
                                    key={specialty.code}
                                    onClick={() => loadContractorsBySpecialty(specialty.code)}
                                    disabled={contractorsLoading}
                                    className="bg-white rounded-lg p-5 text-right transition-all hover:shadow-md border border-gray-100 hover:border-green-200 group"
                                >
                                    {/* Icon */}
                                    <div className="text-green-500 mb-3 group-hover:text-green-600">
                                        {SpecialtyIcons[specialty.code] || (
                                            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                        )}
                                    </div>

                                    {/* Profile Images (Circles) */}
                                    {specialty.profileImages && specialty.profileImages.length > 0 && (
                                        <div className="flex -space-x-2 space-x-reverse mb-3 justify-start">
                                            {specialty.profileImages.slice(0, 3).map((img, idx) => (
                                                <div key={idx} className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-100">
                                                    {img ? (
                                                        <img
                                                            src={getProfileImageUrl(img) || ''}
                                                            alt=""
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/32?text=U'; }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                                                            User
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                            {specialty.contractorCount > 3 && (
                                                <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                                                    +{specialty.contractorCount - 3}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Name */}
                                    <h3 className="font-medium text-gray-800 text-sm leading-tight mb-3">
                                        {specialty.name}
                                    </h3>

                                    <div className="flex justify-between items-center mt-4">
                                        {/* Contractor count - Right */}
                                        {specialty.contractorCount > 0 && (
                                            <span className="text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded-full">
                                                {specialty.contractorCount} متخصص فعال
                                            </span>
                                        )}

                                        {/* Rating (if any) could go here later */}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* How It Works Section */}
                    <div className="mt-16 pt-12 border-t">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">نحوه کار</h2>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">ثبت پروژه رایگان</h3>
                                <p className="text-sm text-gray-600">نیاز خود را توضیح دهید و پروژه ثبت کنید</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">انتخاب متخصص</h3>
                                <p className="text-sm text-gray-600">از بین پیشنهادات، بهترین را انتخاب کنید</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">همکاری آسان</h3>
                                <p className="text-sm text-gray-600">با پیمانکار چت کنید و پیشرفت را دنبال کنید</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">پرداخت امن</h3>
                                <p className="text-sm text-gray-600">پرداخت امن با سیستم امانی</p>
                            </div>
                        </div>
                    </div>

                    {/* Loading overlay */}
                    {contractorsLoading && (
                        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
                            <div className="bg-white rounded-xl p-6 shadow-xl">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
                                <p className="mt-3 text-gray-600">در حال بارگذاری...</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // ============== CONTRACTORS VIEW (UPWORK STYLE) ==============
    const totalReviews = selectedSpecialty?.reviewCount || 0;
    const avgRating = selectedSpecialty?.averageRating || 0;

    return (
        <div className="min-h-screen bg-white" dir="rtl">
            {/* Header Section - Green gradient strip */}
            <div className="bg-gradient-to-l from-green-500 to-green-600 h-2"></div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-4 py-8">
                {/* Title Section - Centered */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-green-600 mb-4">
                        استخدام بهترین متخصصین {selectedSpecialty?.specialty.name}
                    </h1>

                    {/* Rating Info */}
                    <div className="flex items-center justify-center gap-2 text-gray-600 mb-1">
                        <span>امتیاز کارفرمایان به {selectedSpecialty?.specialty.name}</span>
                        <div className="flex text-yellow-400">
                            {avgRating > 0 ? (
                                <>
                                    {'★'.repeat(Math.floor(avgRating))}
                                    {'☆'.repeat(5 - Math.floor(avgRating))}
                                </>
                            ) : (
                                '☆☆☆☆☆'
                            )}
                        </div>
                        <span className="font-semibold">{avgRating > 0 ? avgRating.toFixed(1) : '۰.۰'}/۵</span>
                    </div>
                    <p className="text-green-600 text-sm">
                        {totalReviews > 0 ? `بر اساس ${totalReviews.toLocaleString('fa-IR')} نظر کارفرما` : 'هنوز نظری ثبت نشده است'}
                    </p>

                    {/* CTA Button */}
                    <Link
                        href="/projects/new"
                        className="inline-block mt-6 bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-medium transition-colors"
                    >
                        استخدام پیمانکار
                    </Link>
                </div>

                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8 border-b pb-4">
                    <Link href="/" className="hover:text-green-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                    </Link>
                    <span className="text-gray-300">/</span>
                    <button onClick={handleBackToSpecialties} className="hover:text-green-600">
                        تخصص‌های برق
                    </button>
                    <span className="text-gray-300">/</span>
                    <span className="text-gray-900">{selectedSpecialty?.specialty.name}</span>
                </nav>

                {/* Contractors Grid */}
                {!selectedSpecialty?.contractors?.length ? (
                    <div className="text-center py-20">
                        <div className="mb-4"><svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg></div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">پیمانکاری در این تخصص یافت نشد</h3>
                        <p className="text-gray-600 mb-4">هنوز پیمانکاری در این رشته ثبت‌نام نکرده است</p>
                        <button
                            onClick={handleBackToSpecialties}
                            className="text-green-600 hover:underline"
                        >
                            ← بازگشت به لیست تخصص‌ها
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {selectedSpecialty.contractors.map((contractor) => (
                                <div
                                    key={contractor.id}
                                    className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg transition-shadow"
                                >
                                    {/* Top Row: Avatar + Name + Location */}
                                    <div className="flex items-start gap-3 mb-3">
                                        {/* Avatar */}
                                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 shrink-0">
                                            {contractor.profileImage ? (
                                                <img
                                                    src={getProfileImageUrl(contractor.profileImage) || ''}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold">
                                                    {(contractor.fullName?.[0] || contractor.username?.[0] || '؟')}
                                                </div>
                                            )}
                                        </div>

                                        {/* Name & Location */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900">
                                                {formatName(contractor.fullName, contractor.username)}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                {contractor.cityName || contractor.province || 'ایران'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Stats Row: Price | Rating | Jobs */}
                                    <div className="flex items-center gap-4 text-sm mb-3">
                                        {contractor.hourlyRate ? (
                                            <span className="text-gray-900">
                                                {contractor.hourlyRate.toLocaleString('fa-IR')} <span className="text-gray-500">تومان/ساعت</span>
                                            </span>
                                        ) : (
                                            <span className="text-gray-500">قیمت توافقی</span>
                                        )}

                                    </div>

                                    {/* Bio - 3 lines max */}
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-3 min-h-[60px]">
                                        {contractor.bio || 'متخصص برق با تجربه در زمینه‌های مختلف. آماده همکاری در پروژه‌های متنوع.'}
                                    </p>

                                    {/* Skills Tags */}
                                    <div className="flex items-center gap-2 mb-4 overflow-hidden">
                                        <div className="flex flex-wrap gap-2 flex-1 overflow-hidden max-h-7">
                                            {(() => {
                                                let skillList: string[] = [];
                                                try {
                                                    skillList = JSON.parse(contractor.skills || '[]');
                                                    if (!Array.isArray(skillList)) throw new Error();
                                                } catch {
                                                    skillList = contractor.skills?.split(',').filter(s => s.trim()) || [];
                                                }
                                                if (skillList.length === 0) skillList = ['متخصص برق'];

                                                return skillList.slice(0, 3).map((skill, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full whitespace-nowrap"
                                                    >
                                                        {skill.trim()}
                                                    </span>
                                                ));
                                            })()}
                                        </div>
                                        {((() => {
                                            try { return JSON.parse(contractor.skills || '[]').length; }
                                            catch { return (contractor.skills?.split(',').length || 0); }
                                        })()) > 3 && (
                                                <span className="text-gray-400 text-lg">›</span>
                                            )}
                                    </div>

                                    {/* See Profile Button */}
                                    <Link
                                        href={`/profiles/${contractor.id}`}
                                        className="block w-full bg-green-500 hover:bg-green-600 text-white text-center py-3 rounded-lg font-medium transition-colors"
                                    >
                                        مشاهده پروفایل
                                    </Link>
                                </div>
                            ))}
                        </div>

                        {/* View More Button */}
                        {selectedSpecialty.totalCount > selectedSpecialty.contractors.length && (
                            <div className="text-center mb-12">
                                <button className="border-2 border-green-500 text-green-600 hover:bg-green-50 px-8 py-3 rounded-full font-medium transition-colors">
                                    مشاهده بیشتر پیمانکاران
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* How It Works Section */}
                <div className="border-t pt-12 mt-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">نحوه کار</h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div>
                            <div className="w-12 h-12 mb-4 flex items-center justify-center">
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">ثبت پروژه رایگان</h3>
                            <p className="text-sm text-gray-600">نیاز خود را توضیح دهید و پروژه ثبت کنید یا با AI پروژه بسازید</p>
                        </div>
                        <div>
                            <div className="w-12 h-12 mb-4 flex items-center justify-center">
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">استخدام سریع</h3>
                            <p className="text-sm text-gray-600">پیمانکاران مورد علاقه خود را پیدا و استخدام کنید</p>
                        </div>
                        <div>
                            <div className="w-12 h-12 mb-4 flex items-center justify-center">
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">همکاری آسان</h3>
                            <p className="text-sm text-gray-600">با چت و ویدیو پروژه را پیگیری کنید</p>
                        </div>
                        <div>
                            <div className="w-12 h-12 mb-4 flex items-center justify-center">
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">پرداخت ساده</h3>
                            <p className="text-sm text-gray-600">پرداخت امن با سیستم امانی، اقساطی یا توافقی</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
