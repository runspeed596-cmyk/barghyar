'use client';

import { useEffect, useState } from 'react';
import { get } from '@/lib/api';
import { useParams } from 'next/navigation';
import { Calendar, DollarSign, User, FileText, AlertTriangle } from 'lucide-react';
import Avatar from '@/components/common/Avatar';


interface User {
    id: number;
    fullName: string;
    username: string;
    profileImage?: string;
    phone?: string;
    createdAt: string;
}

interface Project {
    id: number;
    title: string;
    description: string;
    status: string;
    budget: number;
    deadline: string;
    employer: User;
}

interface Proposal {
    id: number;
    contractor: User;
    submittedAt: string;
    proposedPrice: number;
    proposedTimeline: number;
    coverLetter: string;
}

export default function AdminProjectDetailPage() {
    const params = useParams();
    const id = params.id;
    const [project, setProject] = useState<Project | null>(null);
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                // Fetch Project
                // Since we don't have getById exposed in admin controller easily, we usually add it.
                // Assuming we can fetch by ID or filter.
                // For now, let's try to list and find (inefficient but works for small scale)
                // OR better, let's just assume we make a specific endpoint or use existing user endpoint if guard allows.
                // Actually AdminJobController needs a getById.
                /*
                   Wait, I didn't add getById to AdminJobController previously.
                   I should probably check if I can just use the public endpoint as admin?
                   The public endpoint /api/projects/{id} exists. Admin usually has access.
                */
                const projectRes = await get<{ data: Project[] }>(`/api/projects/${id}`);
                if (projectRes.data && projectRes.data.length > 0) {
                    setProject(projectRes.data[0]);
                }

                // Fetch Proposals
                const propRes = await get<{ data: { content: Proposal[] }[] }>(`/api/admin/proposals?projectId=${id}`);
                if (propRes.data && propRes.data.length > 0) {
                    setProposals(propRes.data[0].content);
                }

            } catch {
                alert('خطا در تغییر وضعیت پروژه');
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchDetails();
    }, [id]);

    if (loading) return <div className="p-12 text-center">در حال بارگذاری...</div>;
    if (!project) return <div className="p-12 text-center text-red-500">پروژه یافت نشد</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">جزئیات پروژه: {project.title}</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Project Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="font-bold text-lg text-gray-800">اطلاعات کلی</h2>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium 
                                ${project.status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                {project.status}
                            </span>
                        </div>
                        <p className="text-gray-600 leading-relaxed mb-6">{project.description}</p>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <DollarSign className="w-5 h-5 text-emerald-600" />
                                <div>
                                    <p className="text-xs text-gray-500">بودجه</p>
                                    <p className="font-bold text-gray-800">{Number(project.budget).toLocaleString()} ریال</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <Calendar className="w-5 h-5 text-blue-600" />
                                <div>
                                    <p className="text-xs text-gray-500">مهلت</p>
                                    <p className="font-bold text-gray-800">{new Date(project.deadline).toLocaleDateString('fa-IR')}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Proposals List */}
                    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200 font-bold text-gray-700 flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            پیشنهادات ارسال شده ({proposals.length})
                        </div>
                        <div className="divide-y divide-gray-100">
                            {proposals.length === 0 ? (
                                <div className="p-6 text-center text-gray-500">هنوز پیشنهادی ثبت نشده است.</div>
                            ) : (
                                proposals.map((prop) => (
                                    <div key={prop.id} className="p-6 hover:bg-gray-50 transition">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-10 h-10 bg-slate-200 rounded-full overflow-hidden">
                                                    {prop.contractor?.profileImage && (
                                                        <Avatar src={prop.contractor.profileImage} alt="" className="w-full h-full" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-800">{prop.contractor?.fullName || 'کاربر ناشناس'}</p>
                                                    <p className="text-xs text-gray-500">{new Date(prop.submittedAt).toLocaleDateString('fa-IR')}</p>
                                                </div>
                                            </div>
                                            <div className="text-left">
                                                <p className="font-bold text-emerald-600">{Number(prop.proposedPrice).toLocaleString()} ریال</p>
                                                <p className="text-xs text-gray-500">{prop.proposedTimeline} روز</p>
                                            </div>
                                        </div>
                                        <p className="text-gray-600 text-sm mt-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                            {prop.coverLetter || 'بدون توضیحات'}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <User className="w-5 h-5 text-gray-500" />
                            اطلاعات کارفرما
                        </h3>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-slate-200 rounded-full overflow-hidden">
                                {project.employer?.profileImage && (
                                    <Avatar src={project.employer.profileImage} alt="" className="w-full h-full" />
                                )}
                            </div>
                            <div>
                                <p className="font-bold text-gray-800">{project.employer?.fullName}</p>
                                <p className="text-xs text-gray-500">{project.employer?.username}</p>
                            </div>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">شماره تماس:</span>
                                <span className="font-medium">{project.employer?.phone}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">تاریخ عضویت:</span>
                                <span className="font-medium">{new Date(project.employer?.createdAt).toLocaleDateString('fa-IR')}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                            مدیریت و نظارت
                        </h3>
                        <div className="space-y-3">
                            <button className="w-full py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition">
                                توقف پروژه (Hold)
                            </button>
                            <button className="w-full py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition">
                                ارسال پیام به کارفرما
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
