'use client';

import React, { useState, useEffect, use, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { useAuth } from '@/context/AuthContext';
import { get, post } from '@/lib/api';
import { formatBudget } from '@/lib/format';
import { Button, LoadingSpinner, Modal } from '@/components/common/UIComponents';

interface ServiceResponse<T> {
    data: T[];
    status: string;
    message?: string;
}

// ... (interfaces remain)
interface Project {
    id: number | string;
    title: string;
    // ...
    description: string;
    category: string;
    status: string;
    budgetMin?: number;
    budgetMax?: number;
    deadline?: string;
    timeline?: string;
    isUrgent?: boolean;
    paymentType?: string;
    experienceLevel?: string;
    projectDuration?: string;
    weeklyCommitment?: string;
    province?: string;
    projectCity?: string;
    cityName?: string;
    publishedAt?: string;
    createdAt?: string;
    skills?: string;
    // New fields
    requirements?: string;
    specialRequirements?: string;
    attachments?: string;
    visibility?: string;
    screeningQuestions?: string;
    qualifications?: string;
    isPrivate?: boolean;
    // New fields
    projectType?: string;
    freelancerCount?: string;
    progressReportFrequency?: string;
    client?: {
        id: number;
        fullName: string;
        username: string;
        profileImage?: string;
        createdAt?: string;
        isEmailVerified?: boolean;
        isPhoneVerified?: boolean;
    };
    clientId?: number;
    clientName?: string;
    clientImage?: string;
    contractorId?: number;
    proposalCount?: number;
    percentComplete?: number;
    escrowId?: string;
    viewCount?: number;
}

interface Proposal {
    id: string | number;
    contractorId?: string | number;
    contractorName?: string;
    contractorUsername?: string;
    contractor?: {
        id: number;
        fullName?: string;
        username: string;
        profileImage?: string;
        receivedRatings?: { score: number }[];
    };
    proposedPrice: number;
    proposedTimeline: string;
    description?: string;
    coverLetter?: string;
    status: string;
    submittedAt?: string;
}

interface ProgressReport {
    id: number;
    title: string;
    content: string;
    percentComplete: number;
    attachments: string;
    createdAt: string;
    reportType?: string;
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user, isClient, isContractor, isAuthenticated } = useAuth();
    const isAdmin = user?.userType === 'ADMIN';
    const router = useRouter();
    const viewTracked = useRef(false);

    const [project, setProject] = useState<Project | null>(null);
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [proposalData, setProposalData] = useState({ proposedPrice: '', proposedTimeline: '', coverLetter: '' });
    const [submitting, setSubmitting] = useState(false);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [reviewSubmitting, setReviewSubmitting] = useState(false);

    const searchParams = useSearchParams();
    const [progressReports, setProgressReports] = useState<ProgressReport[]>([]);

    useEffect(() => {
        if (project?.id) {
            get<ServiceResponse<ProgressReport>>(`/projects/${project.id}/reports`)
                .then(res => {
                    if (res && res.data) {
                        setProgressReports(Array.isArray(res.data) ? res.data : []);
                    }
                })
                .catch(err => console.error('Failed to load reports', err));
        }
    }, [project?.id]);

    useEffect(() => {
        const tab = searchParams.get('tab');
        const action = searchParams.get('action');

        if (tab === 'progress') {
            const el = document.getElementById('progress-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
    }, [searchParams]);





    {/* Guest CTA */ }
    const durationMaps: Record<string, string> = {
        LESS_THAN_1_DAY: 'کمتر از ۱ روز',
        LESS_THAN_1_WEEK: 'کمتر از ۱ هفته',
        LESS_THAN_1_MONTH: 'کمتر از ۱ ماه',
        ONE_TO_INVALID: '۱ تا ۳ ماه',
        ONE_TO_THREE_MONTHS: '۱ تا ۳ ماه',
        THREE_TO_SIX_MONTHS: '۳ تا ۶ ماه',
        MORE_THAN_6_MONTHS: 'بیشتر از ۶ ماه',
        MORE_THAN_SIX_MONTHS: 'بیشتر از ۶ ماه'
    };

    const paymentTypeMaps: Record<string, string> = {
        FIXED_PRICE: 'قیمت ثابت',
        FIXED: 'قیمت ثابت',
        HOURLY: 'ساعتی',
        NEGOTIABLE: 'توافقی'
    };

    const experienceLevelMaps: Record<string, string> = {
        ENTRY: 'تازه کار',
        INTERMEDIATE: 'متوسط',
        EXPERT: 'حرفه ای'
    };

    const weeklyCommitmentMaps: Record<string, string> = {
        LESS_THAN_10_HOURS: 'کمتر از ۱۰ ساعت',
        LESS_THAN_10: 'کمتر از ۱۰ ساعت',
        TEN_TO_TWENTY: '۱۰ تا ۲۰ ساعت',
        TEN_TO_TWENTY_HOURS: '۱۰ تا ۲۰ ساعت',
        TWENTY_TO_THIRTY: '۲۰ تا ۳۰ ساعت',
        TWENTY_TO_THIRTY_HOURS: '۲۰ تا ۳۰ ساعت',
        LESS_THAN_30_HOURS: 'کمتر از ۳۰ ساعت در هفته',
        MORE_THAN_30_HOURS: 'بیشتر از ۳۰ ساعت در هفته',
        FULL_TIME: 'تمام وقت'
    };

    const visibilityMaps: Record<string, string> = {
        PUBLIC: 'عمومی',
        PLATFORM_USERS_ONLY: 'فقط کاربران ۲۲۰',
        REGISTERED_ONLY: 'فقط کاربران ۲۲۰',
        INVITED_ONLY: 'فقط دعوت شده‌ها',
        INVITE_ONLY: 'فقط دعوت شده‌ها',
        PRIVATE: 'خصوصی'
    };

    const projectTypeNames: Record<string, string> = {
        ONE_TIME: 'پروژه یکباره',
        ONGOING: 'کار مداوم',
        NOT_SURE: 'هنوز مطمئن نیستم'
    };

    const freelancerCountNames: Record<string, string> = {
        ONE: 'یک نفر',
        MULTIPLE: 'چند نفر'
    };

    const progressReportFrequencyNames: Record<string, string> = {
        DAILY: 'روزانه',
        WEEKLY: 'هفتگی',
        MONTHLY: 'ماهانه'
    };
    // Translation Maps
    const categoryNames: Record<string, string> = {
        WIRING: 'سیم‌کشی ساختمان',
        PANEL_INSTALLATION: 'نصب تابلو برق',
        INDUSTRIAL: 'برق صنعتی',
        LIGHTING: 'روشنایی و نورپردازی',
        FIRE_ALARM: 'سیستم‌های اعلام حریق',
        CCTV: 'دوربین مداربسته',
        INTERCOM: 'اینترکام و درب‌بازکن',
        ELEVATOR: 'برق آسانسور',
        UPS_BACKUP: 'UPS و برق اضطراری',
        SMART_HOME: 'سیستم‌های هوشمند',
        ELECTRICAL_INSTALLATION: 'نصب تاسیسات برقی',
        ELECTRICAL_DESIGN: 'طراحی سیستم‌های برقی',
        REPAIR_MAINTENANCE: 'تعمیر و نگهداری',
        CONSULTING: 'مشاوره',
        LIGHTING_SYSTEMS: 'سیستم‌های روشنایی',
        ELECTRICAL_PANELS: 'تابلوهای برق',
        COOLING: 'نصب کولر و اسپلیت',
        APPLIANCES: 'تعمیر لوازم خانگی',
        AUTO_ELECTRIC: 'برق خودرو',
        SOLAR: 'انرژی خورشیدی',
        EARTHING: 'ارتینگ و صاعقه‌گیر',
        DESIGN: 'طراحی نقشه برق',
        INSPECTION: 'بازرسی و تست برق',
        MOTOR_ROOM: 'برق موتورخانه',
        MAINTENANCE: 'تعمیر و نگهداری',
        PLC: 'PLC و اتوماسیون',
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await get<any>(`/projects/${id}`); // Keep any for flexibility as structure varies

                let projectData: Project | null = null;
                if (response) {
                    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
                        projectData = response.data[0];
                    } else if (response.id) {
                        projectData = response;
                    } else if (response.data && response.data.id) {
                        projectData = response.data;
                    }
                }

                if (projectData && projectData.id) {
                    setProject(projectData);

                    if (!viewTracked.current) {
                        const viewedProjects = JSON.parse(localStorage.getItem('viewedProjects') || '{}');
                        if (!viewedProjects[id]) {
                            viewedProjects[id] = Date.now();
                            localStorage.setItem('viewedProjects', JSON.stringify(viewedProjects));
                        }
                        viewTracked.current = true;
                    }
                } else {
                    setError('پروژه یافت نشد');
                }

                if (isAuthenticated) {
                    try {
                        const proposalsRes = await get<{ content: Proposal[] } | { data: any[] }>(`/projects/${id}/proposals`);
                        if ((proposalsRes as any)?.content) {
                            setProposals((proposalsRes as any).content);
                        } else if ((proposalsRes as any)?.data && Array.isArray((proposalsRes as any).data)) {
                            setProposals((proposalsRes as any).data);
                        }
                    } catch {
                        console.log('Could not load proposals');
                    }
                }
            } catch (err: unknown) {
                const errorMsg = (err as any)?.message || (err as any)?.toString() || 'خطا در بارگذاری اطلاعات پروژه';
                // Suppress console error for 403 Forbidden or Expected errors
                if ((err as any)?.status === 403 || errorMsg.includes('403') || errorMsg.includes('وارد سیستم شوید')) {
                    // Do not log to console
                } else {
                    console.error('Error loading project:', err);
                }
                if ((err as any)?.status === 403 || errorMsg.includes('403') || errorMsg.includes('Access denied')) {
                    setError('شما مجوز دسترسی به این پروژه را ندارید. ممکن است پروژه خصوصی باشد یا شما وارد نشده باشید.');
                } else {
                    setError(errorMsg.includes('404') ? 'پروژه یافت نشد' : errorMsg);
                }
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id, isAuthenticated]);

    const handleSubmitProposal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isAuthenticated) return router.push('/login');
        setSubmitting(true);
        try {
            const amount = Number(proposalData.proposedPrice.replace(/,/g, ''));
            const payload = {
                proposedPrice: amount,
                proposedTimeline: proposalData.proposedTimeline,
                coverLetter: proposalData.coverLetter
            };

            await post(`/projects/${id}/proposals`, payload);
            alert('پیشنهاد شما با موفقیت ثبت شد');
            window.location.reload();
        } catch (err) {
            console.error('Failed to submit proposal:', err);
            alert('خطا در ثبت پیشنهاد');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSelectProposal = async (proposalId: string) => {
        setActionLoading(proposalId);
        try {
            await post(`/projects/${id}/proposals/${proposalId}/accept`);
            router.push('/messages');
        } catch (err: unknown) {
            const errorObject = err as any;
            const msg = errorObject.response?.data?.message || errorObject.message || 'خطا در قبول پیشنهاد';
            alert(`خطا: ${msg}`);
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteProject = async () => {
        setActionLoading('delete');
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/projects/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            router.push('/dashboard');
        } catch (err) {
            alert('خطا در حذف پروژه');
        } finally {
            setActionLoading(null);
            setShowDeleteConfirm(false);
        }
    };

    const handleCancelProject = async () => {
        setActionLoading('cancel');
        try {
            await post(`/projects/${id}/cancel`, { reason: cancelReason });
            alert('پروژه با موفقیت لغو شد');
            window.location.reload();
        } catch (err) {
            alert('خطا در لغو پروژه');
        } finally {
            setActionLoading(null);
            setShowCancelConfirm(false);
        }
    };

    const handleCompleteProject = async () => {
        setActionLoading('complete');
        try {
            await post(`/projects/${id}/complete`, {});
            setShowCompleteConfirm(false);
            setShowReviewModal(true); // Open review modal immediately after completion
        } catch (err) {
            alert('خطا در تکمیل پروژه');
        } finally {
            setActionLoading(null);
        }
    };

    const handleSubmitReview = async () => {
        setReviewSubmitting(true);
        try {
            await post(`/projects/${id}/reviews`, {
                rating: reviewData.rating,
                comment: reviewData.comment,
                targetUserId: project?.contractorId // Client reviewing Contractor
            });
            alert('نظر شما با موفقیت ثبت شد');
            setShowReviewModal(false);
            window.location.reload();
        } catch (err) {
            alert('خطا در ثبت نظر');
        } finally {
            setReviewSubmitting(false);
        }
    };

    const handleDownload = async (url: string, filename: string) => {
        try {
            // Check if it's a full URL or relative path
            if (url.startsWith('http')) {
                window.open(url, '_blank');
                return;
            }

            // It's likely a secure file needing token
            const token = localStorage.getItem('token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/files/download/${filename}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const downloadUrl = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
            } else {
                alert('خطا در دانلود فایل: دسترسی غیرمجاز');
            }
        } catch (e) {
            console.error('Download failed', e);
            alert('خطا در دانلود فایل');
        }
    };

    const getRelativeTime = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        if (hours < 1) return 'لحظاتی پیش';
        if (hours < 24) return `${hours} ساعت پیش`;
        if (days === 0) return 'امروز';
        if (days === 1) return 'دیروز';
        return `${days} روز پیش`;
    };

    if (loading) return <div className="flex items-center justify-center py-20"><LoadingSpinner size="lg" /></div>;
    if (error || !project) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{error || 'پروژه یافت نشد'}</h2>
                    <Button onClick={() => router.push('/projects')}>بازگشت به پروژه‌ها</Button>
                </div>
            </div>
        );
    }

    const skillsList = project.skills && typeof project.skills === 'string' ? JSON.parse(project.skills) : [];
    const clientJoinDate = project.client?.createdAt || '2025-01-01';

    return (
        <div className="min-h-screen bg-white" dir="rtl">
            {/* Invitation Banner */}
            {isContractor && project.isPrivate && project.status === 'OPEN' && (
                <div className="bg-blue-50 border-b border-blue-100 p-4">
                    <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span><svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg></span>
                            <div>
                                <p className="font-bold text-blue-900">شما به این پروژه دعوت شده‌اید</p>
                                <p className="text-sm text-blue-700">کارفرما شما را برای انجام این پروژه انتخاب کرده است.</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                    if (confirm('آیا از رد این دعوت اطمینان دارید؟')) {
                                        // In a real app we'd call an API to reject
                                        alert('دعوت رد شد');
                                        router.push('/dashboard');
                                    }
                                }}
                            >
                                رد دعوت
                            </Button>
                            <Button
                                variant="success"
                                size="sm"
                                onClick={() => {
                                    const el = document.getElementById('proposal-form');
                                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                                    else alert('لطفاً فرم ارسال پیشنهاد را تکمیل کنید');
                                }}
                            >
                                قبول و ارسال پیشنهاد
                            </Button>
                        </div>
                    </div>
                </div>
            )}
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header Section - Full Width */}
                <div className="border-b pb-6 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">{project.title}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span className="text-blue-600 font-medium">
                            {categoryNames[project.category] || project.category}
                        </span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span>{getRelativeTime(project.createdAt || project.publishedAt)} منتشر شده</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <div className="flex items-center gap-1">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            {project.province || 'ایران'}، {project.projectCity || project.cityName || 'سراسر کشور'}
                        </div>
                    </div>
                </div>

                {/* 2-Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Main Content (3 cols) */}
                    <div className="lg:col-span-3 space-y-8">
                        <div>
                            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-base">
                                {project.description}
                            </p>
                        </div>

                        {/* Details Grid - Upwork Style */}
                        <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-gray-200">
                                <div className="flex gap-3 p-4">
                                    <div className="mt-0.5"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                                    <div>
                                        <p className="font-semibold text-gray-900 mb-0.5">
                                            {formatBudget(project.budgetMin, project.budgetMax)}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {paymentTypeMaps[project.paymentType || ''] || project.paymentType || 'قیمت ثابت'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-3 p-4">
                                    <div className="mt-0.5"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg></div>
                                    <div>
                                        <p className="font-semibold text-gray-900 mb-0.5">
                                            {experienceLevelMaps[project.experienceLevel || ''] || project.experienceLevel || 'متوسط'}
                                        </p>
                                        <p className="text-xs text-gray-500">سطح تجربه</p>
                                    </div>
                                </div>
                                <div className="flex gap-3 p-4">
                                    <div className="mt-0.5"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                                    <div>
                                        <p className="font-semibold text-gray-900 mb-0.5">
                                            {durationMaps[project.projectDuration || ''] || project.projectDuration || 'نامشخص'}
                                        </p>
                                        <p className="text-xs text-gray-500">مدت زمان پروژه</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {skillsList.length > 0 && (
                            <div>
                                <h3 className="font-bold text-lg mb-4">مهارت‌ها و تخصص‌ها</h3>
                                <div className="flex flex-wrap gap-2">
                                    {skillsList.map((skill: string, idx: number) => (
                                        <span key={idx} className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm hover:bg-gray-200 transition-colors cursor-default">
                                            {categoryNames[skill] || skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Requirements Section */}
                        {project.requirements && (
                            <div className="border-t pt-6">
                                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                                    نیازمندی‌های پروژه
                                </h3>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{project.requirements}</p>
                                </div>
                            </div>
                        )}

                        {/* Special Requirements */}
                        {project.specialRequirements && (
                            <div className="border-t pt-6">
                                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                    نیازمندی‌های خاص
                                </h3>
                                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{project.specialRequirements}</p>
                                </div>
                            </div>
                        )}

                        {/* Qualifications (Text/Tags) */}
                        {project.qualifications && (
                            <div className="border-t pt-6">
                                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                                    صلاحیت‌های مورد نیاز
                                </h3>
                                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                                    {(() => {
                                        try {
                                            const tags = JSON.parse(project.qualifications);
                                            if (Array.isArray(tags) && tags.length > 0) {
                                                return (
                                                    <div className="flex flex-wrap gap-2">
                                                        {tags.map((tag: string, idx: number) => (
                                                            <span key={idx} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                );
                                            }
                                            return <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{project.qualifications}</p>;
                                        } catch {
                                            return <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{project.qualifications}</p>;
                                        }
                                    })()}
                                </div>
                            </div>
                        )}



                        {/* Attachments */}
                        {project.attachments && (() => {
                            try {
                                const attachmentList = JSON.parse(project.attachments);
                                return (
                                    <div className="border-t pt-6">
                                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                            فایل‌های ضمیمه و مدارک
                                        </h3>
                                        <div className="flex flex-col gap-2">
                                            {attachmentList.map((url: string, idx: number) => (
                                                <a
                                                    key={idx}
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors group"
                                                >
                                                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-medium text-gray-700 text-sm dir-ltr text-right truncate">
                                                            {url.split('/').pop() || `File ${idx + 1}`}
                                                        </p>
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleDownload(url, url.split('/').pop() || 'file');
                                                            }}
                                                            className="text-xs text-green-600 mt-1 hover:underline text-right block w-full"
                                                        >
                                                            برای دانلود کلیک کنید
                                                        </button>
                                                    </div>
                                                    <div>
                                                        <svg className="w-5 h-5 text-gray-400 group-hover:text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                        </svg>
                                                    </div>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                );

                            } catch (e) {
                                console.error("Error parsing attachments", e);
                            }
                            return null;
                        })()}


                        {/* Screening Questions */}
                        {project.screeningQuestions && (() => {
                            try {
                                const questions = JSON.parse(project.screeningQuestions);
                                if (questions.length > 0) {
                                    return (
                                        <div className="border-t pt-6">
                                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                سوالات غربالگری
                                            </h3>
                                            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                                                <p className="text-sm text-purple-700 mb-3">پیمانکاران باید به این سوالات در پیشنهاد خود پاسخ دهند:</p>
                                                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                                                    {questions.map((q: string, idx: number) => (
                                                        <li key={idx}>{q}</li>
                                                    ))}
                                                </ol>
                                            </div>
                                        </div>
                                    );
                                }
                                return null;
                            } catch {
                                return null;
                            }
                        })()}

                        {/* Additional Project Info - Upwork Style Connected Grid */}
                        {(project.visibility || project.weeklyCommitment || project.projectType || project.freelancerCount) && (
                            <div className="border-t pt-6">
                                <h3 className="font-bold text-lg mb-4">اطلاعات تکمیلی</h3>
                                <div className="border border-gray-200 rounded-xl overflow-hidden">
                                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-x-reverse divide-y md:divide-y-0 divide-gray-200">
                                        {project.visibility && (
                                            <div className="p-4 text-center">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></div>
                                                <p className="text-xs text-gray-500">نمایش</p>
                                                <p className="font-medium text-gray-900 text-sm">{visibilityMaps[project.visibility] || project.visibility}</p>
                                            </div>
                                        )}
                                        {project.weeklyCommitment && (
                                            <div className="p-4 text-center">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                                                <p className="text-xs text-gray-500">تعهد هفتگی</p>
                                                <p className="font-medium text-gray-900 text-sm">{weeklyCommitmentMaps[project.weeklyCommitment] || project.weeklyCommitment}</p>
                                            </div>
                                        )}
                                        {project.isPrivate && (
                                            <div className="p-4 text-center">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg></div>
                                                <p className="text-xs text-gray-500">نوع</p>
                                                <p className="font-medium text-gray-900 text-sm">خصوصی</p>
                                            </div>
                                        )}
                                        {project.isUrgent && (
                                            <div className="p-4 text-center bg-red-50">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg></div>
                                                <p className="text-xs text-red-500">فوریت</p>
                                                <p className="font-medium text-red-600 text-sm">فوری</p>
                                            </div>
                                        )}
                                        {project.projectType && (
                                            <div className="p-4 text-center">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg></div>
                                                <p className="text-xs text-gray-500">نوع پروژه</p>
                                                <p className="font-medium text-gray-900 text-sm">{projectTypeNames[project.projectType] || project.projectType}</p>
                                            </div>
                                        )}
                                        {project.freelancerCount && (
                                            <div className="p-4 text-center">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg></div>
                                                <p className="text-xs text-gray-500">تعداد نیرو</p>
                                                <p className="font-medium text-gray-900 text-sm">{freelancerCountNames[project.freelancerCount] || project.freelancerCount}</p>
                                            </div>
                                        )}
                                        {project.progressReportFrequency && (
                                            <div className="p-4 text-center">
                                                <div className="flex justify-center mb-2"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg></div>
                                                <p className="text-xs text-gray-500">گزارش پیشرفت</p>
                                                <p className="font-medium text-gray-900 text-sm">{progressReportFrequencyNames[project.progressReportFrequency] || project.progressReportFrequency}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Freelancer.com Style Bidding Section */}
                        {/* Freelancer.com Style Bidding Section (Contractor Only) */}
                        {isAuthenticated && isContractor && !isClient && project.status === 'OPEN' && (
                            <div className="bg-white border-2 border-green-500/20 rounded-xl overflow-hidden shadow-sm mt-8">
                                <div className="bg-gradient-to-r from-green-50 to-white px-6 py-4 border-b border-green-100 flex justify-between items-center">
                                    <h3 className="font-bold text-lg text-gray-900">ثبت پیشنهاد بر روی این پروژه</h3>
                                    <span className="text-xs font-mono bg-green-100 text-green-700 px-2 py-1 rounded">باز</span>
                                </div>
                                <div className="p-6">
                                    <form onSubmit={handleSubmitProposal} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">مبلغ پیشنهادی (تومان)</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        className="w-full px-4 py-3 pl-16 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-lg text-left" dir="ltr"
                                                        placeholder="0"
                                                        value={proposalData.proposedPrice}
                                                        onChange={(e) => {
                                                            const val = e.target.value.replace(/,/g, '').replace(/\D/g, '');
                                                            setProposalData({ ...proposalData, proposedPrice: val ? parseInt(val).toLocaleString() : '' });
                                                        }}
                                                        required
                                                    />
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none font-medium">تومان</span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">زمان تحویل</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-lg text-left" dir="auto"
                                                        placeholder="مثلاً ۱۰ روز"
                                                        value={proposalData.proposedTimeline}
                                                        onChange={(e) => setProposalData({ ...proposalData, proposedTimeline: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">توضیحات پیشنهاد</label>
                                            <textarea
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none min-h-[120px]"
                                                placeholder="چرا شما بهترین گزینه برای این پروژه هستید؟ برنامه زمانبندی و روش انجام کار را توضیح دهید."
                                                value={proposalData.coverLetter}
                                                onChange={(e) => setProposalData({ ...proposalData, coverLetter: e.target.value })}
                                                required
                                            ></textarea>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            <div className="text-sm text-gray-500">
                                                با ارسال پیشنهاد، شما شرایط و قوانین سایت را می‌پذیرید.
                                            </div>
                                            <Button type="submit" loading={submitting} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg shadow-lg hover:shadow-xl transition-all">
                                                ارسال پیشنهاد
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Guest CTA */}
                        {!isAuthenticated && project.status === 'OPEN' && (
                            <div className="bg-white border border-gray-200 rounded-xl p-8 text-center mt-8">
                                <h3 className="text-xl font-bold mb-4">برای ثبت پیشنهاد وارد شوید</h3>
                                <p className="text-gray-600 mb-6">پیمانکاران محترم برای مشاهده جزئیات بیشتر و ثبت پیشنهاد لطفا وارد حساب کاربری خود شوید.</p>
                                <div className="flex justify-center gap-4">
                                    <Button onClick={() => router.push('/login')} variant="primary" size="lg">ورود به حساب</Button>
                                    <Button onClick={() => router.push('/register')} variant="secondary" size="lg">ثبت نام</Button>
                                </div>
                            </div>
                        )}

                        {/* Proposals List */}
                        {proposals.length > 0 && (isClient || isContractor) && (
                            <div className="mt-12">
                                <h3 className="font-bold text-lg mb-6">پیشنهادات ({proposals.length})</h3>
                                <div className="space-y-4">
                                    {/* Sort proposals: Accepted first, then Mine, then others */}
                                    {[...proposals].sort((a, b) => {
                                        const isAcceptedA = a.status === 'ACCEPTED';
                                        const isAcceptedB = b.status === 'ACCEPTED';
                                        if (isAcceptedA && !isAcceptedB) return -1;
                                        if (!isAcceptedA && isAcceptedB) return 1;

                                        const isMineA = user && (String(a.contractor?.id) === String(user.id) || String(a.contractorId) === String(user.id));
                                        const isMineB = user && (String(b.contractor?.id) === String(user.id) || String(b.contractorId) === String(user.id));
                                        if (isMineA && !isMineB) return -1;
                                        if (!isMineA && isMineB) return 1;
                                        return 0;
                                    }).map((proposal) => {
                                        // Prioritize Username, fallback to Name
                                        const displayName = proposal.contractor?.username || proposal.contractorName || 'کاربر ناشناس';

                                        // Use correct fields from Entity
                                        const price = proposal.proposedPrice ? Number(proposal.proposedPrice) : 0;
                                        const timeline = proposal.proposedTimeline || 'زمان توافقی';

                                        const isAccepted = proposal.status === 'ACCEPTED';
                                        const isMine = user && (String(proposal.contractor?.id) === String(user.id) || String(proposal.contractorId) === String(user.id));

                                        return (
                                            <div key={proposal.id} className={`border rounded-xl p-6 hover:shadow-md transition-shadow bg-white ${isAccepted ? 'border-2 border-blue-500 relative bg-blue-50/30' : ''} ${isMine ? 'border-2 border-blue-500 relative shadow-lg' : ''}`}>
                                                {isAccepted && (
                                                    <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs px-3 py-1 rounded-bl-xl rounded-tr-lg font-bold z-10">
                                                        <span className="inline-flex items-center gap-1"><svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> پذیرفته شده</span>
                                                    </div>
                                                )}
                                                {isMine && !isAccepted && (
                                                    <div className="absolute top-0 left-0 bg-blue-500 text-white text-xs px-3 py-1 rounded-br-xl rounded-tl-lg font-bold z-10">
                                                        پیشنهاد شما
                                                    </div>
                                                )}

                                                <div className="flex flex-col md:flex-row gap-4 justify-between mt-2">
                                                    <div className="flex gap-4">
                                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center text-lg font-bold text-blue-600 uppercase">
                                                            {displayName[0]}
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-gray-900 dir-ltr text-right flex items-center gap-2">
                                                                {displayName}
                                                                {isMine && <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">(شما)</span>}
                                                            </h4>
                                                            <div className="text-sm text-gray-500 mt-1">{getRelativeTime(proposal.submittedAt)}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-left">
                                                        <div className="font-bold text-lg text-gray-900">
                                                            {price > 0 ? `${price.toLocaleString()} تومان` : 'قیمت توافقی'}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {timeline}
                                                        </div>
                                                    </div>
                                                </div>
                                                {/* Quote request: "Loop blue border... and title (Your Proposal)... and first" */}

                                                {/* Actions */}
                                                {isClient && project.client?.id === user?.id && project.status === 'OPEN' && !isAccepted && (
                                                    <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-gray-100">
                                                        <Button
                                                            onClick={(e) => { e.stopPropagation(); handleSelectProposal(String(proposal.id)); }}
                                                            loading={actionLoading === String(proposal.id)}
                                                            className="bg-green-600 hover:bg-green-700 text-white text-sm"
                                                        >
                                                            قبول پیشنهاد
                                                        </Button>
                                                        <Button variant="secondary" className="text-sm text-gray-500 hover:text-gray-700">
                                                            چت با پیمانکار
                                                        </Button>
                                                    </div>
                                                )}

                                                {isAccepted && (
                                                    <div className="mt-4 pt-4 border-t border-blue-200">
                                                        <div className="flex items-center gap-2 text-blue-700 font-medium text-sm border border-blue-200 rounded-lg p-3 bg-blue-50">
                                                            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                                                            این پیمانکار برای پروژه انتخاب شده است!
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Client Info */}
                        <div className="border rounded-xl p-6 bg-white shadow-sm">
                            <h3 className="font-bold text-gray-900 mb-4 text-lg">درباره کارفرما</h3>
                            <div className="space-y-3">
                                {/* Email Verification Status */}
                                <div className={`flex items-center gap-2 ${project.client?.isEmailVerified ? 'text-green-600' : 'text-gray-400'}`}>
                                    {project.client?.isEmailVerified ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    )}
                                    <span className="font-medium">{project.client?.isEmailVerified ? 'ایمیل تایید شده' : 'ایمیل تایید نشده'}</span>
                                </div>
                                {/* Phone Verification Status */}
                                <div className={`flex items-center gap-2 ${project.client?.isPhoneVerified ? 'text-green-600' : 'text-gray-400'}`}>
                                    {project.client?.isPhoneVerified ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    )}
                                    <span className="font-medium">{project.client?.isPhoneVerified ? 'موبایل تایید شده' : 'موبایل تایید نشده'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                    <span>{project.province || 'ایران'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    <span>عضویت: {new Date(clientJoinDate).toLocaleDateString('fa-IR')}</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Link copy */}
                        <div className="border rounded-xl p-6 bg-white shadow-sm">
                            <h3 className="font-bold text-gray-900 mb-4 text-lg">لینک اشتراک</h3>
                            <div className="flex gap-2">
                                <input type="text" readOnly value={typeof window !== 'undefined' ? window.location.href : ''} className="bg-gray-100 rounded px-3 py-2 text-sm w-full outline-none text-gray-500 dir-ltr" />
                                <button onClick={() => { navigator.clipboard.writeText(window.location.href); alert('کپی شد'); }} className="bg-gray-200 hover:bg-gray-300 rounded px-3 transition-colors flex items-center justify-center"><svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg></button>
                            </div>
                        </div>

                        {/* Owner Actions */}
                        {isClient && project.clientId === user?.id && (
                            <div className="space-y-3">
                                <Button fullWidth variant="danger" onClick={() => setShowDeleteConfirm(true)}>حذف پروژه</Button>
                            </div>
                        )}

                        {/* Project Actions for Client (Cancel/Complete) */}
                        {isClient && project.clientId === user?.id && project.status === 'IN_PROGRESS' && (
                            <div className="space-y-3 mt-4">
                                <Button fullWidth variant="success" onClick={() => setShowCompleteConfirm(true)}>
                                    <span className="flex items-center justify-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>تکمیل پروژه</span>
                                </Button>
                                <Button fullWidth variant="danger" onClick={() => setShowCancelConfirm(true)}>
                                    <span className="flex items-center justify-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>لغو پروژه</span>
                                </Button>
                            </div>
                        )}

                        {/* Project Actions for Contractor (Cancel) */}
                        {isContractor && project.contractorId === user?.id && project.status === 'IN_PROGRESS' && (
                            <div className="space-y-3 mt-4">
                                <Button fullWidth variant="primary" onClick={() => router.push(`/projects/${project.id}/report`)}>
                                    <span className="flex items-center justify-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>ثبت گزارش پیشرفت</span>
                                </Button>
                                <Button fullWidth variant="danger" onClick={() => setShowCancelConfirm(true)}>
                                    <span className="flex items-center justify-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>درخواست لغو پروژه</span>
                                </Button>
                            </div>
                        )}
                    </div>
                </div >

                {/* Progress Reports Section - Only visible to project owner, accepted contractor, and admin */}
                {(isAuthenticated && (
                    (project.clientId && String(project.clientId) === String(user?.id)) ||
                    (project.client?.id && String(project.client.id) === String(user?.id)) ||
                    (project.contractorId && String(project.contractorId) === String(user?.id)) ||
                    isAdmin
                )) ? (
                    <div id="progress-section" className="mt-12 border-t pt-8">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-xl text-gray-900 mb-1">گزارش‌های پیشرفت پروژه</h3>
                                <div className="text-sm text-gray-500">
                                    تناوب گزارش‌دهی: <span className="font-medium text-gray-700">{progressReportFrequencyNames[project.progressReportFrequency || 'WEEKLY'] || 'هفتگی'}</span>
                                </div>
                            </div>

                            {(isContractor && project.contractorId === user?.id && project.status === 'IN_PROGRESS') && (
                                <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 shadow-md transition-all"
                                    onClick={() => router.push(`/projects/${project.id}/report`)}
                                >
                                    + ثبت گزارش جدید
                                </Button>
                            )}
                        </div>

                        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                            <div className="space-y-6">
                                {progressReports.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                                        هنوز گزارشی ثبت نشده است.
                                    </div>
                                ) : (
                                    progressReports.map((report, idx) => (
                                        <div key={report.id} className="relative pl-4 border-r-2 border-green-500 mr-2 pr-6">
                                            <div className="absolute top-0 -right-[7px] w-3 h-3 rounded-full border-2 border-white ring-1 bg-green-500 ring-green-200"></div>
                                            <div className="rounded-xl p-5 border bg-white border-gray-200 shadow-sm">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <div className="flex flex-col gap-1 mb-1">
                                                            <h4 className="font-bold text-gray-900 text-lg">{report.title}</h4>
                                                            <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                                                                <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                                {new Date(report.createdAt).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold whitespace-nowrap">
                                                        {report.percentComplete}% پیشرفت
                                                    </div>
                                                </div>
                                                <p className="text-gray-700 whitespace-pre-wrap text-sm mb-4 leading-relaxed">{report.content}</p>

                                                {/* Attachments Section - Image Preview Grid */}
                                                {report.attachments && (() => {
                                                    try {
                                                        const files = typeof report.attachments === 'string' ? JSON.parse(report.attachments) : report.attachments;
                                                        if (Array.isArray(files) && files.length > 0) {
                                                            const imageExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'];
                                                            const imageFiles = files.filter((f: string) => {
                                                                const ext = f.split('.').pop()?.toLowerCase() || '';
                                                                return imageExts.includes(ext);
                                                            });
                                                            const otherFiles = files.filter((f: string) => {
                                                                const ext = f.split('.').pop()?.toLowerCase() || '';
                                                                return !imageExts.includes(ext);
                                                            });
                                                            return (
                                                                <div className="mt-4 pt-3 border-t border-gray-100">
                                                                    <p className="text-xs text-gray-500 mb-2 font-bold">فایل‌های ضمیمه:</p>
                                                                    {/* Image Preview Grid */}
                                                                    {imageFiles.length > 0 && (
                                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                                                                            {imageFiles.map((file: string, i: number) => (
                                                                                <a key={i} href={file} target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-xl border border-gray-200 hover:border-green-400 transition-all hover:shadow-md aspect-square">
                                                                                    <img src={file} alt={`پیش‌نمایش ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                                                                        <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                                                                                    </div>
                                                                                </a>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                    {/* Non-image files */}
                                                                    {otherFiles.length > 0 && (
                                                                        <div className="flex flex-col gap-2">
                                                                            {otherFiles.map((file: string, i: number) => {
                                                                                const fileName = file.split('/').pop() || `فایل ${i + 1}`;
                                                                                return (
                                                                                    <a key={i} href={file} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-200 transition-colors group">
                                                                                        <div className="flex items-center gap-3 overflow-hidden">
                                                                                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                                                                            <span className="text-sm font-medium text-gray-700 truncate dir-ltr">{fileName}</span>
                                                                                        </div>
                                                                                        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 group-hover:bg-green-600 group-hover:text-white group-hover:border-green-600 transition-all font-medium whitespace-nowrap">
                                                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                                                                            دانلود
                                                                                        </div>
                                                                                    </a>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        }
                                                    } catch (e) { return null; }
                                                })()}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mt-12 border-t pt-8 text-center text-gray-500">
                        {isAuthenticated ? (
                            <p>گزارش‌های پیشرفت پروژه فقط برای کارفرما و پیمانکار قابل مشاهده است.</p>
                        ) : (
                            <div className="bg-gray-50 rounded-xl p-8 border border-gray-200">
                                <h3 className="text-lg font-bold text-gray-900 mb-2">مشاهده گزارشات پیشرفت</h3>
                                <p className="mb-6 text-gray-600">برای مشاهده جزئیات پیشرفت پروژه و ثبت درخواست باید وارد حساب کاربری خود شوید</p>
                                <div className="flex justify-center gap-4">
                                    <Button onClick={() => router.push('/login')} variant="primary" className="px-8">ورود به حساب</Button>
                                    <Button onClick={() => router.push('/register')} variant="secondary" className="px-8 bg-white border border-gray-200">ثبت نام</Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Modals */}
                <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="حذف پروژه">
                    <div className="text-center py-4">
                        <p className="mb-4">آیا مطمئن هستید؟</p>
                        <div className="flex gap-2 justify-center">
                            <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>خیر</Button>
                            <Button variant="danger" onClick={handleDeleteProject}>بله، حذف</Button>
                        </div>
                    </div>
                </Modal>

                <Modal isOpen={showCancelConfirm} onClose={() => setShowCancelConfirm(false)} title="لغو پروژه">
                    <div className="p-4">
                        <p className="mb-4 text-gray-700">آیا مطمئن هستید که می‌خواهید پروژه را لغو کنید؟ لطفاً دلیل لغو را وارد کنید:</p>
                        <textarea
                            className="w-full border rounded p-2 mb-4"
                            rows={3}
                            placeholder="دلیل لغو..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                        />
                        <div className="flex gap-2 justify-end">
                            <Button variant="ghost" onClick={() => setShowCancelConfirm(false)}>انصراف</Button>
                            <Button variant="danger" disabled={!cancelReason.trim()} onClick={handleCancelProject}>تایید و لغو</Button>
                        </div>
                    </div>
                </Modal>

                <Modal isOpen={showCompleteConfirm} onClose={() => setShowCompleteConfirm(false)} title="تکمیل پروژه">
                    <div className="text-center py-4">
                        <p className="mb-4">آیا از تکمیل پروژه و آزادسازی وجه اطمینان دارید؟</p>
                        <div className="flex gap-2 justify-center">
                            <Button variant="ghost" onClick={() => setShowCompleteConfirm(false)}>خیر</Button>
                            <Button variant="success" onClick={handleCompleteProject}>بله، تکمیل و پرداخت</Button>
                        </div>
                    </div>
                </Modal>

                {/* Review Modal */}
                <Modal isOpen={showReviewModal} onClose={() => setShowReviewModal(false)} title="ثبت نظر">
                    <div className="p-6">
                        <p className="mb-4 text-center font-medium">لطفاً نظر خود را در مورد عملکرد پیمانکار ثبت کنید</p>

                        <div className="flex justify-center gap-2 mb-6" dir="ltr">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewData({ ...reviewData, rating: star })}
                                    className={`text-3xl ${star <= reviewData.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <textarea
                            className="w-full border rounded-lg p-3 mb-4 focus:ring-2 focus:ring-green-500 outline-none"
                            rows={4}
                            placeholder="توضیحات تکمیلی (اختیاری)..."
                            value={reviewData.comment}
                            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                        />

                        <Button fullWidth onClick={handleSubmitReview} loading={reviewSubmitting}>ثبت نظر</Button>
                    </div>
                </Modal>


            </div >
        </div >
    );
}
