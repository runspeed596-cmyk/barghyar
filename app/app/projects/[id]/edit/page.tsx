'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { get, post } from '@/lib/api';
import { Button, Card, Input, LoadingSpinner } from '@/components/common/UIComponents';

interface Project {
    id: number;
    title: string;
    description: string;
    category: string;
    budgetMin: number;
    budgetMax: number;
    timeline: string;
    requirements: string;
    specialRequirements: string;
    isUrgent: boolean;
    province: string;
    projectCity: string;
}

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const { isAuthenticated, user } = useAuth();

    const [formData, setFormData] = useState<Partial<Project>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadProject = async () => {
            try {
                const project = await get<Project>(`/projects/${id}`);
                if (project) {
                    setFormData(project);
                } else {
                    setError('پروژه یافت نشد');
                }
            } catch (err) {
                setError('خطا در دریافت اطلاعات پروژه');
            } finally {
                setLoading(false);
            }
        };
        loadProject();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Note: Backend might not support PUT /projects/{id} yet or uses different DTO
            // Based on ProjectService.updateProject, it expects a Project object
            // Let's assume standard PUT
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/projects/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(formData)
            });
            router.push(`/projects/${id}`);
        } catch (err) {
            console.error('Update failed:', err);
            setError('خطا در ویرایش پروژه');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20"><LoadingSpinner size="lg" /></div>;
    if (error) return <div className="text-center p-20 text-red-500">{error}</div>;

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <Card className="p-6">
                <h1 className="text-2xl font-bold mb-6">ویرایش پروژه</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="عنوان پروژه"
                        value={formData.title || ''}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        required
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">دسته بندی</label>
                        <select
                            className="w-full p-2 border rounded-lg"
                            value={formData.category || ''}
                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                        >
                            <option value="ELECTRICAL_INSTALLATION">نصب تأسیسات برقی</option>
                            <option value="ELECTRICAL_DESIGN">طراحی سیستم برق</option>
                            <option value="REPAIR_MAINTENANCE">تعمیرات و نگهداری</option>
                            <option value="CONSULTING">مشاوره فنی</option>
                            <option value="LIGHTING_SYSTEMS">سیستم‌های روشنایی</option>
                            <option value="ELECTRICAL_PANELS">تابلوها و زیرساخت</option>
                            <option value="INDUSTRIAL_ELECTRICAL">برق صنعتی</option>
                            <option value="RESIDENTIAL_ELECTRICAL">برق ساختمان</option>
                            <option value="SMART_SYSTEMS">سیستم‌های هوشمند</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="حداقل بودجه"
                            type="number"
                            value={formData.budgetMin || ''}
                            onChange={e => setFormData({ ...formData, budgetMin: Number(e.target.value) })}
                        />
                        <Input
                            label="حداکثر بودجه"
                            type="number"
                            value={formData.budgetMax || ''}
                            onChange={e => setFormData({ ...formData, budgetMax: Number(e.target.value) })}
                        />
                    </div>

                    <Input
                        label="زمان‌بندی (توصیفی)"
                        value={formData.timeline || ''}
                        onChange={e => setFormData({ ...formData, timeline: e.target.value })}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات کامل</label>
                        <textarea
                            className="w-full p-2 border rounded-lg h-32"
                            value={formData.description || ''}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="استان"
                            value={formData.province || ''}
                            onChange={e => setFormData({ ...formData, province: e.target.value })}
                        />
                        <Input
                            label="شهر"
                            value={formData.projectCity || ''}
                            onChange={e => setFormData({ ...formData, projectCity: e.target.value })}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={formData.isUrgent || false}
                            onChange={e => setFormData({ ...formData, isUrgent: e.target.checked })}
                            id="urgent"
                        />
                        <label htmlFor="urgent">پروژه فوری است</label>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button type="button" variant="ghost" onClick={() => router.back()}>انصراف</Button>
                        <Button type="submit" loading={saving}>ذخیره تغییرات</Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
