'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { Button, Input, Card } from '@/components/common/UIComponents';
import { post } from '@/lib/api';
import Captcha from '@/components/common/Captcha';
import Link from 'next/link';

type AuthMode = 'login' | 'register';
type RegisterType = 'PERSONAL' | 'COMPANY';
type VerificationType = 'phone' | 'email';

const CITY_CODES: Record<string, string> = {
    'تهران': 'teh', 'مشهد': 'msh', 'اصفهان': 'isf', 'شیراز': 'shz', 'تبریز': 'tbz',
    'کرج': 'krj', 'اهواز': 'ahz', 'قم': 'qom', 'کرمانشاه': 'ksh', 'ارومیه': 'urm',
    'رشت': 'rst', 'زاهدان': 'zhd', 'کرمان': 'krm', 'همدان': 'hmd', 'یزد': 'yzd',
    'اردبیل': 'ard', 'بندرعباس': 'bnd', 'اراک': 'ark', 'زنجان': 'znj', 'سنندج': 'snd',
    'قزوین': 'qzv', 'خرم‌آباد': 'kab', 'گرگان': 'grg', 'ساری': 'sar', 'بجنورد': 'bjn',
    'بوشهر': 'bsh', 'بیرجند': 'brj', 'ایلام': 'ilm', 'شهرکرد': 'shk', 'یاسوج': 'ysj',
    'سمنان': 'smn', 'default': 'irn',
};

