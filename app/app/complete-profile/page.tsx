'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { post, get, upload } from '@/lib/api';
import { Card, Button, Input, LoadingSpinner } from '@/components/common/UIComponents';
import { iranCities } from '@/lib/iran-cities';

interface ExperienceItem {
    id: string;
    title: string;
    description: string;
    duration: string;
}

export default function CompleteProfilePage() {
    const { user, isAuthenticated, isContractor, isClient, refreshUser } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        profileImage: '',
        phone: '',
        email: '',
        bio: '',
        province: '',
        city: '',
        nationalId: '',
        iban: '',
        companyName: '',
        companyLogo: '',
        companyDescription: '',
        companyWebsite: '',
        hourlyRate: '',
    });

    // Dynamic Lists State
    const [skillsList, setSkillsList] = useState<string[]>([]);
    const [experienceList, setExperienceList] = useState<ExperienceItem[]>([]);

    // Inputs for adding new items
    const [newSkill, setNewSkill] = useState('');
    const [newExp, setNewExp] = useState({ title: '', description: '', duration: '' });

    const [availableCities, setAvailableCities] = useState<string[]>([]);

    // Contractor specialties list
    const specialtiesOptions = [
        { code: 'WIRING', name: 'سیم‌کشی ساختمان' },
        { code: 'PANEL_INSTALLATION', name: 'نصب تابلو برق' },
        { code: 'INDUSTRIAL', name: 'برق صنعتی' },
        { code: 'LIGHTING', name: 'روشنایی و نورپردازی' },
        { code: 'FIRE_ALARM', name: 'سیستم‌های اعلام حریق' },
        { code: 'CCTV', name: 'دوربین مداربسته' },
        { code: 'INTERCOM', name: 'اینترکام و درب‌بازکن' },
        { code: 'ELEVATOR', name: 'برق آسانسور' },
        { code: 'UPS_BACKUP', name: 'UPS و برق اضطراری' },
        { code: 'SMART_HOME', name: 'سیستم‌های هوشمند (BMS)' },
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
    const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
    const [experienceLevel, setExperienceLevel] = useState<string>('');

    // Experience level options
    const experienceLevelOptions = [
        { code: 'BEGINNER', name: 'مبتدی', desc: 'تازه وارد به برق‌کاری', icon: '🌱' },
        { code: 'INTERMEDIATE', name: 'متوسط', desc: 'چند سال سابقه کار', icon: '⚡' },
        { code: 'EXPERT', name: 'حرفه‌ای', desc: 'متخصص با تجربه بالا', icon: '🏆' },
    ];

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
            return;
        }

        const loadProfile = async () => {
            setLoading(true);
            try {
                if (user?.id) {
                    const response = await get<{ data: any[] }>(`/user/${user.id}`);
                    if (response?.data?.[0]) {
                        const data = response.data[0];
                        setFormData((prev) => ({
                            ...prev,
                            fullName: data.fullName || '',
                            phone: data.phone || '',
                            email: data.email || '',
                            bio: data.bio || '',
                            profileImage: data.profileImage || '',
                            province: data.province || '',
                            city: data.cityName || data.city || '',
                            nationalId: data.nationalId || '',
                            iban: data.iban || data.bankAccount || '',
                            companyName: data.companyName || '',
                            companyLogo: data.companyLogo || '',
                            companyDescription: data.companyDescription || '',
                            companyWebsite: data.companyWebsite || '',
                            hourlyRate: data.hourlyRate ? String(data.hourlyRate) : '',
                        }));

                        // Parse Specialties
                        if (data.specialties) {
                            setSelectedSpecialties(data.specialties.split(',').map((s: string) => s.trim()).filter(Boolean));
                        }

                        // Parse Experience Level
                        if (data.experienceLevel) {
                            setExperienceLevel(data.experienceLevel);
                        }

                        // Parse Skills
                        if (data.skills) {
                            try {
                                const parsed = JSON.parse(data.skills);
                                if (Array.isArray(parsed)) setSkillsList(parsed);
                                else setSkillsList(data.skills.split(','));
                            } catch {
                                setSkillsList(data.skills.split(',').filter((s: string) => s.trim()));
                            }
                        }

                        // Parse Experience
                        if (data.experience) {
                            try {
                                const parsed = JSON.parse(data.experience);
                                if (Array.isArray(parsed)) setExperienceList(parsed);
                                else {
                                    // Legacy text fallback
                                    setExperienceList([{ id: '1', title: 'سوابق پیشین', description: data.experience, duration: '' }]);
                                }
                            } catch {
                                if (data.experience.trim()) {
                                    setExperienceList([{ id: '1', title: 'سوابق پیشین', description: data.experience, duration: '' }]);
                                }
                            }
                        }

                        if (data.province) {
                            const provinceData = iranCities.find(p => p.name === data.province);

                            if (provinceData) setAvailableCities(provinceData.cities);
                        }
                    }
                }
            } catch {
                console.log('Could not load existing profile');
            } finally {
                setLoading(false);
            }
        };
        loadProfile();
    }, [isAuthenticated, router, user?.id]);

    // ... (Image Upload & Province Change - Keep existing logic)
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { setError('حجم تصویر نباید بیشتر از ۲ مگابایت باشد.'); return; }
        if (!file.type.startsWith('image/')) { setError('لطفاً یک فایل تصویر انتخاب کنید.'); return; }
        setUploadingImage(true);
        setError('');
        try {
            const data = new FormData();
            data.append('file', file);
            const response = await upload<{ data: string[] }>('/user/profile-image', data);
            if (response && response.data && response.data.length > 0) {
                setFormData(prev => ({ ...prev, profileImage: response.data[0] }));
            }
        } catch (err: any) {
            setError(err.message || 'خطا در آپلود تصویر');
        } finally {
            setUploadingImage(false);
        }
    };



    // ...

    const handleCompanyLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { setError('حجم تصویر نباید بیشتر از ۲ مگابایت باشد.'); return; }

        setSaving(true);
        try {
            const data = new FormData();
            data.append('file', file);
            data.append('prefix', 'logo');
            // Use generic upload endpoint that does NOT update profileImage
            const response = await upload<{ data: string[] }>('/user/upload-image', data);

            if (response && response.data && response.data.length > 0) {
                setFormData(prev => ({ ...prev, companyLogo: response.data[0] }));
            }
        } catch (err: any) {
            setError('خطا در آپلود لوگو');
        } finally {
            setSaving(false);
        }
    };

    const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const provinceName = e.target.value;
        setFormData({ ...formData, province: provinceName, city: '' });
        const provinceData = iranCities.find(p => p.name === provinceName);
        setAvailableCities(provinceData ? provinceData.cities : []);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    // Skills Management
    const addSkill = () => {
        if (newSkill.trim() && !skillsList.includes(newSkill.trim())) {
            setSkillsList([...skillsList, newSkill.trim()]);
            setNewSkill('');
        }
    };
    const removeSkill = (skill: string) => {
        setSkillsList(skillsList.filter(s => s !== skill));
    };

    // Experience Management
    const addExperience = () => {
        if (newExp.title.trim()) {
            setExperienceList([...experienceList, { ...newExp, id: Date.now().toString() }]);
            setNewExp({ title: '', description: '', duration: '' });
        }
    };
    const removeExperience = (id: string) => {
        setExperienceList(experienceList.filter(e => e.id !== id));
    };

    const validateForm = (): boolean => {
        if (!/^\d{10}$/.test(formData.nationalId)) { setError('کد ملی باید دقیقاً ۱۰ رقم باشد.'); return false; }
        if (isContractor) {
            if (formData.iban && formData.iban.trim().length > 0) {
                const ibanClean = formData.iban.replace(/^IR/i, '').replace(/\s/g, '');
                if (!/^\d{24}$/.test(ibanClean)) { setError('شماره شبا باید دقیقاً ۲۴ رقم باشد (بدون IR).'); return false; }
            }
            if (skillsList.length === 0) { setError('لطفاً حداقل یک مهارت اضافه کنید.'); return false; }
        }
        if (!formData.province || !formData.city) { setError('لطفاً استان و شهر را انتخاب کنید.'); return false; }
        if (isContractor && !formData.bio.trim()) { setError('لطفاً بخش معرفی را تکمیل کنید.'); return false; } // Validate Bio
        if (isContractor && !experienceLevel) { setError('لطفاً سطح تجربه خود را انتخاب کنید.'); return false; }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) { window.scrollTo(0, 0); return; }
        setSaving(true);
        setError('');

        try {
            const finalIban = formData.iban.startsWith('IR') ? formData.iban : `IR${formData.iban}`;

            // Serialize Arrays to JSON Strings
            const skillsJson = JSON.stringify(skillsList);
            const experienceJson = JSON.stringify(experienceList);

            await post('/user/update', {
                ...formData,
                iban: finalIban,
                bankAccount: finalIban,
                skills: skillsJson,
                experience: experienceJson,
                hourlyRate: formData.hourlyRate ? parseInt(formData.hourlyRate) : null,
                specialties: selectedSpecialties.join(','),
                experienceLevel: experienceLevel || null,
                isProfileComplete: true,
            });

            // Update localStorage
            const currentUser = localStorage.getItem('user');
            if (currentUser) {
                const userObj = JSON.parse(currentUser);
                const updatedUser = {
                    ...userObj,
                    isProfileComplete: true,
                    profileImage: formData.profileImage || userObj.profileImage, // Update image
                    fullName: formData.fullName || userObj.fullName,
                    // Store other useful fields if needed for context
                    companyName: formData.companyName || userObj.companyName
                };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                refreshUser();
            }

            setSuccess(true);
            setTimeout(() => { router.push('/dashboard'); }, 2000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'خطا در ذخیره پروفایل');
            window.scrollTo(0, 0);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
    if (success) return <div className="text-center py-20"><div className="mb-4"><svg className="w-16 h-16 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div><h1 className="text-2xl font-bold">پروفایل با موفقیت تکمیل شد!</h1></div>;

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold mb-2">تکمیل پروفایل</h1>
                    <p className="text-gray-600">{isContractor ? 'برای نمایش در لیست برق‌کاران، اطلاعات خود را تکمیل کنید.' : 'اطلاعات خود را تکمیل کنید.'}</p>
                </div>
                {user?.id && (
                    <Button
                        variant="secondary"
                        onClick={() => window.open(`/profiles/${user.id}`, '_blank')}
                        className="flex items-center gap-2 mt-4 md:mt-0"
                    >
                        <span>👁️</span> پیش‌نمایش پروفایل
                    </Button>
                )}
            </div>

            {error && <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
                <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">اطلاعات شخصی</h3>
                    {/* Image Upload */}
                    <div className="flex flex-col items-center gap-4 mb-6">
                        <div className="relative group cursor-pointer w-24 h-24" onClick={() => document.getElementById('fileInput')?.click()}>
                            <div className="w-24 h-24 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center border-2 border-gray-200">
                                {formData.profileImage ? (
                                    <img src={formData.profileImage.startsWith('http') ? formData.profileImage : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${formData.profileImage}`} alt="" className="w-full h-full object-cover" />
                                ) : <span className="text-3xl text-gray-400">📷</span>}
                            </div>
                        </div>
                        <input id="fileInput" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
                    </div>

                    <div className="space-y-4">
                        <Input label="نام و نام خانوادگی" name="fullName" value={formData.fullName} onChange={handleChange} required />
                        <Input label="شماره موبایل" name="phone" value={formData.phone} onChange={handleChange} required disabled />
                        <Input label="کد ملی (۱۰ رقم)" name="nationalId" value={formData.nationalId} onChange={handleChange} required />

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">استان</label>
                                <select name="province" value={formData.province} onChange={handleProvinceChange} className="w-full p-3 border rounded-xl" required>
                                    <option value="">انتخاب...</option>
                                    {iranCities.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">شهر</label>
                                <select name="city" value={formData.city} onChange={handleChange} className="w-full p-3 border rounded-xl" disabled={!formData.province} required>
                                    <option value="">انتخاب...</option>
                                    {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">معرفی</h3>
                    <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        rows={3}
                        required
                        className="w-full p-3 border rounded-xl"
                        placeholder="درباره خودتان، تخصص یا شرکت خود بنویسید..."
                    />
                </Card>

                {isContractor && (
                    <>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">مهارت‌ها</h3>
                            <div className="flex gap-2 mb-4">
                                <input
                                    type="text"
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    placeholder="مثال: سیم‌کشی هوشمند"
                                    onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                                    className="flex-1 p-3 border rounded-xl"
                                />
                                <Button type="button" onClick={addSkill}>+</Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {skillsList.map(skill => (
                                    <span key={skill} className="bg-green-100 text-green-800 px-3 py-1 rounded-full flex items-center gap-2">
                                        {skill}
                                        <button type="button" onClick={() => removeSkill(skill)} className="text-green-600 hover:text-red-500">×</button>
                                    </span>
                                ))}
                                {skillsList.length === 0 && <p className="text-gray-500 text-sm">هنوز مهارتی اضافه نشده است</p>}
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">سوابق شغلی</h3>
                            <div className="space-y-3 mb-4 p-4 bg-gray-50 rounded-xl">
                                <Input label="عنوان شغلی / پروژه" value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} placeholder="مثال: پیمانکار برق برج میلاد" />
                                <Input label="مدت زمان (اختیاری)" value={newExp.duration} onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })} placeholder="مثال: ۲ سال" />
                                <textarea
                                    className="w-full p-3 border rounded-xl"
                                    rows={2}
                                    value={newExp.description}
                                    onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                                    placeholder="توضیحات تکمیلی..."
                                />
                                <Button type="button" fullWidth onClick={addExperience} variant="secondary">افزودن سابقه +</Button>
                            </div>

                            <div className="space-y-3">
                                {experienceList.map(exp => (
                                    <div key={exp.id} className="border p-3 rounded-xl flex justify-between items-start">
                                        <div>
                                            <p className="font-bold">{exp.title}</p>
                                            {exp.duration && <span className="text-xs text-gray-500">{exp.duration}</span>}
                                            <p className="text-sm text-gray-600 mt-1">{exp.description}</p>
                                        </div>
                                        <button type="button" onClick={() => removeExperience(exp.id)} className="text-red-500 hover:bg-red-50 p-1 rounded">🗑️</button>
                                    </div>
                                ))}
                                {experienceList.length === 0 && <p className="text-gray-500 text-center">سابقه‌ای ثبت نشده است</p>}
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">زیررشته‌های تخصصی</h3>
                            <p className="text-sm text-gray-600 mb-4">زیررشته‌هایی که در آن‌ها تخصص دارید انتخاب کنید (حداقل یکی)</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {specialtiesOptions.map(spec => (
                                    <button
                                        key={spec.code}
                                        type="button"
                                        onClick={() => {
                                            if (selectedSpecialties.includes(spec.code)) {
                                                setSelectedSpecialties(selectedSpecialties.filter(s => s !== spec.code));
                                            } else {
                                                setSelectedSpecialties([...selectedSpecialties, spec.code]);
                                            }
                                        }}
                                        className={`p-3 rounded-xl text-sm text-right transition-all ${selectedSpecialties.includes(spec.code)
                                            ? 'bg-green-100 border-2 border-green-500 text-green-800'
                                            : 'bg-gray-50 border border-gray-200 text-gray-700 hover:border-green-300'
                                            }`}
                                    >
                                        {spec.name}
                                    </button>
                                ))}
                            </div>
                            {selectedSpecialties.length === 0 && (
                                <p className="text-red-500 text-sm mt-2"><span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> حداقل یک زیررشته انتخاب کنید</span></p>
                            )}
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">سطح تجربه <span className="text-red-500">*</span></h3>
                            <p className="text-sm text-gray-600 mb-4">سطح تجربه خود را انتخاب کنید (این اطلاعات به کارفرمایان نمایش داده می‌شود)</p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {experienceLevelOptions.map(level => (
                                    <button
                                        key={level.code}
                                        type="button"
                                        onClick={() => setExperienceLevel(level.code)}
                                        className={`p-4 rounded-xl text-center transition-all border-2 ${experienceLevel === level.code
                                            ? 'bg-green-50 border-green-500 text-green-800'
                                            : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-green-300'
                                            }`}
                                    >
                                        <span className="text-3xl mb-2 block">{level.icon}</span>
                                        <span className="font-bold block">{level.name}</span>
                                        <span className="text-xs text-gray-500 block mt-1">{level.desc}</span>
                                    </button>
                                ))}
                            </div>
                            {!experienceLevel && (
                                <p className="text-red-500 text-sm mt-2"><span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg> لطفاً سطح تجربه خود را انتخاب کنید</span></p>
                            )}
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-semibold mb-4">هزینه ساعتی</h3>
                            <div className="relative">
                                <Input
                                    label="نرخ ساعتی کار (تومان)"
                                    name="hourlyRate"
                                    value={formData.hourlyRate}
                                    onChange={handleChange}
                                    placeholder="مثال: ۱۵۰۰۰۰"
                                    type="number"
                                />
                                <span className="text-sm text-gray-500 mt-1 block">
                                    این مبلغ به کارفرمایان نمایش داده می‌شود
                                </span>
                            </div>
                        </Card>
                    </>
                )}



                {isClient && (
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">اطلاعات شرکت (کارفرما)</h3>
                        <div className="space-y-4">
                            <Input label="نام شرکت / مجموعه" name="companyName" value={formData.companyName} onChange={handleChange} placeholder="مثال: شرکت مهندسی نیرو" required />

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium">لوگوی شرکت (اختیاری)</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gray-50 border rounded-lg flex items-center justify-center overflow-hidden relative group">
                                        {formData.companyLogo ? (
                                            <img src={formData.companyLogo.startsWith('http') ? formData.companyLogo : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${formData.companyLogo}`} className="w-full h-full object-contain" />
                                        ) : <span className="text-2xl">🏢</span>}
                                        {uploadingImage && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><LoadingSpinner size="sm" /></div>}
                                    </div>
                                    <div className="flex flex-col">
                                        <input type="file" id="companyLogoInput" accept="image/*" onChange={handleCompanyLogoUpload} className="hidden" disabled={uploadingImage} />
                                        <Button type="button" variant="secondary" size="sm" onClick={() => document.getElementById('companyLogoInput')?.click()}>
                                            آپلود لوگو
                                        </Button>
                                        <p className="text-xs text-gray-400 mt-1">حداکثر ۲ مگابایت</p>
                                    </div>
                                </div>
                            </div>

                            <textarea
                                name="companyDescription"
                                value={formData.companyDescription}
                                onChange={handleChange}
                                rows={3}
                                className="w-full p-3 border rounded-xl"
                                placeholder="توضیحات کوتاه درباره فعالیت‌های شرکت..."
                            />
                            <Input label="وب‌سایت (اختیاری)" name="companyWebsite" value={formData.companyWebsite} onChange={handleChange} placeholder="https://example.com" />
                        </div>
                    </Card>
                )}

                {/* Bank Info removed as per request */}

                <div className="flex gap-4">
                    <Button type="submit" loading={saving} fullWidth size="lg">ذخیره نهایی</Button>
                    <Button type="button" variant="secondary" onClick={() => router.back()} fullWidth size="lg">انصراف</Button>
                </div>
            </form>
        </div >
    );
}
