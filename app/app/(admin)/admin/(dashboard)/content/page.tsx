'use client';

import { useEffect, useState } from 'react';
import { get, post, del, put } from '@/lib/api'; // Added put
import { Edit, Trash, Plus, Image as ImageIcon, Save, X, Eye } from 'lucide-react';
import RichEditor from '@/components/admin/RichEditor';
import { LoadingSpinner, Badge } from '@/components/common/UIComponents';

interface Blog {
    id: number;
    title: string;
    description?: string; // Legacy field match
    content?: string; // New field
    summary?: string;
    coverImage?: string; // New preferred field
    image?: string; // Legacy field
    visitCount: number;
    createdAt: string;
    publishedAt?: string;
    isPublished: boolean;
    slug: string;
}

interface PageResponse {
    content: Blog[];
    totalPages: number;
}

interface ServiceResponse {
    data: PageResponse[];
    status: string;
}

export default function AdminContentPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        summary: '',
        content: '',
        coverImage: '', // Changed from 'image' to 'coverImage'
        isPublished: true,
        slug: ''
    });

    const fetchBlogs = async () => {
        setLoading(true);
        try {
            const response = await get<ServiceResponse>('/admin/blog/posts');
            if (response.data && response.data.length > 0) {
                setBlogs(response.data[0].content);
            }
        } catch (error) {
            console.error('Failed to fetch blogs:', error);
        } finally {
            setLoading(false);
        }
    };

    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);
        const file = e.target.files[0];
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        try {
            // Using direct fetch for upload
            const token = localStorage.getItem('token');
            const apiBase = typeof window !== 'undefined' ? `http://${window.location.hostname}:8080/api` : 'http://localhost:8080/api';
            const res = await fetch(`${apiBase}/files/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataUpload
            });
            const data = await res.json();

            if (res.ok && data.data && data.data.length > 0) {
                setFormData(prev => ({ ...prev, coverImage: data.data[0].url })); // Changed from 'image' to 'coverImage'
            } else {
                alert('آپلود تصویر با خطا مواجه شد');
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('خطا در آپلود تصویر');
        } finally {
            setUploading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Use 'content' primarily, fallback to description for legacy if needed
            const payload = {
                ...formData,
                // Ensure content is set
                content: formData.content, // handle rich editor output
                description: formData.content // Backup for legacy if backend uses it
            };

            if (editId) {
                await put(`/admin/blog/posts/${editId}`, payload);
            } else {
                await post('/admin/blog/posts', payload);
            }

            fetchBlogs();
            setIsEditing(false);
            resetForm();
        } catch {
            alert('خطا در ذخیره مطلب');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('آیا از حذف این مطلب اطمینان دارید؟')) return;
        try {
            await del(`/admin/blog/posts/${id}`);
            fetchBlogs();
        } catch {
            alert('خطا در حذف مطلب');
        }
    };

    const startEdit = (blog: Blog) => {
        setEditId(blog.id);
        const coverImage = blog.coverImage || blog.image || ''; // Fix type error with fallback
        setFormData({
            title: blog.title,
            summary: blog.summary || '',
            content: blog.content || blog.description || '',
            coverImage: coverImage,
            isPublished: blog.isPublished,
            slug: blog.slug || ''
        });
        setIsEditing(true);
    };

    const resetForm = () => {
        setEditId(null);
        setFormData({ title: '', summary: '', content: '', coverImage: '', isPublished: true, slug: '' }); // Changed from 'image' to 'coverImage'
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مدیریت وبلاگ</h1>
                    <p className="text-gray-500 mt-1">مدیریت مقالات و اخبار سایت</p>
                </div>
                {!isEditing && (
                    <button
                        onClick={() => { resetForm(); setIsEditing(true); }}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> مطلب جدید
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-6 animate-in slide-in-from-top-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-800">{editId ? 'ویرایش مطلب' : 'افزودن مطلب جدید'}</h3>
                        <button onClick={() => { setIsEditing(false); resetForm(); }} className="text-gray-400 hover:text-gray-600">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان مقاله</label>
                                    <input
                                        type="text"
                                        className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                        placeholder="مثلا: معرفی سیستم‌های هوشمند..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">خلاصه (SEO)</label>
                                    <textarea
                                        className="w-full p-2.5 border border-gray-300 rounded-lg text-sm h-24 focus:ring-2 focus:ring-emerald-500 outline-none"
                                        value={formData.summary}
                                        onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                                        placeholder="توضیح کوتاهی که در لیست نمایش داده می‌شود..."
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="published"
                                        checked={formData.isPublished}
                                        onChange={e => setFormData({ ...formData, isPublished: e.target.checked })}
                                        className="w-4 h-4 text-emerald-600 rounded"
                                    />
                                    <label htmlFor="published" className="text-sm font-medium text-gray-700">انتشار در سایت</label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">تصویر شاخص</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center bg-gray-50 h-full relative">
                                    {formData.coverImage ? (
                                        <div className="relative w-full h-48 rounded-lg overflow-hidden group">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={formData.coverImage} alt="Preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center">
                                                <button type="button" onClick={() => setFormData({ ...formData, coverImage: '' })} className="text-white bg-red-500 p-2 rounded-full">
                                                    <Trash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center">
                                            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                            <p className="text-sm text-gray-500 mb-2">تصویر را اینجا بکشید یا انتخاب کنید</p>
                                        </div>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        disabled={!!formData.coverImage}
                                    />

                                    {uploading && (
                                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-xl z-20">
                                            <LoadingSpinner />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">محتوای اصلی</label>
                            <RichEditor
                                content={formData.content}
                                onChange={(html) => setFormData({ ...formData, content: html })}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <button type="button" onClick={() => { setIsEditing(false); resetForm(); }} className="px-6 py-2.5 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition font-medium">انصراف</button>
                            <button type="submit" className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2 font-medium shadow-sm hover:shadow-md">
                                <Save className="w-4 h-4" /> {editId ? 'بروزرسانی مطلب' : 'انتشار مطلب'}
                            </button>
                        </div>
                    </form>
                </div >
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full py-20 flex justify-center"><LoadingSpinner size="lg" /></div>
                    ) : blogs.length === 0 ? (
                        <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-gray-300">
                            <div className="text-gray-400 mb-2"><svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></div>
                            <h3 className="text-lg font-medium text-gray-900">هنوز مطلبی ندارید</h3>
                            <p className="text-gray-500 mt-1">اولین مقاله خود را بنویسید</p>
                        </div>
                    ) : (
                        blogs.map((blog) => (
                            <div key={blog.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all group flex flex-col h-full">
                                <div className="h-48 bg-gray-200 relative overflow-hidden">
                                    {blog.coverImage ? ( // Changed from 'image' to 'coverImage'
                                        /* eslint-disable-next-line @next/next/no-img-element */
                                        <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> // Changed from 'image' to 'coverImage'
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                                            <ImageIcon className="w-12 h-12 opacity-20" />
                                        </div>
                                    )}
                                    <div className="absolute top-2 right-2">
                                        <Badge variant={blog.isPublished ? 'success' : 'warning'}>
                                            {blog.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="font-bold text-gray-800 text-lg mb-2 line-clamp-2 leading-snug">{blog.title}</h3>
                                    <div className="text-gray-500 text-sm line-clamp-3 mb-4 flex-1">
                                        {blog.summary || blog.description?.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...'}
                                    </div>

                                    <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                            <Eye className="w-3 h-3" /> {blog.visitCount} بازدید
                                        </span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => startEdit(blog)}
                                                className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                                title="ویرایش"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(blog.id)}
                                                className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                                title="حذف"
                                            >
                                                <Trash className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div >
    );
}
