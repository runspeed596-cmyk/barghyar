'use client';

import React, { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { projectService } from '@/lib/project-service';
import { get, post, ApiError } from '@/lib/api';
import { Card, Button, Input, LoadingSpinner } from '@/components/common/UIComponents';
import { iranCities } from '@/lib/iran-cities';

// All 20 specialties matching contractors page
const specialties = [
    { code: 'WIRING', name: 'سیم‌کشی ساختمان' },
    { code: 'PANEL_INSTALLATION', name: 'نصب تابلو برق' },
    { code: 'INDUSTRIAL', name: 'برق صنعتی' },
    { code: 'LIGHTING', name: 'روشنایی و نورپردازی' },
    { code: 'FIRE_ALARM', name: 'سیستم‌های اعلام حریق' },
    { code: 'CCTV', name: 'دوربین مداربسته' },
    { code: 'INTERCOM', name: 'اینترکام و درب‌بازکن' },
    { code: 'ELEVATOR', name: 'برق آسانسور' },
    { code: 'UPS_BACKUP', name: 'UPS و برق اضطراری' },
    { code: 'SMART_HOME', name: 'سیستم‌های هوشمند' },
    { code: 'HVAC_ELECTRICAL', name: 'نصب کولر و اسپلیت' },
    { code: 'APPLIANCE_REPAIR', name: 'تعمیر لوازم خانگی' },
    { code: 'AUTOMOTIVE', name: 'برق خودرو' },
    { code: 'SOLAR', name: 'انرژی خورشیدی' },
    { code: 'GROUNDING', name: 'ارتینگ و صاعقه‌گیر' },
    { code: 'DESIGN', name: 'طراحی نقشه برق' },
    { code: 'INSPECTION', name: 'بازرسی و تست برق' },
    { code: 'ENGINE_ROOM', name: 'برق موتورخانه' },
    { code: 'MAINTENANCE', name: 'تعمیر و نگهداری' },
    { code: 'AUTOMATION', name: 'PLC و اتوماسیون' },
];

// Experience levels
const experienceLevels = [
    { code: 'BEGINNER', name: 'مبتدی', desc: 'تازه وارد به کار' },
    { code: 'INTERMEDIATE', name: 'متوسط', desc: 'چند سال تجربه' },
    { code: 'EXPERT', name: 'حرفه‌ای', desc: 'متخصص با تجربه بالا' },
];

// Project durations
const projectDurations = [
    { code: 'LESS_THAN_1_DAY', name: 'کمتر از ۱ روز' },
    { code: 'LESS_THAN_1_WEEK', name: 'کمتر از ۱ هفته' },
    { code: 'LESS_THAN_1_MONTH', name: 'کمتر از ۱ ماه' },
    { code: 'ONE_TO_THREE_MONTHS', name: 'بین ۱ تا ۳ ماه' },
    { code: 'THREE_TO_SIX_MONTHS', name: 'بین ۳ تا ۶ ماه' },
    { code: 'MORE_THAN_SIX_MONTHS', name: 'بیشتر از ۶ ماه' },
    { code: 'UNKNOWN', name: 'هنوز نمیدانم' },
];

// Weekly commitments
const weeklyCommitments = [
    { code: 'MORE_THAN_30_HOURS', name: 'بیشتر از ۳۰ ساعت/هفته' },
    { code: 'LESS_THAN_30_HOURS', name: 'کمتر از ۳۰ ساعت/هفته' },
    { code: 'UNKNOWN', name: 'هنوز نمیدانم' },
    { code: 'NO_PREFERENCE', name: 'فرقی نمیکند' },
];

// Visibility options
const visibilityOptions = [
    { code: 'PUBLIC', name: 'هرکسی میتواند پیدا کند و درخواست ارسال کند' },
    { code: 'PLATFORM_USERS_ONLY', name: 'تنها کاربران ۲۲۰ میتوانند پیدا کنند' },
    { code: 'INVITED_ONLY', name: 'تنها برقکارانی که دعوت کرده‌ام' },
];

// Contractor types
const contractorTypes = [
    { code: 'INDEPENDENT', name: 'مستقل' },
    { code: 'WORK_WITH_CONTRACTORS_INDEPENDENT', name: 'کار با برقکاران به صورت مستقل' },
    { code: 'CORPORATE', name: 'شرکتی' },
    { code: 'WORK_WITH_CONTRACTORS_CORPORATE', name: 'کار با برقکاران از طریق شرکت' },
];

// English levels
const englishLevels = [
    { code: 'BASIC', name: 'پایه' },
    { code: 'CONVERSATIONAL', name: 'مکالمه' },
    { code: 'NATIVE', name: 'لهجه بومی' },
];

// Progress report frequencies
const progressReportFrequencies = [
    { code: 'DAILY', name: 'روزانه' },
    { code: 'WEEKLY', name: 'هفتگی' },
    { code: 'MONTHLY', name: 'ماهانه' },
];

// Payment types
const paymentTypes = [
    { value: 'NEGOTIABLE', label: 'توافقی', desc: 'قیمت را با پیمانکار توافق کنید' },
    { value: 'FIXED', label: 'قیمت ثابت', desc: 'قیمت مشخص برای کل پروژه' },
    { value: 'HOURLY', label: 'ساعتی', desc: 'پرداخت بر اساس ساعات کار' },
];

type PageStep = 'landing' | 'invite' | 'form' | 'preview';

function CreateProjectForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isAuthenticated, isContractor, user } = useAuth();

    const [step, setStep] = useState<PageStep>('landing');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Private project mode (from collaboration request)
    const isPrivateFromUrl = searchParams.get('private') === 'true';
    const targetContractorId = searchParams.get('contractorId');

    // Form data state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        specialty: '',
        category: 'ELECTRICAL_INSTALLATION',
        budgetMin: '',
        budgetMax: '',
        hourlyRateMin: '',
        hourlyRateMax: '',
        paymentType: 'NEGOTIABLE',
        experienceLevel: '',
        projectDuration: '',
        weeklyCommitment: '',
        visibility: 'PUBLIC',
        preferredContractorType: '',
        requiredJobSuccessRate: '',
        requiredEnglishLevel: '',
        progressReportFrequency: '',
        province: '',
        projectCity: '',
        isUrgent: false,
        screeningQuestions: [] as string[],
        skills: [] as string[],
        invitedContractors: [] as string[],
        attachments: [] as File[],
        credentials: [] as File[],
        qualifications: [] as string[],
        projectType: 'ONE_TIME', // ONE_TIME, ONGOING, NOT_SURE

        // New state for inputs
        freelancerCount: 'ONE',
        skillsInput: ''
    });

    const [inviteInput, setInviteInput] = useState('');

    const [availableCities, setAvailableCities] = useState<string[]>([]);
    const [newQuestion, setNewQuestion] = useState('');
    const [inviteError, setInviteError] = useState('');
    const [newQualification, setNewQualification] = useState('');
    const [platformStats, setPlatformStats] = useState({ activeProjects: 0, contractors: 0, satisfaction: 98 });
    const [uploadedAttachments, setUploadedAttachments] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        if (isContractor) {
            setError('پیمانکاران مجاز به ثبت پروژه نیستند. لطفاً نقش خود را تغییر دهید.');
            setTimeout(() => router.push('/dashboard'), 3000);
            return;
        }

        // Check if coming from URL with private flag
        if (isPrivateFromUrl && targetContractorId) {
            setStep('form');
            setFormData(prev => ({
                ...prev,
                visibility: 'INVITED_ONLY',
                invitedContractors: [targetContractorId],
            }));
        }

        // Pre-fill location from localStorage
        const savedLocation = localStorage.getItem('userLocation');
        if (savedLocation && savedLocation !== 'ALL') {
            try {
                const { province, city } = JSON.parse(savedLocation);
                if (province) {
                    const provinceData = iranCities.find(p => p.name === province);
                    const cities = provinceData ? provinceData.cities : [];
                    setAvailableCities(cities);
                    setFormData(prev => ({
                        ...prev,
                        province: province,
                        projectCity: city || ''
                    }));
                }
            } catch (e) {
                console.error('Error parsing saved location', e);
            }
        }
    }, [isAuthenticated, isContractor, router, isPrivateFromUrl, targetContractorId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const target = e.target;
        const value = target.type === 'checkbox' ? (target as HTMLInputElement).checked : target.value;
        setFormData({ ...formData, [target.name]: value });
    };

    const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const provinceName = e.target.value;
        setFormData({ ...formData, province: provinceName, projectCity: '' });
        const provinceData = iranCities.find(p => p.name === provinceName);
        setAvailableCities(provinceData ? provinceData.cities : []);
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const rawValue = value.replace(/,/g, '');
        if (!/^\d*$/.test(rawValue)) return;
        const formatted = rawValue ? parseInt(rawValue).toLocaleString('en-US') : '';
        setFormData({ ...formData, [name]: formatted });
    };

    const handleAddQuestion = () => {
        if (newQuestion.trim()) {
            setFormData({
                ...formData,
                screeningQuestions: [...formData.screeningQuestions, newQuestion.trim()]
            });
            setNewQuestion('');
        }
    };

    const handleRemoveQuestion = (index: number) => {
        setFormData({
            ...formData,
            screeningQuestions: formData.screeningQuestions.filter((_, i) => i !== index)
        });
    };

    const handleToggleSkill = (skillCode: string) => {
        setFormData({
            ...formData,
            skills: formData.skills.includes(skillCode)
                ? formData.skills.filter(s => s !== skillCode)
                : [...formData.skills, skillCode]
        });
    };

    const handleAddInvitedContractor = async () => {
        if (!inviteInput.trim()) return;
        setInviteError('');

        // Check if already added
        if (formData.invitedContractors.includes(inviteInput.trim())) {
            setInviteError('این کاربر قبلاً اضافه شده است');
            return;
        }

        // Add to list (validation will happen on submit)
        setFormData({
            ...formData,
            invitedContractors: [...formData.invitedContractors, inviteInput.trim()]
        });
        setInviteInput('');
    };

    const handleRemoveInvitedContractor = (username: string) => {
        setFormData({
            ...formData,
            invitedContractors: formData.invitedContractors.filter(u => u !== username)
        });
    };

    const handleAddQualification = () => {
        if (newQualification.trim() && !formData.qualifications.includes(newQualification.trim())) {
            setFormData({
                ...formData,
                qualifications: [...formData.qualifications, newQualification.trim()]
            });
            setNewQualification('');
        }
    };

    const handleRemoveQualification = (qual: string) => {
        setFormData({
            ...formData,
            qualifications: formData.qualifications.filter(q => q !== qual)
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'attachments' | 'credentials') => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);

            // Add to UI immediately
            setFormData({
                ...formData,
                [field]: [...formData[field], ...newFiles]
            });

            // Upload in background
            setIsUploading(true);
            try {
                const uploadedUrls: string[] = [];
                for (const file of newFiles) {
                    const uploadData = new FormData();
                    uploadData.append('file', file);

                    const token = localStorage.getItem('token');
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/files/upload`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        },
                        body: uploadData
                    });

                    if (res.ok) {
                        const json = await res.json();
                        // Expected format: { data: [{ url: '...', filename: '...' }] }
                        if (json.data && json.data.length > 0) {
                            uploadedUrls.push(json.data[0].url);
                        }
                    } else {
                        console.error('Upload failed for', file.name);
                    }
                }
                setUploadedAttachments(prev => [...prev, ...uploadedUrls]);
            } catch (error) {
                console.error('Upload error', error);
            } finally {
                setIsUploading(false);
            }
        }
    };

    const handleRemoveFile = (index: number, field: 'attachments' | 'credentials') => {
        setFormData({
            ...formData,
            [field]: formData[field].filter((_, i) => i !== index)
        });
    };

    // Fetch platform stats
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await get('/stats') as { openProjects?: number; totalContractors?: number } | null;
                if (response) {
                    setPlatformStats({
                        activeProjects: response.openProjects || 0,
                        contractors: response.totalContractors || 0,
                        satisfaction: 98
                    });
                }
            } catch (err) {
                console.error('Error fetching stats:', err);
            }
        };
        fetchStats();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.title.trim()) {
            setError('لطفاً عنوان پروژه را وارد کنید');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (!formData.specialty) {
            setError('لطفاً دسته‌بندی پروژه را انتخاب کنید');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (formData.qualifications.length > 0) {
            // No additional check needed
        }

        if (isUploading) {
            alert('لطفاً صبر کنید تا بارگذاری فایل‌ها تمام شود.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const projectData: any = {
                title: formData.title,
                description: formData.description,
                specialty: formData.specialty,
                category: formData.category,
                budgetMin: formData.budgetMin ? parseInt(formData.budgetMin.replace(/,/g, '')) * 10 : undefined,
                budgetMax: formData.budgetMax ? parseInt(formData.budgetMax.replace(/,/g, '')) * 10 : undefined,
                hourlyRateMin: formData.hourlyRateMin ? parseInt(formData.hourlyRateMin.replace(/,/g, '')) * 10 : undefined,
                hourlyRateMax: formData.hourlyRateMax ? parseInt(formData.hourlyRateMax.replace(/,/g, '')) * 10 : undefined,
                paymentType: formData.paymentType,

                // Include missing fields
                projectType: formData.projectType,
                freelancerCount: formData.freelancerCount,
                qualifications: formData.qualifications.length > 0 ? formData.qualifications : [],

                experienceLevel: formData.experienceLevel || null,
                projectDuration: formData.projectDuration || null,
                weeklyCommitment: formData.weeklyCommitment || null,
                visibility: formData.visibility,
                preferredContractorType: formData.preferredContractorType || null,
                requiredJobSuccessRate: formData.requiredJobSuccessRate ? parseInt(formData.requiredJobSuccessRate) : null,
                requiredEnglishLevel: formData.requiredEnglishLevel || null,
                progressReportFrequency: formData.progressReportFrequency || null,
                province: formData.province,
                projectCity: formData.projectCity,
                isUrgent: formData.isUrgent,
                isPrivate: formData.visibility === 'INVITED_ONLY',

                // Send Arrays directly (Backend DTO expects Lists)
                screeningQuestions: formData.screeningQuestions,
                skills: formData.skills,
                invitedContractors: formData.invitedContractors,

                // Send Uploaded URLs
                attachments: uploadedAttachments,

                status: 'OPEN',
            };

            console.log('Submission Payload:', projectData);

            // Always use standard createProject which now handles invites
            await projectService.createProject(projectData);

            alert('پروژه با موفقیت ثبت شد');
            router.push('/projects');
        } catch (err: any) {
            console.error('Project Creation Failed:', err);
            let msg = 'خطا در ثبت پروژه';

            if (err instanceof ApiError) {
                msg = err.message;
                // Try to parse detailed error from response if available
                if ((err as any).response?.data?.message) {
                    msg = (err as any).response.data.message;
                }
            } else if (err.message) {
                msg = err.message;
            }

            setError(msg);
            alert(`خطا: ${msg}`);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setLoading(false);
        }
    };

    // ============== LANDING PAGE ==============
    if (step === 'landing') {
        return (
            <div className="min-h-screen bg-white" dir="rtl">
                <div className="max-w-6xl mx-auto px-4 py-8">
                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column - Main Content */}
                        <div className="lg:col-span-2">
                            {/* How It Works - Step Icons */}
                            <div className="bg-gray-50 rounded-2xl p-8 mb-8 border">
                                <div className="flex items-center justify-between max-w-lg mx-auto">
                                    {/* Step 1 */}
                                    <div className="text-center">
                                        <div className="w-20 h-20 mx-auto mb-3 border-2 border-green-500 rounded-full flex items-center justify-center bg-white">
                                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-medium text-gray-700">ثبت پروژه</p>
                                    </div>

                                    {/* Arrow 1 */}
                                    <svg className="w-8 h-8 text-green-500 mx-2 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>

                                    {/* Step 2 */}
                                    <div className="text-center">
                                        <div className="w-20 h-20 mx-auto mb-3 border-2 border-green-500 rounded-full flex items-center justify-center bg-white">
                                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-medium text-gray-700">دریافت پیشنهاد</p>
                                    </div>

                                    {/* Arrow 2 */}
                                    <svg className="w-8 h-8 text-green-500 mx-2 hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>

                                    {/* Step 3 */}
                                    <div className="text-center">
                                        <div className="w-20 h-20 mx-auto mb-3 border-2 border-green-500 rounded-full flex items-center justify-center bg-white">
                                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-medium text-gray-700">استخدام و شروع</p>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                <button
                                    onClick={() => setStep('form')}
                                    className="flex-1 py-4 px-8 bg-green-500 text-white rounded-lg font-bold text-lg hover:bg-green-600 transition-colors shadow-lg"
                                >
                                    ثبت پروژه
                                </button>
                                <span className="text-gray-400 text-center self-center text-sm">یا</span>
                                <button
                                    onClick={() => setStep('invite')}
                                    className="flex-1 py-4 px-8 bg-green-500 text-white rounded-lg font-bold text-lg hover:bg-green-600 transition-colors shadow-lg"
                                >
                                    دعوت مستقیم برقکار
                                </button>
                            </div>

                            {/* Free Posting Notice */}
                            <div className="text-center mb-8">
                                <p className="text-green-600 font-medium text-lg">ثبت پروژه رایگان است!</p>
                            </div>
                        </div>

                        {/* Right Column - Questions & Tools */}
                        <div className="space-y-6">
                            {/* Questions Section */}
                            <div className="bg-white rounded-xl p-6 border shadow-sm">
                                <h2 className="font-bold text-gray-900 mb-4">سوالات متداول</h2>
                                <div className="space-y-3">
                                    <a href="#" className="block text-green-600 hover:underline text-sm">چه کارهایی در ۲۲۰ انجام می‌شود؟</a>
                                    <a href="#" className="block text-green-600 hover:underline text-sm">از کجا بدانم پولم امن است؟</a>
                                    <a href="#" className="block text-green-600 hover:underline text-sm">چگونه هزینه برقکار را پرداخت کنم؟</a>
                                    <a href="#" className="block text-green-600 hover:underline text-sm">چگونه یک پروژه جدید ایجاد کنم؟</a>
                                    <a href="#" className="block text-green-600 hover:underline text-sm">آیا می‌توانم پروژه را لغو کنم؟</a>
                                    <a href="#" className="block text-green-600 hover:underline text-sm">مدت زمان یافتن برقکار چقدر است؟</a>
                                    <a href="#" className="block text-gray-600 hover:text-gray-800 text-sm font-medium mt-4">بیشتر...</a>
                                </div>
                            </div>

                            {/* Tools & Services */}
                            <div className="bg-white rounded-xl p-6 border shadow-sm">
                                <h2 className="font-bold text-gray-900 mb-4">ابزارها و خدمات</h2>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                            </svg>
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-gray-900 text-sm">مرکز راهنمایی کارفرمایان</h4>
                                            <p className="text-gray-500 text-xs">ایده‌ها و الهام‌بخشی برای انجام سریع‌تر کارها</p>
                                        </div>
                                    </div>
                                    <a href="/help" className="text-green-600 text-sm hover:underline block">سوالی دارید؟ با ما صحبت کنید</a>
                                </div>
                            </div>

                            {/* Stats - Real Data */}
                            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
                                <h2 className="font-bold text-green-900 mb-4">آمار ۲۲۰</h2>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-gray-700 text-sm">پروژه‌های فعال</span>
                                        <span className="font-bold text-green-700">{platformStats.activeProjects.toLocaleString('fa-IR')}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-700 text-sm">برقکاران ثبت‌نام شده</span>
                                        <span className="font-bold text-green-700">{platformStats.contractors.toLocaleString('fa-IR')}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-700 text-sm">رضایت کارفرمایان</span>
                                        <span className="font-bold text-green-700">{platformStats.satisfaction}٪</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ============== INVITE CONTRACTOR STEP ==============
    if (step === 'invite') {
        return (
            <div className="min-h-screen bg-gray-50" dir="rtl">
                <div className="max-w-2xl mx-auto px-4 py-12">
                    <button onClick={() => setStep('landing')} className="flex items-center text-gray-500 hover:text-gray-700 mb-6">
                        <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        بازگشت
                    </button>

                    <div className="bg-white rounded-2xl p-8 shadow-sm border">
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">دعوت پیمانکار</h1>
                        <p className="text-gray-600 mb-6">نام کاربری برقکار مورد نظر خود را وارد کنید</p>

                        {/* Added contractors list */}
                        {formData.invitedContractors.length > 0 && (
                            <div className="mb-6">
                                <h3 className="text-sm font-medium text-gray-700 mb-2">پیمانکاران دعوت شده:</h3>
                                <div className="flex flex-wrap gap-2">
                                    {formData.invitedContractors.map(username => (
                                        <span
                                            key={username}
                                            className="inline-flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm"
                                        >
                                            {username}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveInvitedContractor(username)}
                                                className="hover:text-red-500"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 mb-4">
                            <input
                                type="text"
                                value={inviteInput}
                                onChange={(e) => setInviteInput(e.target.value)}
                                placeholder="نام کاربری برقکار..."
                                className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                            <button
                                type="button"
                                onClick={handleAddInvitedContractor}
                                className="px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
                            >
                                افزودن
                            </button>
                        </div>

                        {inviteError && (
                            <p className="text-red-500 text-sm mb-4">{inviteError}</p>
                        )}

                        <div className="flex gap-4 mt-8">
                            <button
                                disabled={formData.invitedContractors.length === 0}
                                onClick={() => {
                                    setFormData({
                                        ...formData,
                                        visibility: 'INVITED_ONLY',
                                    });
                                    setStep('form');
                                }}
                                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                ادامه و ایجاد پروژه
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }


    // ============== PREVIEW STEP ==============
    // ============== PREVIEW STEP ==============
    if (step === 'preview') {
        return (
            <div className="min-h-screen bg-gray-50" dir="rtl">
                <div className="max-w-4xl mx-auto px-4 py-8">
                    <button onClick={() => setStep('form')} className="flex items-center text-gray-500 hover:text-gray-700 mb-6">
                        <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        بازگشت به ویرایش
                    </button>

                    <h1 className="text-2xl font-bold text-gray-900 mb-6">پیش‌نمایش پروژه</h1>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-2">{formData.title || '(بدون عنوان)'}</h2>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                <span className="text-blue-600 font-medium">
                                    {specialties.find(s => s.code === formData.specialty)?.name || formData.specialty}
                                </span>
                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                <span>لحظاتی پیش ایجاد شده</span>
                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                <div className="flex items-center gap-1">
                                    <span><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg></span>
                                    {formData.province && formData.projectCity ? `${formData.province}، ${formData.projectCity}` : 'موقعیت نامشخص'}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 space-y-8">
                            {/* Description */}
                            <div>
                                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-base">
                                    {formData.description || '(بدون توضیحات)'}
                                </p>
                            </div>

                            {/* Key Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-t border-b border-gray-100">
                                <div className="flex gap-3">
                                    <div className="mt-1"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                                    <div>
                                        <p className="font-semibold text-gray-900 mb-1">
                                            {formData.paymentType === 'FIXED' && formData.budgetMax
                                                ? `${parseInt(formData.budgetMin || '0').toLocaleString()} - ${parseInt(formData.budgetMax).toLocaleString()} تومان`
                                                : paymentTypes.find(p => p.value === formData.paymentType)?.label || formData.paymentType}
                                        </p>
                                        <p className="text-sm text-gray-500">بودجه</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="mt-1"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg></div>
                                    <div>
                                        <p className="font-semibold text-gray-900 mb-1">
                                            {experienceLevels.find(e => e.code === formData.experienceLevel)?.name || 'مهم نیست'}
                                        </p>
                                        <p className="text-sm text-gray-500">سطح تجربه</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="mt-1"><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                                    <div>
                                        <p className="font-semibold text-gray-900 mb-1">
                                            {projectDurations.find(d => d.code === formData.projectDuration)?.name || 'نامشخص'}
                                        </p>
                                        <p className="text-sm text-gray-500">مدت پروژه</p>
                                    </div>
                                </div>
                            </div>

                            {/* Skills */}
                            {formData.skills.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-lg mb-4">مهارت‌ها و تخصص‌ها</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {formData.skills.map((skill, idx) => (
                                            <span key={idx} className="bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm">
                                                {specialties.find(s => s.code === skill)?.name || skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Qualifications */}
                            {formData.qualifications.length > 0 && (
                                <div className="border-t pt-6">
                                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                        <span><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg></span>
                                        صلاحیت‌های مورد نیاز
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {formData.qualifications.map((qual, idx) => (
                                            <span key={idx} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                                                {qual}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Attachments */}
                            {(uploadedAttachments.length > 0) && (
                                <div className="border-t pt-6">
                                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                        <span><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg></span>
                                        فایل‌های ضمیمه ({uploadedAttachments.length})
                                    </h3>
                                    <div className="flex flex-col gap-2">
                                        {uploadedAttachments.map((url, idx) => (
                                            <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                                                <span><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></span>
                                                <span className="text-sm text-gray-600 dir-ltr text-right truncate flex-1">{url.split('/').pop()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Screening Questions */}
                            {formData.screeningQuestions.length > 0 && (
                                <div className="border-t pt-6">
                                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                        <span><svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></span>
                                        سوالات غربالگری
                                    </h3>
                                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                                        <ol className="list-decimal list-inside space-y-2 text-gray-700">
                                            {formData.screeningQuestions.map((q, idx) => (
                                                <li key={idx}>{q}</li>
                                            ))}
                                        </ol>
                                    </div>
                                </div>
                            )}

                            {/* Additional Info Grid */}
                            <div className="border-t pt-6">
                                <h3 className="font-bold text-lg mb-4">اطلاعات تکمیلی</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-gray-50 rounded-xl p-4 text-center">
                                        <p className="mb-1"><svg className="w-8 h-8 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></p>
                                        <p className="text-sm text-gray-500">نمایش</p>
                                        <p className="font-medium text-gray-900">{visibilityOptions.find(v => v.code === formData.visibility)?.name || formData.visibility}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-4 text-center">
                                        <p className="mb-1"><svg className="w-8 h-8 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></p>
                                        <p className="text-sm text-gray-500">تعهد هفتگی</p>
                                        <p className="font-medium text-gray-900">{weeklyCommitments.find(w => w.code === formData.weeklyCommitment)?.name || formData.weeklyCommitment || 'مهم نیست'}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-4 text-center">
                                        <p className="mb-1"><svg className="w-8 h-8 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg></p>
                                        <p className="text-sm text-gray-500">تعداد نیرو</p>
                                        <p className="font-medium text-gray-900">{formData.freelancerCount === 'ONE' ? '۱ نفر' : 'چند نفر'}</p>
                                    </div>
                                    {formData.progressReportFrequency && (
                                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                                            <p className="mb-1"><svg className="w-8 h-8 text-green-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg></p>
                                            <p className="text-sm text-gray-500">گزارش پیشرفت</p>
                                            <p className="font-medium text-gray-900">{progressReportFrequencies.find(f => f.code === formData.progressReportFrequency)?.name || formData.progressReportFrequency}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Invited Contractors */}
                            {formData.invitedContractors.length > 0 && (
                                <div className="border-t pt-6">
                                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                                        <h3 className="font-bold text-blue-900 mb-2">دعوت‌شدگان به این پروژه</h3>
                                        <p className="text-blue-800">{formData.invitedContractors.join('، ')}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <Button
                            onClick={(e: any) => handleSubmit(e)}
                            loading={loading}
                            fullWidth
                            size="lg"
                            className="!bg-green-500 !hover:bg-green-600 shadow-lg"
                        >
                            ثبت نهایی و انتشار
                        </Button>
                        <Button
                            onClick={() => setStep('form')}
                            variant="secondary"
                            fullWidth
                            size="lg"
                        >
                            ویرایش اطلاعات
                        </Button>
                    </div>
                </div>
            </div>
        );
    }
    return (
        <div className="min-h-screen bg-gray-50" dir="rtl">
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Back button */}
                <button onClick={() => setStep('landing')} className="flex items-center text-gray-500 hover:text-gray-700 mb-6">
                    <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    بازگشت
                </button>

                <h1 className="text-2xl font-bold text-gray-900 mb-2">افزودن پروژه</h1>
                <p className="text-gray-600 mb-8">اطلاعات پروژه خود را وارد کنید</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">{error}</div>}

                    {/* Private Project Notice */}
                    {formData.visibility === 'INVITED_ONLY' && formData.invitedContractors.length > 0 && (
                        <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                            <div className="flex items-start gap-3">
                                <span><svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg></span>
                                <div>
                                    <h3 className="font-bold text-blue-900 mb-1">پروژه خصوصی</h3>
                                    <p className="text-blue-800 text-sm">
                                        این پروژه فقط برای پیمانکاران زیر قابل مشاهده است: {formData.invitedContractors.join(', ')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Section: Choose a Category */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">انتخاب دسته‌بندی</h2>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">دسته‌بندی پروژه <span className="text-red-500">*</span></label>
                            <select
                                name="specialty"
                                value={formData.specialty}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                required
                            >
                                <option value="">انتخاب دسته‌بندی...</option>
                                {specialties.map(s => (
                                    <option key={s.code} value={s.code}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Section: Describe the Job - Two Columns */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">توضیحات پروژه</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Left Column */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        نام پروژه <span className="text-red-500">*</span>
                                    </label>
                                    <p className="text-xs text-gray-500 mb-2">یک عنوان کوتاه و مشخص برای پروژه بنویسید</p>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                        placeholder="مثال: نصب تابلو برق صنعتی"
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        توضیحات کار <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows={8}
                                        required
                                        placeholder="توضیحات کامل پروژه را بنویسید..."
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                                    />
                                </div>
                            </div>
                            {/* Right Column */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        بهترین توصیف برای نیاز شما
                                    </label>
                                    <p className="text-xs text-gray-500 mb-2">این کمک می‌کند بهترین برقکار برای کار شما پیشنهاد شود</p>
                                    <select
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                    >
                                        <option>نصب سیستم جدید</option>
                                        <option>تعمیر و نگهداری</option>
                                        <option>مشاوره و طراحی</option>
                                        <option>بازرسی و تست</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        انتظارات از کار (اختیاری)
                                    </label>
                                    <textarea
                                        rows={5}
                                        placeholder="انتظارات خود را بنویسید..."
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                                    />
                                    <p className="text-xs text-gray-400 mt-2">
                                        نکته: می‌توانید از هوش مصنوعی برای بهتر شدن توضیحات استفاده کنید
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section: Attach File */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-2">پیوست فایل</h2>
                        <p className="text-sm text-gray-500 mb-4">حجم فایل تا ۱۰ مگابایت مجاز است</p>

                        {formData.attachments.length > 0 && (
                            <div className="space-y-2 mb-4">
                                {formData.attachments.map((file, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <span className="text-gray-700 text-sm">{file.name}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveFile(i, 'attachments')}
                                            className="text-red-500 hover:text-red-700"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <label className="flex items-center justify-center w-full px-6 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-400 transition-colors">
                            <div className="text-center">
                                <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                                <span className="text-gray-600">کلیک یا درگ کنید برای آپلود</span>
                            </div>
                            <input
                                type="file"
                                multiple
                                onChange={(e) => handleFileChange(e, 'attachments')}
                                className="hidden"
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
                            />
                        </label>
                    </div>

                    {/* Separator Line */}
                    <div className="border-t border-gray-200 my-8"></div>

                    {/* Section: Project Type */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">آیا برای یک پروژه یا کار مداوم استخدام می‌کنید؟</h2>
                        <div className="space-y-3">
                            <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all ${formData.projectType === 'ONE_TIME' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                <input
                                    type="radio"
                                    name="projectType"
                                    value="ONE_TIME"
                                    checked={formData.projectType === 'ONE_TIME'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-green-600"
                                />
                                <span className="mr-3 text-gray-700">پروژه یک‌باره</span>
                            </label>
                            <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all ${formData.projectType === 'ONGOING' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                <input
                                    type="radio"
                                    name="projectType"
                                    value="ONGOING"
                                    checked={formData.projectType === 'ONGOING'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-green-600"
                                />
                                <span className="mr-3 text-gray-700">کار مداوم</span>
                            </label>
                            <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all ${formData.projectType === 'NOT_SURE' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                <input
                                    type="radio"
                                    name="projectType"
                                    value="NOT_SURE"
                                    checked={formData.projectType === 'NOT_SURE'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-green-600"
                                />
                                <span className="mr-3 text-gray-700">هنوز مطمئن نیستم</span>
                            </label>
                        </div>
                    </div>

                    {/* Section: Freelancer Count */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">چند نفر برقکار برای این کار نیاز دارید؟</h2>
                        <div className="space-y-3">
                            <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all ${formData.freelancerCount === 'ONE' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                <input
                                    type="radio"
                                    name="freelancerCount"
                                    value="ONE"
                                    checked={formData.freelancerCount === 'ONE'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-green-600"
                                />
                                <span className="mr-3 text-gray-700">می‌خواهم یک برقکار استخدام کنم</span>
                            </label>
                            <label className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all ${formData.freelancerCount === 'MULTIPLE' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                <input
                                    type="radio"
                                    name="freelancerCount"
                                    value="MULTIPLE"
                                    checked={formData.freelancerCount === 'MULTIPLE'}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-green-600"
                                />
                                <span className="mr-3 text-gray-700">نیاز به استخدام بیش از یک نفر دارم</span>
                            </label>
                        </div>
                    </div>

                    {/* Section: Skills */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-2">وارد کردن مهارت‌های مورد نیاز (اختیاری)</h2>
                        <div className="mb-4">
                            <input
                                type="text"
                                placeholder="نام مهارت را بنویسید"
                                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {specialties.slice(0, 10).map(skill => (
                                <button
                                    key={skill.code}
                                    type="button"
                                    onClick={() => handleToggleSkill(skill.code)}
                                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${formData.skills.includes(skill.code)
                                        ? 'bg-green-500 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {skill.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Separator Line */}
                    <div className="border-t border-gray-200 my-8"></div>

                    {/* Section: Rate And Availability */}
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">نرخ و زمان‌بندی</h2>

                        {/* Payment Type - Card Style Buttons */}
                        <div className="mb-8">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">نوع پرداخت</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, paymentType: 'HOURLY' })}
                                    className={`p-6 rounded-xl border-2 text-center transition-all ${formData.paymentType === 'HOURLY' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <div className="flex justify-center mb-3">
                                        <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="font-semibold text-gray-900">پرداخت ساعتی</p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, paymentType: 'FIXED' })}
                                    className={`p-6 rounded-xl border-2 text-center transition-all ${formData.paymentType === 'FIXED' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <div className="flex justify-center mb-3">
                                        <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <p className="font-semibold text-gray-900">قیمت ثابت</p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, paymentType: 'NEGOTIABLE' })}
                                    className={`p-6 rounded-xl border-2 text-center transition-all ${formData.paymentType === 'NEGOTIABLE' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <div className="flex justify-center mb-3">
                                        <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                    </div>
                                    <p className="font-semibold text-gray-900">پرداخت توافقی</p>
                                </button>
                            </div>

                            {/* Budget Input - Only show for HOURLY and FIXED */}
                            {formData.paymentType !== 'NEGOTIABLE' && (
                                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {formData.paymentType === 'HOURLY' ? (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1.5">حداقل نرخ ساعتی (تومان)</label>
                                                <input
                                                    type="text"
                                                    name="hourlyRateMin"
                                                    value={formData.hourlyRateMin}
                                                    onChange={handlePriceChange}
                                                    placeholder="مثال: ۱۰۰,۰۰۰"
                                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1.5">حداکثر نرخ ساعتی (تومان)</label>
                                                <input
                                                    type="text"
                                                    name="hourlyRateMax"
                                                    value={formData.hourlyRateMax}
                                                    onChange={handlePriceChange}
                                                    placeholder="مثال: ۲۰۰,۰۰۰"
                                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1.5">حداقل بودجه (تومان)</label>
                                                <input
                                                    type="text"
                                                    name="budgetMin"
                                                    value={formData.budgetMin}
                                                    onChange={handlePriceChange}
                                                    placeholder="مثال: ۵,۰۰۰,۰۰۰"
                                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1.5">حداکثر بودجه (تومان)</label>
                                                <input
                                                    type="text"
                                                    name="budgetMax"
                                                    value={formData.budgetMax}
                                                    onChange={handlePriceChange}
                                                    placeholder="مثال: ۱۰,۰۰۰,۰۰۰"
                                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Separator Line */}
                    <div className="border-t border-gray-200 my-8"></div>

                    {/* Section: Experience Level - Icon Cards */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">انتخاب سطح تجربه</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, experienceLevel: 'BEGINNER' })}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.experienceLevel === 'BEGINNER' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <div className="flex justify-center mb-2">
                                    <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <p className="font-medium text-sm text-gray-900">مبتدی</p>
                                <p className="text-xs text-gray-500 mt-1">جستجو برای استعداد جدید</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, experienceLevel: 'INTERMEDIATE' })}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.experienceLevel === 'INTERMEDIATE' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <div className="flex justify-center mb-2">
                                    <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <p className="font-medium text-sm text-gray-900">متوسط</p>
                                <p className="text-xs text-gray-500 mt-1">چند سال تجربه</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, experienceLevel: 'EXPERT' })}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.experienceLevel === 'EXPERT' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <div className="flex justify-center mb-2">
                                    <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                    </svg>
                                </div>
                                <p className="font-medium text-sm text-gray-900">حرفه‌ای</p>
                                <p className="text-xs text-gray-500 mt-1">متخصص با تجربه بالا</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, experienceLevel: '' })}
                                className={`p-4 rounded-xl border-2 text-center transition-all ${formData.experienceLevel === '' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                            >
                                <div className="flex justify-center mb-2">
                                    <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <p className="font-medium text-sm text-gray-900">فرقی نمیکند</p>
                                <p className="text-xs text-gray-500 mt-1">هر سطحی قابل قبول است</p>
                            </button>
                        </div>
                    </div>

                    {/* Section: Duration - Pill Buttons */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">چه مدت انتظار می‌رود کار شما طول بکشد؟</h2>
                        <div className="flex flex-wrap gap-3">
                            {projectDurations.map(d => (
                                <button
                                    key={d.code}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, projectDuration: d.code })}
                                    className={`px-4 py-2 rounded-full border transition-all ${formData.projectDuration === d.code ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}`}
                                >
                                    {d.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Section: Progress Report Frequency */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">تناوب گزارش‌های پیشرفت</h2>
                        <div className="flex flex-wrap gap-3">
                            {progressReportFrequencies.map(f => (
                                <button
                                    key={f.code}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, progressReportFrequency: f.code })}
                                    className={`px-4 py-2 rounded-full border transition-all ${formData.progressReportFrequency === f.code ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}`}
                                >
                                    {f.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Section: Weekly Commitment - Pill Buttons */}
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">چه تعهدی برای این کار مورد نیاز است؟</h2>
                        <div className="flex flex-wrap gap-3">
                            {weeklyCommitments.map(c => (
                                <button
                                    key={c.code}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, weeklyCommitment: c.code })}
                                    className={`px-4 py-2 rounded-full border transition-all ${formData.weeklyCommitment === c.code ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'}`}
                                >
                                    {c.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Separator Line */}
                    <div className="border-t border-gray-200 my-8"></div>

                    {/* Section: Freelancer Preferences (with search icon like Upwork) */}
                    <div className="mb-8">
                        <div className="flex items-start gap-3 mb-6">
                            <div className="p-2 bg-gray-100 rounded-lg">
                                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">ترجیحات برقکار</h2>
                                <p className="text-sm text-gray-500">مشخص کردن ترجیحات به یافتن بهترین برقکار کمک می‌کند</p>
                            </div>
                        </div>

                        {/* Visibility Options */}
                        <div className="mb-6">
                            <h3 className="text-base font-medium text-gray-900 mb-3">آیا می‌خواهید برقکاران پروژه شما را پیدا کنند و درخواست ارسال کنند؟</h3>
                            <div className="space-y-3">
                                {visibilityOptions.map(opt => (
                                    <label key={opt.code} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="visibility"
                                            value={opt.code}
                                            checked={formData.visibility === opt.code}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-green-600"
                                        />
                                        <span className="text-gray-700 text-sm">{opt.name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Invite Users Input */}
                        {formData.visibility === 'INVITED_ONLY' && (
                            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                                <label className="block text-sm font-medium text-blue-900 mb-2">نام کاربری (نه نام کامل) یا ایمیل برقکاران را وارد کنید</label>
                                <div className="flex gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={inviteInput}
                                        onChange={(e) => setInviteInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                if (inviteInput.trim()) {
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        invitedContractors: [...prev.invitedContractors, inviteInput.trim()]
                                                    }));
                                                    setInviteInput('');
                                                }
                                            }
                                        }}
                                        placeholder="نام کاربری یا ایمیل..."
                                        className="flex-1 px-4 py-2 text-sm border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (inviteInput.trim()) {
                                                setFormData(prev => ({
                                                    ...prev,
                                                    invitedContractors: [...prev.invitedContractors, inviteInput.trim()]
                                                }));
                                                setInviteInput('');
                                            }
                                        }}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                                    >
                                        افزودن
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {formData.invitedContractors.map((user, idx) => (
                                        <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {user}
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({
                                                    ...prev,
                                                    invitedContractors: prev.invitedContractors.filter((_, i) => i !== idx)
                                                }))}
                                                className="mr-2 text-blue-500 hover:text-blue-700"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Credentials Upload - Added back */}
                        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-3">
                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="text-base font-medium text-gray-900">مدارک مورد نیاز (اختیاری)</h3>
                            </div>
                            <p className="text-sm text-gray-500 mb-4">مدارک صلاحیت و گواهی‌نامه‌هایی که پیمانکار باید داشته باشد</p>

                            {formData.credentials.length > 0 && (
                                <div className="space-y-2 mb-4">
                                    {formData.credentials.map((file, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                                            <div className="flex items-center gap-2">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                </svg>
                                                <span className="text-gray-700 text-sm">{file.name}</span>
                                                <a
                                                    href={URL.createObjectURL(file)}
                                                    download={file.name}
                                                    className="text-xs text-blue-600 hover:text-blue-800 mr-2 underline"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    دانلود
                                                </a>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveFile(i, 'credentials')}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <label className="flex items-center justify-center w-full px-6 py-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors">
                                <svg className="w-6 h-6 text-gray-400 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                <span className="text-gray-600 text-sm">اضافه کردن مدارک (PDF, DOCX, تصویر)</span>
                                <input
                                    type="file"
                                    multiple
                                    onChange={(e) => handleFileChange(e, 'credentials')}
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                />
                            </label>
                        </div>

                        {/* Preferred Qualifications */}
                        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-3">
                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <h3 className="text-base font-medium text-gray-900">صلاحیت‌های ترجیحی</h3>
                            </div>
                            <p className="text-sm text-gray-500 mb-4">مشخص کردن صلاحیت‌ها کمک می‌کند برقکاران مناسب پیدا شوند</p>

                            {formData.qualifications.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {formData.qualifications.map((qual, i) => (
                                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm">
                                            <span>{qual}</span>
                                            <button type="button" onClick={() => handleRemoveQualification(qual)} className="text-green-600 hover:text-green-800">×</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={newQualification}
                                    onChange={(e) => setNewQualification(e.target.value)}
                                    placeholder="صلاحیت جدید..."
                                    className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                                />
                                <button type="button" onClick={handleAddQualification} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm">
                                    اضافه کردن
                                </button>
                            </div>
                        </div>

                        {/* Screening Questions */}
                        <div className="mb-6">
                            <h3 className="text-base font-medium text-gray-900 mb-2">سوالات غربالگری</h3>
                            <p className="text-sm text-gray-500 mb-4">سوالاتی که می‌خواهید پیمانکاران هنگام ارسال پیشنهاد پاسخ دهند</p>

                            {formData.screeningQuestions.length > 0 && (
                                <div className="space-y-2 mb-4">
                                    {formData.screeningQuestions.map((q, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <span className="text-gray-700 text-sm">{q}</span>
                                            <button type="button" onClick={() => handleRemoveQuestion(i)} className="text-red-500 hover:text-red-700">×</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    const question = prompt('سوال جدید:');
                                    if (question && question.trim()) {
                                        setFormData({ ...formData, screeningQuestions: [...formData.screeningQuestions, question.trim()] });
                                    }
                                }}
                                className="flex items-center gap-2 px-4 py-2 border border-green-500 text-green-600 rounded-lg hover:bg-green-50 text-sm"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                اضافه کردن سوال
                            </button>
                        </div>
                    </div>

                    {/* Location - moved inside preferences */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">موقعیت پروژه</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    استان <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="province"
                                    value={formData.province}
                                    onChange={handleProvinceChange}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                    required
                                >
                                    <option value="">انتخاب استان...</option>
                                    {iranCities.map(p => (
                                        <option key={p.name} value={p.name}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                    شهر <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="projectCity"
                                    value={formData.projectCity}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                    disabled={!formData.province}
                                    required
                                >
                                    <option value="">انتخاب شهر...</option>
                                    {availableCities.map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Notice about posting */}
                    <div className="p-4 bg-gray-50 rounded-lg mb-8">
                        <p className="text-sm text-gray-600">
                            <strong>توجه:</strong> توضیحات پروژه شما برای بررسی و اصلاحات کپی‌رایت ارسال می‌شود و بعد از تایید منتشر می‌شود.
                        </p>
                    </div>

                    {/* Submit Buttons - Fixed at bottom like Upwork */}
                    <div className="flex gap-4 sticky bottom-0 bg-gray-50 py-4 -mx-4 px-4 border-t border-gray-200">
                        <Button
                            type="submit"
                            loading={loading}
                            fullWidth
                            size="lg"
                            className="!bg-green-500 !hover:bg-green-600"
                        >
                            ثبت پروژه
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                setStep('preview');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            size="lg"
                        >
                            پیش‌نمایش
                        </Button>
                    </div>


                </form>
            </div>
        </div>
    );
}

// Wrapper with Suspense for useSearchParams
export default function CreateProjectPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center py-20"><LoadingSpinner size="lg" /></div>}>
            <CreateProjectForm />
        </Suspense>
    );
}
