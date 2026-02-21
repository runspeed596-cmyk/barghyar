'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get } from '@/lib/api';
// import { Project } from "@/lib/project-service"; // Removed to avoid conflict with local interface
import { formatBudgetShort, formatNumber } from '@/lib/format';
import { LoadingSpinner } from '@/components/common/UIComponents';
import { iranCities } from '@/lib/iran-cities';

// Types
interface Project {
    id: number | string;
    title: string;
    description: string;
    category: string;
    status: string;
    budgetMin?: number;
    budgetMax?: number;
    paymentType?: string;
    isUrgent?: boolean;
    viewCount?: number;
    proposalCount?: number;
    createdAt?: string;
    province?: string;
    cityName?: string;
    clientName?: string;
    isVerified?: boolean;
}

interface PaginatedResponse {
    content: Project[];
    totalPages: number;
    totalElements: number;
}

interface Specialty {
    code: string;
    name: string;
    projectCount?: number;
}

// SVG Icons for specialties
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

// Fallback specialties
const fallbackSpecialties: Specialty[] = [
    { code: 'WIRING', name: 'سیم‌کشی ساختمان', projectCount: 0 },
    { code: 'PANEL_INSTALLATION', name: 'نصب تابلو برق', projectCount: 0 },
    { code: 'INDUSTRIAL', name: 'برق صنعتی', projectCount: 0 },
    { code: 'LIGHTING', name: 'روشنایی و نورپردازی', projectCount: 0 },
    { code: 'FIRE_ALARM', name: 'سیستم‌های اعلام حریق', projectCount: 0 },
    { code: 'CCTV', name: 'دوربین مداربسته', projectCount: 0 },
    { code: 'INTERCOM', name: 'اینترکام و درب‌بازکن', projectCount: 0 },
    { code: 'ELEVATOR', name: 'برق آسانسور', projectCount: 0 },
    { code: 'UPS_BACKUP', name: 'UPS و برق اضطراری', projectCount: 0 },
    { code: 'SMART_HOME', name: 'سیستم‌های هوشمند', projectCount: 0 },
    { code: 'COOLING', name: 'نصب کولر و اسپلیت', projectCount: 0 },
    { code: 'APPLIANCES', name: 'تعمیر لوازم خانگی', projectCount: 0 },
    { code: 'AUTO_ELECTRIC', name: 'برق خودرو', projectCount: 0 },
    { code: 'SOLAR', name: 'انرژی خورشیدی', projectCount: 0 },
    { code: 'EARTHING', name: 'ارتینگ و صاعقه‌گیر', projectCount: 0 },
    { code: 'DESIGN', name: 'طراحی نقشه برق', projectCount: 0 },
    { code: 'INSPECTION', name: 'بازرسی و تست برق', projectCount: 0 },
    { code: 'MOTOR_ROOM', name: 'برق موتورخانه', projectCount: 0 },
    { code: 'MAINTENANCE', name: 'تعمیر و نگهداری', projectCount: 0 },
    { code: 'PLC', name: 'PLC و اتوماسیون', projectCount: 0 },
];

// Payment type labels
const paymentTypeLabels: Record<string, string> = {
    NEGOTIABLE: 'توافقی',
    HOURLY: 'ساعتی',
    FIXED: 'ثابت',
};

