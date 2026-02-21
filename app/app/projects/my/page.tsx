"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Project } from "@/lib/project-service";
import api from "@/lib/api";
import { Badge, Button, Card, LoadingSpinner } from "@/components/common/UIComponents";
import { formatDistanceToNow } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import Link from 'next/link';

export default function MyProjectsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const clientId = searchParams.get('clientId');

    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!clientId) {
            // If no clientId in param, try to get from local user (if client)
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                if (user.role === 'CLIENT') {
                    // Redirect or just fetch for this user
                    fetchProjects(user.id);
                    return;
                }
            }
            // Else error or redirect login
            setError("شناسه کارفرما یافت نشد.");
            setLoading(false);
            return;
        }

        fetchProjects(Number(clientId));
    }, [clientId]);

    const fetchProjects = async (id: number) => {
        try {
            setLoading(true);
            const res = await api.get<any>(`/projects/my?clientId=${id}`);
            // API returns ServiceResponse<Page<Project>> -> { data: [{ content: [...] }] } or similar?
            // Controller returns ServiceResponse wrapped Page.
            // ServiceResponse usually has `data` as list.
            // Page has `content`.
            // Let's inspect typical response in other pages. Usually `res.data[0].content` if it's a Page.

            // Checking ProjectController: ServiceResponse(listOf(data), HttpStatus.OK). 
            // `data` is Page<Project>.
            // So res is { data: [PageObject], ... }
            // PageObject has `content`.

            if (res && res.data && res.data[0] && res.data[0].content) {
                setProjects(res.data[0].content);
            } else if (Array.isArray(res)) {
                // Fallback if structure is different
                setProjects(res);
            } else {
                setProjects([]);
            }

        } catch (err: any) {
            setError(err.message || "خطا در دریافت پروژه‌ها");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20"><LoadingSpinner size="lg" /></div>;
    if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">پروژه‌های من</h1>
                <Button onClick={() => router.push('/projects/new')}>
                    <span className="inline-flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg> ایجاد پروژه جدید</span>
                </Button>
            </div>

            {projects.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-lg">
                    <p className="text-gray-500 mb-4">هنوز پروژه‌ای ایجاد نکرده‌اید.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <Card key={project.id} className="p-5 hover:shadow-md transition-shadow border-t-4 border-t-green-500">
                            <div className="flex justify-between items-start mb-3">
                                <Badge variant="default" className={
                                    project.status === 'OPEN' ? 'bg-green-100 text-green-700' :
                                        project.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'
                                }>
                                    {project.status === 'OPEN' ? 'فعال' :
                                        project.status === 'IN_PROGRESS' ? 'در حال اجرا' :
                                            project.status === 'COMPLETED' ? 'تکمیل شده' : project.status}
                                </Badge>
                                <span className="text-xs text-gray-400">
                                    {formatDistanceToNow(new Date(project.createdAt || new Date()), { addSuffix: true, locale: faIR })}
                                </span>
                            </div>

                            <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-1">{project.title}</h3>
                            <p className="text-gray-500 text-sm mb-4 line-clamp-2">{project.description}</p>

                            <div className="flex justify-between items-center mt-4">
                                <Link href={`/projects/${project.id}`}>
                                    <Button variant="secondary" className="w-full">
                                        مدیریت پروژه
                                    </Button>
                                </Link>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