const PROVINCES: Record<string, string[]> = {
    'تهران': ['تهران', 'کرج', 'شهریار', 'اسلامشهر', 'ورامین'],
    'خراسان رضوی': ['مشهد', 'نیشابور', 'سبزوار', 'تربت حیدریه', 'کاشمر'],
    'اصفهان': ['اصفهان', 'کاشان', 'خمینی شهر', 'نجف آباد', 'شاهین شهر'],
    'فارس': ['شیراز', 'مرودشت', 'جهرم', 'فسا', 'لار'],
    'آذربایجان شرقی': ['تبریز', 'مراغه', 'مرند', 'میانه', 'اهر'],
    'البرز': ['کرج', 'فردیس', 'نظرآباد', 'اشتهارد'],
    'خوزستان': ['اهواز', 'آبادان', 'خرمشهر', 'دزفول', 'بهبهان'],
    'قم': ['قم'],
    'کرمانشاه': ['کرمانشاه', 'اسلام آباد غرب', 'سرپل ذهاب', 'پاوه'],
    'آذربایجان غربی': ['ارومیه', 'خوی', 'میاندوآب', 'مهاباد', 'بوکان'],
    'گیلان': ['رشت', 'لاهیجان', 'بندر انزلی', 'آستارا', 'رودسر'],
    'سیستان و بلوچستان': ['زاهدان', 'چابهار', 'زابل', 'ایرانشهر', 'سراوان'],
    'کرمان': ['کرمان', 'رفسنجان', 'سیرجان', 'جیرفت', 'بم'],
    'همدان': ['همدان', 'ملایر', 'نهاوند', 'تویسرکان', 'اسدآباد'],
    'یزد': ['یزد', 'اردکان', 'میبد', 'بافق', 'تفت'],
    'اردبیل': ['اردبیل', 'مشگین شهر', 'پارس آباد', 'خلخال', 'گرمی'],
    'هرمزگان': ['بندرعباس', 'میناب', 'قشم', 'بندر لنگه', 'حاجی آباد'],
    'مرکزی': ['اراک', 'ساوه', 'خمین', 'دلیجان', 'محلات'],
    'زنجان': ['زنجان', 'ابهر', 'خرمدره', 'قیدار'],
    'کردستان': ['سنندج', 'سقز', 'مریوان', 'بانه', 'قروه'],
    'قزوین': ['قزوین', 'تاکستان', 'آبیک', 'بویین زهرا'],
    'لرستان': ['خرم‌آباد', 'بروجرد', 'دورود', 'الیگودرز', 'کوهدشت'],
    'گلستان': ['گرگان', 'گنبد کاووس', 'آق قلا', 'علی آباد', 'بندر ترکمن'],
    'مازندران': ['ساری', 'بابل', 'آمل', 'قائم شهر', 'نوشهر'],
    'خراسان شمالی': ['بجنورد', 'شیروان', 'اسفراین', 'جاجرم'],
    'بوشهر': ['بوشهر', 'برازجان', 'کنگان', 'گناوه', 'دیر'],
    'خراسان جنوبی': ['بیرجند', 'قائن', 'طبس', 'فردوس', 'نهبندان'],
    'ایلام': ['ایلام', 'دهلران', 'مهران', 'ایوان'],
    'چهارمحال و بختیاری': ['شهرکرد', 'بروجن', 'فارسان', 'لردگان'],
    'کهگیلویه و بویراحمد': ['یاسوج', 'گچساران', 'دهدشت', 'دوگنبدان'],
    'سمنان': ['سمنان', 'شاهرود', 'دامغان', 'گرمسار'],
};

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const router = useRouter();

    const [authMode, setAuthMode] = useState<AuthMode>('login');
    const [registerType, setRegisterType] = useState<RegisterType>('PERSONAL');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const [verificationStep, setVerificationStep] = useState<'form' | 'selectMethod' | 'verify'>('form');
    const [verificationType, setVerificationType] = useState<VerificationType>('phone');
    const [pendingRegistration, setPendingRegistration] = useState<any>(null);
    const [verificationCode, setVerificationCode] = useState('');
    const [countdown, setCountdown] = useState(0);
    const countdownRef = useRef<NodeJS.Timeout | null>(null);

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [captchaData, setCaptchaData] = useState({ id: '', code: '' });

    const [formData, setFormData] = useState({
        userType: 'CLIENT',

        // Common
        nationalId: '', // For Personal: NationalID, For Company: Owner NationalID
        password: '',
        confirmPassword: '',
        province: '',
        city: '',
        email: '',
        phone: '', // Mobile

        // Personal
        firstName: '',
        lastName: '',
        fathersName: '',

        // Company
        companyName: '',
        companyRegistrationNumber: '',
        companyPhone: '',
        ownerNationalId: '', // Explicit field for owner ID if different or emphasized
    });

    const [cities, setCities] = useState<string[]>([]);

    useEffect(() => {
        if (isAuthenticated) router.push('/dashboard');
    }, [isAuthenticated, router]);

    useEffect(() => {
        if (countdown > 0) countdownRef.current = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => { if (countdownRef.current) clearTimeout(countdownRef.current); };
    }, [countdown]);

    useEffect(() => {
        if (formData.province && PROVINCES[formData.province]) {
            setCities(PROVINCES[formData.province]);
            setFormData(prev => ({ ...prev, city: '' }));
        } else {
            setCities([]);
        }
    }, [formData.province]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (fieldErrors[e.target.name]) {
            setFieldErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[e.target.name];
                return newErrors;
            });
        }
        setError('');
    };

    const resetForm = () => {
        setVerificationStep('form');
        setVerificationCode('');
        setError('');
        setSuccess('');
        setFieldErrors({});
    };

    const generateUsername = (city: string, nationalId: string): string => {
        const cityCode = CITY_CODES[city] || CITY_CODES['default'];
        return `${cityCode}${nationalId}`;
    };

    const validateNationalId = (nationalId: string): boolean => {
        if (!/^\d{10}$/.test(nationalId)) return false;
        return true;
    };

    const handleBackendError = (err: any) => {
        const msg = err.message || 'خطایی رخ داد';
        const newFieldErrors: Record<string, string> = {};

        console.error('Registration Error:', msg);

        // Parse common backend errors to fields
        if (msg.includes('کد ملی')) {
            if (registerType === 'COMPANY') newFieldErrors.ownerNationalId = msg;
            else newFieldErrors.nationalId = msg;
        } else if (msg.includes('رمز عبور') || msg.toLowerCase().includes('password')) {
            newFieldErrors.password = msg;
        } else if (msg.includes('کد امنیتی') || msg.toLowerCase().includes('captcha') || msg.includes('Security code')) {
            setError('کد امنیتی اشتباه است. لطفاً مجدد تلاش کنید.');
            // Also refresh captcha if possible (need to trigger it, but for now just show error)
        } else if (msg.includes('شماره') || msg.includes('phone') || msg.includes('تلفن')) {
            newFieldErrors.phone = msg;
        } else if (msg.includes('ایمیل') || msg.includes('email')) {
            newFieldErrors.email = msg;
        } else if (msg.includes('User already Registered')) {
            setError('این نام کاربری یا شماره قبلا ثبت شده است.');
        } else {
            setError(msg);
        }

        if (Object.keys(newFieldErrors).length > 0) {
            setFieldErrors(newFieldErrors);
            // Optionally clear global error if we have specific field errors
            // setError(''); 
        }
    };

    // === LOGIN ===
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setFieldErrors({});

        const errors: Record<string, string> = {};
        if (!formData.nationalId) errors.nationalId = 'کد ملی را وارد کنید';
        if (!formData.password) errors.password = 'رمز عبور را وارد کنید';

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            setLoading(false);
            return;
        }

        try {
            const response = await login(formData.nationalId, formData.password);
            if (response?.data?.[0]) router.push('/dashboard');
            else setError('نام کاربری یا رمز عبور اشتباه است');
        } catch (err: any) {
            handleBackendError(err);
        } finally {
            setLoading(false);
        }
    };

    // === REGISTER ===
    const handleRegisterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setFieldErrors({});

        const errors: Record<string, string> = {};

        // Helper to normalize phone
        const normalizePhone = (phone: string) => {
            const p = phone.replace(/\D/g, '');
            if (p.length === 10 && p.startsWith('9')) return '0' + p;
            if (p.length === 11 && p.startsWith('09')) return p;
            return p;
        };

        const validatePhone = (phone: string) => {
            const p = normalizePhone(phone);
            return p.length === 11 && p.startsWith('09');
        };

        // Common Validations
        if (!termsAccepted) setError('لطفاً با شرایط و قوانین موافقت کنید');
        if (!captchaData.code) setError('لطفاً کد امنیتی را وارد کنید');
        if (formData.password.length < 6) errors.password = 'رمز عبور باید حداقل ۶ کاراکتر باشد';
        if (formData.password !== formData.confirmPassword) errors.confirmPassword = 'رمز عبور و تکرار آن مطابقت ندارند';
        if (!formData.province) errors.province = 'استان را انتخاب کنید';
        if (!formData.city) errors.city = 'شهر را انتخاب کنید';

        // Phone/Email Validation
        const phoneVal = formData.phone ? normalizePhone(formData.phone) : '';
        if (!formData.email && !phoneVal) {
            errors.phone = 'شماره همراه یا ایمیل الزامی است';
        } else if (formData.phone && !validatePhone(formData.phone)) {
            errors.phone = 'شماره همراه نامعتبر است (مثال: 09123456789)';
        }

        // Personal Validation
        if (registerType === 'PERSONAL') {
            if (!formData.firstName) errors.firstName = 'نام را وارد کنید';
            if (!formData.lastName) errors.lastName = 'نام خانوادگی را وارد کنید';
            if (!formData.fathersName) errors.fathersName = 'نام پدر را وارد کنید';
            if (!formData.nationalId) errors.nationalId = 'کد ملی را وارد کنید';
            else if (!validateNationalId(formData.nationalId)) errors.nationalId = 'کد ملی نامعتبر است';
        }

        // Company Validation
        if (registerType === 'COMPANY') {
            if (!formData.companyName) errors.companyName = 'نام شرکت را وارد کنید';
            if (!formData.companyRegistrationNumber) errors.companyRegistrationNumber = 'شماره ثبت را وارد کنید';
            if (!formData.companyPhone) errors.companyPhone = 'تلفن ثابت را وارد کنید';
            if (!formData.ownerNationalId) errors.ownerNationalId = 'کد ملی مالک را وارد کنید';
            else if (!validateNationalId(formData.ownerNationalId)) errors.ownerNationalId = 'کد ملی مالک نامعتبر است';
        }

        if (Object.keys(errors).length > 0 || !termsAccepted || !captchaData.code) {
            setFieldErrors(errors);
            setLoading(false);
            return;
        }

        try {
            // Determine identifiers
            const effectiveNationalId = registerType === 'COMPANY' ? formData.ownerNationalId : formData.nationalId;
            const username = generateUsername(formData.city, effectiveNationalId);
            const fullName = registerType === 'PERSONAL'
                ? `${formData.firstName} ${formData.lastName}`
                : formData.companyName;

            // Payload
            const payload = {
                username,
                password: formData.password,
                nationalId: effectiveNationalId,

                // Common
                province: formData.province,
                city: formData.city,
                cityName: formData.city,
                email: formData.email,
                phone: normalizePhone(formData.phone),
                userType: formData.userType,

                // Fields
                fullName: fullName,
                fathersName: formData.fathersName || undefined,

                companyName: formData.companyName || undefined,
                companyRegistrationNumber: formData.companyRegistrationNumber || undefined,
                companyPhone: formData.companyPhone || undefined,
                ownerNationalId: formData.ownerNationalId || undefined,

                // Captcha
                captchaId: captchaData.id,
                captchaCode: captchaData.code,
            };

            // Method Selection Logic (Phone vs Email)
            // If both exist, we MUST stop and ask user which one to use
            // otherwise backend defaults to phone
            const hasBoth = !!formData.phone && !!formData.email;
            if (hasBoth) {
                setPendingRegistration(payload);
                setVerificationStep('selectMethod');
                // Return explicitly - do NOT call backend yet
                setLoading(false);
                return;
            }

            // Single Method
            const usePhone = !!formData.phone;
            setVerificationType(usePhone ? 'phone' : 'email');

            console.log('Register Payload:', payload);
            const response = await post<any>('/user/register-with-otp', payload);
            console.log('Register Response:', response);

            // Handle ServiceResponse logical errors
            const isError =
                response.status === 'BAD_REQUEST' ||
                response.status === 'CONFLICT' ||
                response.status === 400 ||
                response.status === 409 ||
                (typeof response.status === 'string' && response.status !== 'OK') ||
                (typeof response.status === 'number' && response.status >= 400);

            if (isError) {
                console.error('Register API Error:', response);
                throw new Error(response.message || 'خطا در ثبت‌نام');
            }

            if (response?.data?.[0]?.pending) {
                setVerificationStep('verify');
                setCountdown(120);
                setSuccess(`کد تایید ارسال شد`);
            } else {
                console.log('Register Failed (Unknown State):', response);
                throw new Error(response?.message || 'خطا در ثبت‌نام');
            }

        } catch (err: any) {
            console.error('Register Catch Error:', err);
            handleBackendError(err);
        } finally {
            setLoading(false);
        }
    };

    // ... Verify and Resend Code helpers ...
    const handleMethodSelection = async (method: 'phone' | 'email') => {
        if (!pendingRegistration) return;
        setLoading(true);
        setVerificationType(method);
        setError('');

        try {
            // Modify payload to prioritize selected method
            // If email selected, remove phone so backend uses email
            // If phone selected, remove email so backend uses phone
            const payload = { ...pendingRegistration };
            if (method === 'email') {
                payload.phone = '';
            } else {
                payload.email = '';
            }

            console.log('Method Selection Payload:', payload);
            const response = await post<any>('/user/register-with-otp', payload);
            console.log('Method Selection Response:', response);

            const isError =
                response.status === 'BAD_REQUEST' ||
                response.status === 'CONFLICT' ||
                (typeof response.status === 'string' && response.status !== 'OK');

            if (isError) {
                throw new Error(response.message || 'خطا در انتخاب روش');
            }

            if (response?.data?.[0]?.pending) {
                setVerificationStep('verify');
                setCountdown(120);
            }
        } catch (err: any) {
            console.error('Method selection error:', err);
            // If error, go back to form so user sees the error
            setVerificationStep('form');
            handleBackendError(err);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await post<any>('/user/complete-registration', {
                phone: formData.phone || formData.email,
                code: verificationCode
            });
            if (response?.data?.[0]?.token) {
                const userData = response.data[0];
                localStorage.setItem('token', userData.token);
                localStorage.setItem('user', JSON.stringify(userData));
                setSuccess('ثبت‌نام موفق!');
                setTimeout(() => router.push('/complete-profile'), 1000);
            } else throw new Error(response?.message);
        } catch (err: any) { setError(err.message); } finally { setLoading(false); }
    };

    const handleResendCode = async () => {
        if (countdown > 0) return;
        setLoading(true);
        try {
            const response = await post<any>('/user/resend-otp', {
                nationalId: registerType === 'COMPANY' ? formData.ownerNationalId : formData.nationalId,
                phone: formData.phone || undefined,
                email: formData.email || undefined,
                type: 'REGISTER',
            });
            if (response?.data?.[0]?.sent) {
                setCountdown(120);
                setSuccess('کد تایید مجدداً ارسال شد');
            }
        } catch { setError('خطا در ارسال مجدد کد'); } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-400/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-400/10 rounded-full blur-3xl" />
            </div>

            <Card className="relative z-10 w-full max-w-4xl p-0 overflow-hidden shadow-xl grid grid-cols-1">
                <div className="bg-white p-6 md:p-8">
                    <div className="flex flex-col items-center mb-8">
                        <Image src="/images/AZ.png" alt="Logo" width={80} height={80} className="mb-4 object-contain" />
                        <h1 className="text-2xl font-bold text-gray-900">AZ220</h1>
                        <p className="text-gray-500">سامانه جامع خدمات مهندسی برق</p>
                    </div>

                    <div className="flex bg-gray-100 p-1 rounded-xl max-w-md mx-auto mb-8">
                        <button onClick={() => { setAuthMode('login'); resetForm(); }} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${authMode === 'login' ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}>ورود</button>
                        <button onClick={() => { setAuthMode('register'); resetForm(); }} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${authMode === 'register' ? 'bg-white shadow text-green-600' : 'text-gray-500'}`}>ثبت‌نام</button>
                    </div>

                    {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
                    {success && <div className="mb-6 p-4 bg-green-50 text-green-600 rounded-lg text-sm">{success}</div>}

                    {/* REGISTER FORM */}
                    {authMode === 'register' && verificationStep === 'form' && (
                        <form onSubmit={handleRegisterSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
                                <button type="button" onClick={() => setFormData({ ...formData, userType: 'CLIENT' })} className={`p-3 rounded-xl border-2 transition-all ${formData.userType === 'CLIENT' ? 'border-green-500 bg-green-50 text-green-700 font-bold' : 'border-gray-200'}`}>کارفرما</button>
                                <button type="button" onClick={() => setFormData({ ...formData, userType: 'CONTRACTOR' })} className={`p-3 rounded-xl border-2 transition-all ${formData.userType === 'CONTRACTOR' ? 'border-green-500 bg-green-50 text-green-700 font-bold' : 'border-gray-200'}`}>پیمانکار</button>
                            </div>

                            <div className="border-b border-gray-200 mb-6">
                                <div className="flex gap-6">
                                    <button type="button" onClick={() => setRegisterType('PERSONAL')} className={`pb-2 border-b-2 font-medium transition-all ${registerType === 'PERSONAL' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}>ثبت‌نام حقیقی (شخصی)</button>
                                    <button type="button" onClick={() => setRegisterType('COMPANY')} className={`pb-2 border-b-2 font-medium transition-all ${registerType === 'COMPANY' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}>ثبت‌نام حقوقی (شرکتی)</button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Left: Identifier Fields */}
                                <div className="space-y-4">
                                    {registerType === 'PERSONAL' ? (
                                        <>
                                            <Input label="نام" name="firstName" value={formData.firstName} onChange={handleChange} required placeholder="نام" error={fieldErrors.firstName} />
                                            <Input label="نام خانوادگی" name="lastName" value={formData.lastName} onChange={handleChange} required placeholder="نام خانوادگی" error={fieldErrors.lastName} />
                                            <Input label="نام پدر" name="fathersName" value={formData.fathersName} onChange={handleChange} required placeholder="نام پدر" error={fieldErrors.fathersName} />
                                            <Input label="کد ملی" name="nationalId" value={formData.nationalId} onChange={handleChange} required placeholder="0012345678" maxLength={10} error={fieldErrors.nationalId} />
                                        </>
                                    ) : (
                                        <>
                                            <Input label="نام شرکت" name="companyName" value={formData.companyName} onChange={handleChange} required placeholder="شرکت مهندسی ..." error={fieldErrors.companyName} />
                                            <Input label="شماره ثبت" name="companyRegistrationNumber" value={formData.companyRegistrationNumber} onChange={handleChange} required placeholder="12345" error={fieldErrors.companyRegistrationNumber} />
                                            <Input label="کد ملی مالک" name="ownerNationalId" value={formData.ownerNationalId} onChange={handleChange} required placeholder="کد ملی مدیرعامل/مالک" maxLength={10} error={fieldErrors.ownerNationalId} />
                                            <Input label="تلفن ثابت شرکت" name="companyPhone" value={formData.companyPhone} onChange={handleChange} required placeholder="021..." error={fieldErrors.companyPhone} />
                                        </>
                                    )}
                                </div>

                                {/* Right: Contact & Security */}
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1">استان</label>
                                            <select name="province" value={formData.province} onChange={handleChange} className={`w-full p-3 border rounded-xl bg-white ${fieldErrors.province ? 'border-red-500' : ''}`} required>
                                                <option value="">انتخاب...</option>
                                                {Object.keys(PROVINCES).map(p => <option key={p} value={p}>{p}</option>)}
                                            </select>
                                            {fieldErrors.province && <p className="text-red-500 text-xs mt-1">{fieldErrors.province}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1">شهر</label>
                                            <select name="city" value={formData.city} onChange={handleChange} className={`w-full p-3 border rounded-xl bg-white ${fieldErrors.city ? 'border-red-500' : ''}`} required disabled={!formData.province}>
                                                <option value="">انتخاب...</option>
                                                {cities.map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                            {fieldErrors.city && <p className="text-red-500 text-xs mt-1">{fieldErrors.city}</p>}
                                        </div>
                                    </div>

                                    <Input label="شماره همراه" name="phone" value={formData.phone} onChange={handleChange} required placeholder="0912..." maxLength={11} error={fieldErrors.phone} />
                                    <Input label="ایمیل" name="email" value={formData.email} onChange={handleChange} type="email" placeholder="email@example.com" error={fieldErrors.email} />

                                    <Input label="رمز عبور" name="password" value={formData.password} onChange={handleChange} type="password" required error={fieldErrors.password} />
                                    <Input label="تکرار رمز عبور" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} type="password" required error={fieldErrors.confirmPassword} />
                                </div>
                            </div>

                            {/* Terms & Captcha */}
                            <div className="pt-6 border-t border-gray-100 space-y-6">
                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="mt-1 w-5 h-5 accent-green-600" />
                                    <span className="text-sm text-gray-600">
                                        من <Link href="/terms" target="_blank" className="text-green-600 hover:underline">شرایط و قوانین</Link> و <Link href="/privacy" target="_blank" className="text-green-600 hover:underline">سیاست حریم خصوصی</Link> را مطالعه کرده و می‌پذیرم.
                                    </span>
                                </label>

                                <div className="max-w-xs">
                                    <Captcha onChange={(id, code) => setCaptchaData({ id, code })} />
                                </div>

                                <Button type="submit" fullWidth loading={loading} size="lg">ثبت‌نام</Button>
                            </div>
                        </form>
                    )}

                    {/* VERIFICATION STEPS */}
                    {authMode === 'register' && verificationStep === 'selectMethod' && (
                        <div className="text-center space-y-4">
                            <h3 className="text-xl font-bold">انتخاب روش تایید</h3>
                            <Button variant="secondary" fullWidth onClick={() => handleMethodSelection('phone')} className="justify-center">ارسال به موبایل ({formData.phone})</Button>
                            <Button variant="secondary" fullWidth onClick={() => handleMethodSelection('email')} className="justify-center">ارسال به ایمیل ({formData.email})</Button>
                            <button onClick={resetForm} className="text-sm text-gray-500 mt-4">بازگشت</button>
                        </div>
                    )}

                    {authMode === 'register' && verificationStep === 'verify' && (
                        <div className="text-center space-y-6 max-w-sm mx-auto">
                            <h3 className="text-xl font-bold">کد تایید را وارد کنید</h3>
                            <p className="text-gray-500 text-sm">کد به {verificationType === 'phone' ? formData.phone : formData.email} ارسال شد</p>
                            <Input
                                label=""
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                className="text-center text-2xl tracking-[1em]"
                                maxLength={6}
                                autoComplete="one-time-code"
                            />
                            <Button onClick={handleVerifyCode} fullWidth loading={loading}>تایید</Button>
                            <div className="text-sm text-gray-400">
                                {countdown > 0 ? `${countdown} ثانیه تا ارسال مجدد` : <button className="text-green-600" onClick={handleResendCode}>ارسال مجدد</button>}
                            </div>
                            <button onClick={resetForm} className="text-sm text-gray-500">تغییر شماره/ایمیل</button>
                        </div>
                    )}


                    {/* LOGIN FORM */}
                    {authMode === 'login' && (
                        <form onSubmit={handleLogin} className="max-w-md mx-auto space-y-6">
                            <Input label="کد ملی" name="nationalId" value={formData.nationalId} onChange={handleChange} required error={fieldErrors.nationalId} />
                            <Input label="رمز عبور" name="password" value={formData.password} onChange={handleChange} type="password" required error={fieldErrors.password} />

                            <div className="flex justify-between items-center text-sm">
                                <label className="flex items-center gap-2 cursor-pointer text-gray-600">
                                    <input type="checkbox" className="accent-green-600" /> مرا به خاطر بسپار
                                </label>
                                <a href="#" className="text-green-600 hover:underline">فراموشی رمز عبور؟</a>
                            </div>

                            <Button type="submit" fullWidth loading={loading} size="lg">ورود</Button>
                        </form>
                    )}
                </div>
            </Card>
        </div>
    );
}