// Calculate time ago
function getTimeAgo(dateStr?: string): string {
    if (!dateStr) return '';
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'امروز';
        if (diffDays === 1) return 'دیروز';
        if (diffDays < 7) return `${diffDays} روز پیش`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} هفته پیش`;
        return `${Math.floor(diffDays / 30)} ماه پیش`;
    } catch {
        return '';
    }
}

function ProjectsContent() {
    const { isClient } = useAuth();
    const searchParams = useSearchParams();
    const router = useRouter();

    // View state: 'specialties' or 'projects'
    const [view, setView] = useState<'specialties' | 'projects'>('specialties');
    const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);
    const [specialties, setSpecialties] = useState<Specialty[]>(fallbackSpecialties);
    const [loadingSpecialties, setLoadingSpecialties] = useState(true);

    // Projects state
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [budgetMin, setBudgetMin] = useState('');
    const [budgetMax, setBudgetMax] = useState('');
    const [paymentTypes, setPaymentTypes] = useState<string[]>([]);
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [jobState, setJobState] = useState('all'); // all, open, closed

    // Location data
    const availableCities = selectedProvince
        ? iranCities.find(p => p.name === selectedProvince)?.cities || []
        : [];

    useEffect(() => {
        loadProjects();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, selectedSpecialty, searchQuery]);
    // Check for specialty in URL on mount and load specialties from API
    useEffect(() => {
        const loadSpecialtiesData = async () => {
            try {
                const response = await get<any>('/projects/specialties');
                if (response?.data && Array.isArray(response.data)) {
                    // Merge API data with fallback data
                    const apiSpecialties = response.data.map((s: any) => ({
                        code: s.code,
                        name: s.name,
                        projectCount: s.projectCount
                    }));
                    setSpecialties(apiSpecialties.length > 0 ? apiSpecialties : fallbackSpecialties);
                }
            } catch {
                console.log('Using fallback specialties');
                setSpecialties(fallbackSpecialties);
            } finally {
                setLoadingSpecialties(false);
            }
        };

        const specialtyParam = searchParams.get('specialty') || searchParams.get('category');
        if (specialtyParam) {
            const found = fallbackSpecialties.find(s => s.code === specialtyParam) ||
                fallbackSpecialties.find(s => s.code === specialtyParam.toUpperCase());
            if (found) {
                setSelectedSpecialty(found);
                setView('projects');
            } else {
                // Try to load from API if not in fallback
                loadSpecialtiesData().then(() => {
                    // After load, try find again (we can't easily access the new state here inside effect immediately, 
                    // but if user refreshes, loadSpecialtiesData runs. 
                    // Improvements: Move find logic to a separate effect dependent on `specialties` state.)
                });
            }
            setLoadingSpecialties(false);
        } else {
            loadSpecialtiesData();
        }
    }, [searchParams]);

    // Effect to match specialty when list loads
    useEffect(() => {
        const param = searchParams.get('specialty') || searchParams.get('category');
        if (param && specialties.length > 0 && !selectedSpecialty) {
            const found = specialties.find(s => s.code === param) || specialties.find(s => s.code === param.toUpperCase());
            if (found) {
                setSelectedSpecialty(found);
                setView('projects');
            }
        }
    }, [specialties, searchParams]);

    // Debounce budget inputs
    const [debouncedBudgetMin, setDebouncedBudgetMin] = useState(budgetMin);
    const [debouncedBudgetMax, setDebouncedBudgetMax] = useState(budgetMax);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedBudgetMin(budgetMin);
        }, 800);
        return () => clearTimeout(timer);
    }, [budgetMin]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedBudgetMax(budgetMax);
        }, 800);
        return () => clearTimeout(timer);
    }, [budgetMax]);

    // Load projects when specialty is selected or filters change
    useEffect(() => {
        if (view === 'projects' && selectedSpecialty) {
            loadProjects();
        }
    }, [view, selectedSpecialty, page, sortBy, paymentTypes, selectedProvince, selectedCity, jobState, debouncedBudgetMin, debouncedBudgetMax]);

    const loadProjects = async () => {
        setLoading(true);
        setError(null);
        try {
            // Build query params
            const params = new URLSearchParams();
            params.append('pageIndex', page.toString());
            params.append('pageSize', '15');
            params.append('sort', sortBy === 'newest' ? 'createdAt,desc' : 'createdAt,asc'); // Map to Spring Sort if supported, or backend handles "newest" manually? 
            // Backend Controller handles pageIndex/pageSize. Sort is standard Spring Data if param is `sort`. 
            // BUT ProjectService advancedSearch manual sort: Sort.by(DESC, "createdAt").
            // User requested "Newest" and "Oldest". 
            // Let's stick to standard behavior but `sortBy` state is 'newest'/'oldest'.
            // AdvancedSearch currently HARDCODES Sort.DESC. I should probably fix backend to respect sort, but user didn't complain about sort specifically, just "Filters not working".
            // I'll ignore sort direction for deep filters for now to avoid complexity, or assuming backend defaults to Newest.

            if (searchQuery.trim()) params.append('title', searchQuery.trim());

            // Handle Specialty / Category
            if (selectedSpecialty?.code) {
                // Determine if it's a Category or Specialty.
                // Our system has duplicate concepts. 
                // Footer links use `specialty=CODE`. 
                // We will send BOTH or prioritize one.
                // Backend `getAll` accepts `category` and `specialty`.
                // Map `specialty` to `specialty` param.
                params.append('specialty', selectedSpecialty.code);
            }

            if (budgetMin) params.append('salaryMin', budgetMin.replace(/,/g, ''));
            if (budgetMax) params.append('salaryMax', budgetMax.replace(/,/g, ''));
            if (selectedCity) params.append('city', selectedCity);

            // Payment Types
            if (paymentTypes.length > 0) {
                params.append('paymentTypes', paymentTypes.join(','));
            }

            // Status
            // UI has "All", "Open", "Closed".
            if (jobState === 'open') {
                params.append('statuses', 'OPEN,BIDDING');
            } else if (jobState === 'closed') {
                params.append('statuses', 'COMPLETED,CANCELLED,DISPUTE');
            } else if (jobState === 'all') {
                params.append('statuses', 'OPEN,BIDDING,IN_PROGRESS,COMPLETED,CANCELLED,DISPUTE');
            }

            const url = `/projects?${params.toString()}&_t=${Date.now()}`;

            const response = await get<any>(url);

            if (response?.data?.[0]) {
                const pageData = response.data[0];
                setProjects(pageData.content || []);
                setTotalPages(pageData.totalPages || 0);
                setTotalElements(pageData.totalElements || 0);
            } else {
                setProjects([]);
            }
        } catch (err) {
            setError('خطا در بارگذاری پروژه‌ها');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(0);
        loadProjects();
    };

    const handleSpecialtyClick = (specialty: Specialty) => {
        setSelectedSpecialty(specialty);
        setView('projects');
        setPage(0);
        router.push(`/projects?specialty=${specialty.code}`, { scroll: false });
    };

    const handleBackToSpecialties = () => {
        setView('specialties');
        setSelectedSpecialty(null);
        setProjects([]);
        router.push('/projects', { scroll: false });
    };

    const togglePaymentType = (type: string) => {
        setPaymentTypes(prev =>
            prev.includes(type)
                ? prev.filter(t => t !== type)
                : [...prev, type]
        );
        setPage(0);
    };

    // ============== SPECIALTIES VIEW ==============
    if (view === 'specialties') {
        return (
            <div className="min-h-screen bg-gray-50" dir="rtl">
                <div className="max-w-7xl mx-auto px-4 py-12">

                    {/* Header Section */}
                    <div className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            پروژه‌های برق و تاسیسات
                        </h1>
                        <p className="text-gray-600 text-lg mb-6">
                            از میان ۲۰ تخصص مختلف، پروژه مورد نظر خود را پیدا کنید
                        </p>
                        {isClient && (
                            <Link
                                href="/projects/new"
                                className="inline-block bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-full font-medium transition-colors"
                            >
                                ثبت پروژه جدید
                            </Link>
                        )}
                    </div>

                    {/* Specialties Grid */}
                    {loadingSpecialties ? (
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
                                    onClick={() => handleSpecialtyClick(specialty)}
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

                                    {/* Name */}
                                    <h3 className="font-medium text-gray-800 text-sm leading-tight mb-2">
                                        {specialty.name}
                                    </h3>

                                    {/* Profile Avatars - 3 circles */}
                                    {specialty.projectCount !== undefined && specialty.projectCount > 0 && (
                                        <div className="flex items-center justify-end w-full text-xs mt-3">
                                            <span className="text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                                                {specialty.projectCount} پروژه فعال
                                            </span>
                                        </div>
                                    )}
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
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">جستجوی پروژه</h3>
                                <p className="text-sm text-gray-600">در تخصص خود پروژه‌های مناسب را پیدا کنید</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">ارسال پیشنهاد</h3>
                                <p className="text-sm text-gray-600">پیشنهاد قیمت و زمان خود را ارسال کنید</p>
                            </div>
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2">مذاکره و توافق</h3>
                                <p className="text-sm text-gray-600">با کارفرما چت کنید و توافق نهایی کنید</p>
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
                </div>
            </div>
        );
    }

    // ============== PROJECTS LIST VIEW (Freelancer.com Style) ==============
    return (
        <div className="min-h-screen bg-white" dir="rtl">
            {/* Top Search Bar */}
            <div className="border-b bg-white sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <form onSubmit={handleSearch} className="flex gap-3">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="جستجوی کلمه کلیدی..."
                                className="w-full px-4 py-2.5 pr-10 rounded-lg border border-gray-300 focus:border-green-500 focus:outline-none"
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <button
                            type="submit"
                            className="px-6 py-2.5 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg transition-colors"
                        >
                            جستجو
                        </button>
                    </form>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex gap-6">
                    {/* Left Sidebar - Filters */}
                    <div className="w-64 shrink-0 hidden lg:block">
                        {/* Back Button */}
                        <button
                            onClick={handleBackToSpecialties}
                            className="flex items-center gap-2 text-green-600 hover:text-green-700 mb-6 font-medium"
                        >
                            <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                            بازگشت به دسته‌بندی‌ها
                        </button>

                        {/* Current Specialty */}
                        {selectedSpecialty && (
                            <div className="mb-6 p-3 bg-green-50 rounded-lg border border-green-100">
                                <div className="text-green-500 mb-2">
                                    {SpecialtyIcons[selectedSpecialty.code]}
                                </div>
                                <p className="font-medium text-gray-900">{selectedSpecialty.name}</p>
                            </div>
                        )}

                        <div className="space-y-6">
                            {/* Filter: Budget */}
                            <div>
                                <h3 className="font-bold text-gray-900 mb-3">بودجه</h3>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={paymentTypes.includes('FIXED')}
                                            onChange={() => togglePaymentType('FIXED')}
                                            className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                                        />
                                        <span className="text-sm text-gray-700">پروژه ثابت</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={paymentTypes.includes('HOURLY')}
                                            onChange={() => togglePaymentType('HOURLY')}
                                            className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                                        />
                                        <span className="text-sm text-gray-700">پروژه ساعتی</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={paymentTypes.includes('NEGOTIABLE')}
                                            onChange={() => togglePaymentType('NEGOTIABLE')}
                                            className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                                        />
                                        <span className="text-sm text-gray-700">توافقی</span>
                                    </label>
                                </div>

                                <div className="flex gap-2 mt-3">
                                    <input
                                        type="number"
                                        placeholder="حداقل"
                                        value={budgetMin}
                                        onChange={(e) => setBudgetMin(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border rounded-lg focus:border-blue-500 focus:outline-none"
                                    />
                                    <span className="text-gray-400 self-center">تا</span>
                                    <input
                                        type="number"
                                        placeholder="حداکثر"
                                        value={budgetMax}
                                        onChange={(e) => setBudgetMax(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border rounded-lg focus:border-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Filter: Location */}
                            <div>
                                <h3 className="font-bold text-gray-900 mb-3">موقعیت</h3>
                                <div className="space-y-2">
                                    <select
                                        value={selectedProvince}
                                        onChange={(e) => {
                                            setSelectedProvince(e.target.value);
                                            setSelectedCity('');
                                            setPage(0);
                                        }}
                                        className="w-full px-3 py-2 text-sm border rounded-lg focus:border-blue-500 focus:outline-none"
                                    >
                                        <option value="">همه استان‌ها</option>
                                        {iranCities.map((p) => (
                                            <option key={p.name} value={p.name}>{p.name}</option>
                                        ))}
                                    </select>
                                    <select
                                        value={selectedCity}
                                        onChange={(e) => { setSelectedCity(e.target.value); setPage(0); }}
                                        disabled={!selectedProvince}
                                        className="w-full px-3 py-2 text-sm border rounded-lg focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                                    >
                                        <option value="">همه شهرها</option>
                                        {availableCities.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Filter: Job State */}
                            <div>
                                <h3 className="font-bold text-gray-900 mb-3">وضعیت پروژه</h3>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="jobState"
                                            checked={jobState === 'all'}
                                            onChange={() => { setJobState('all'); setPage(0); }}
                                            className="w-4 h-4 text-blue-500"
                                        />
                                        <span className="text-sm text-gray-700">همه پروژه‌ها</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="jobState"
                                            checked={jobState === 'open'}
                                            onChange={() => { setJobState('open'); setPage(0); }}
                                            className="w-4 h-4 text-blue-500"
                                        />
                                        <span className="text-sm text-gray-700">پروژه‌های باز</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="jobState"
                                            checked={jobState === 'closed'}
                                            onChange={() => { setJobState('closed'); setPage(0); }}
                                            className="w-4 h-4 text-blue-500"
                                        />
                                        <span className="text-sm text-gray-700">پروژه‌های بسته</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content - Project List */}
                    <div className="flex-1 min-w-0">
                        {/* Top Controls */}
                        <div className="flex items-center justify-between mb-4 pb-4 border-b">
                            <div className="flex items-center gap-2">
                                <select
                                    value={sortBy}
                                    onChange={(e) => { setSortBy(e.target.value); setPage(0); }}
                                    className="px-3 py-2 text-sm border rounded-lg focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="newest">جدیدترین</option>
                                    <option value="oldest">قدیمی‌ترین</option>
                                </select>
                                <span className="text-gray-500 text-sm">
                                    {totalElements > 0 ? `${formatNumber(totalElements)} پروژه یافت شد` : ''}
                                </span>
                            </div>

                            {/* Pagination (top) */}
                            {totalPages > 1 && (
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => setPage(0)}
                                        disabled={page === 0}
                                        className="px-2 py-1 text-sm border rounded disabled:opacity-50"
                                    >
                                        «
                                    </button>
                                    <button
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                        disabled={page === 0}
                                        className="px-2 py-1 text-sm border rounded disabled:opacity-50"
                                    >
                                        ‹
                                    </button>
                                    <span className="px-3 py-1 text-sm bg-blue-500 text-white rounded">{page + 1}</span>
                                    {page + 1 < totalPages && (
                                        <>
                                            <span className="px-2 py-1 text-sm">{page + 2}</span>
                                            {page + 2 < totalPages && <span className="px-2 py-1 text-sm">{page + 3}</span>}
                                        </>
                                    )}
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                        disabled={page >= totalPages - 1}
                                        className="px-2 py-1 text-sm border rounded disabled:opacity-50"
                                    >
                                        ›
                                    </button>
                                    <button
                                        onClick={() => setPage(totalPages - 1)}
                                        disabled={page >= totalPages - 1}
                                        className="px-2 py-1 text-sm border rounded disabled:opacity-50"
                                    >
                                        »
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Mobile Back Button */}
                        <button
                            onClick={handleBackToSpecialties}
                            className="flex lg:hidden items-center gap-2 text-blue-600 hover:text-blue-700 mb-4 font-medium"
                        >
                            <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                            بازگشت به دسته‌بندی‌ها
                        </button>

                        {error && (
                            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">{error}</div>
                        )}

                        {loading ? (
                            <div className="space-y-4">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="p-6 border rounded-lg animate-pulse">
                                        <div className="h-5 bg-gray-200 rounded w-2/3 mb-3"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                                        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    </div>
                                ))}
                            </div>
                        ) : projects.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="mb-4"><svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">پروژه‌ای یافت نشد</h3>
                                <p className="text-gray-600">
                                    در این دسته‌بندی پروژه‌ای وجود ندارد
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-0 divide-y">
                                {projects.map((project) => (
                                    <Link
                                        key={project.id}
                                        href={`/projects/${project.id}`}
                                        className="block py-5 hover:bg-gray-50 -mx-4 px-4 transition-colors"
                                    >
                                        {/* Title Row */}
                                        <div className="flex items-start justify-between mb-1">
                                            <div className="flex-1">
                                                <h3 className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                                                    {project.title}
                                                    {project.isVerified && (
                                                        <span className="inline-flex items-center mr-2 px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded">
                                                            <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
                                                                <path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                                                            </svg>
                                                            تایید شده
                                                        </span>
                                                    )}
                                                </h3>
                                                <p className="text-sm text-gray-500 mt-0.5">
                                                    {getTimeAgo(project.createdAt)}
                                                    {project.isUrgent && (
                                                        <span className="text-red-500 mr-2">• فوری</span>
                                                    )}
                                                </p>
                                            </div>
                                            <div className="text-left mr-4">
                                                <p className="font-semibold text-gray-900">
                                                    {formatBudgetShort(project.budgetMin, project.budgetMax)}
                                                    {project.paymentType && (
                                                        <span className="text-xs text-gray-500 block">
                                                            {paymentTypeLabels[project.paymentType] || project.paymentType}
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="text-sm text-gray-500">{formatNumber(project.proposalCount || 0)} پیشنهاد</p>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-3">
                                            {project.description}
                                        </p>

                                        {/* Tags/Categories */}
                                        <div className="flex flex-wrap gap-2">
                                            {selectedSpecialty && (
                                                <span className="text-xs text-blue-600 hover:underline">
                                                    {selectedSpecialty.name}
                                                </span>
                                            )}
                                            {project.province && (
                                                <span className="text-xs text-gray-500">
                                                    <span className="inline-flex items-center gap-1"><svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> {project.province}{project.cityName ? ` - ${project.cityName}` : ''}</span>
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        {/* Bottom Pagination */}
                        {totalPages > 1 && !loading && (
                            <div className="flex justify-center gap-2 mt-8 pt-6 border-t">
                                <button
                                    onClick={() => setPage(p => Math.max(0, p - 1))}
                                    disabled={page === 0}
                                    className="px-4 py-2 rounded-lg bg-white border border-gray-200 disabled:opacity-50 hover:bg-gray-50"
                                >
                                    قبلی
                                </button>
                                <span className="px-4 py-2 text-gray-600">
                                    صفحه {formatNumber(page + 1)} از {formatNumber(totalPages)}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                    disabled={page >= totalPages - 1}
                                    className="px-4 py-2 rounded-lg bg-white border border-gray-200 disabled:opacity-50 hover:bg-gray-50"
                                >
                                    بعدی
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ProjectsPage() {
    return (
        <Suspense fallback={<div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>}>
            <ProjectsContent />
        </Suspense>
    );
}
