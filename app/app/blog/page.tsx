"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { Search, Calendar, User, Tag } from 'lucide-react';

export default function BlogPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCategory, search]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (search) params.search = search;
            if (selectedCategory) params.category = selectedCategory;

            const [postsRes, catsRes] = await Promise.all([
                api.get('/blog', { params }),
                api.get('/blog/categories')
            ]) as any[];

            setPosts(postsRes.data[0]?.content || []);
            setCategories(catsRes.data[0] || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-secondary-900">مجله آموزشی و خبری</h1>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar */}
                <div className="w-full md:w-1/4 space-y-6">
                    {/* Search */}
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-secondary-100">
                        <h3 className="font-semibold mb-4">جستجو</h3>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="جستجو در مقالات..."
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <Search className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                        </div>
                    </div>

                    {/* Categories */}
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-secondary-100">
                        <h3 className="font-semibold mb-4">دسته‌بندی‌ها</h3>
                        <ul className="space-y-2">
                            <li>
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`w-full text-right px-3 py-2 rounded-lg transition-colors ${!selectedCategory ? 'bg-primary-50 text-primary-600 font-medium' : 'hover:bg-gray-50'}`}
                                >
                                    همه مطالب
                                </button>
                            </li>
                            {categories.map((cat: any) => (
                                <li key={cat.id}>
                                    <button
                                        onClick={() => setSelectedCategory(cat.slug)}
                                        className={`w-full text-right px-3 py-2 rounded-lg transition-colors ${selectedCategory === cat.slug ? 'bg-primary-50 text-primary-600 font-medium' : 'hover:bg-gray-50'}`}
                                    >
                                        {cat.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Posts Grid */}
                <div className="w-full md:w-3/4">
                    {loading ? (
                        <div className="text-center py-12 text-gray-500">در حال بارگزاری...</div>
                    ) : posts.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                            هیچ مقاله‌ای یافت نشد.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {posts.map((post: any) => (
                                <Link key={post.id} href={`/blog/${post.slug || post.id}`} className="group bg-white rounded-xl shadow-sm border border-secondary-100 overflow-hidden hover:shadow-md transition-shadow">
                                    <div className="aspect-video bg-gray-200 relative overflow-hidden">
                                        {post.coverImage ? (
                                            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400">
                                                <Tag className="w-12 h-12" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5">
                                        <div className="flex items-center gap-2 text-xs text-secondary-500 mb-3">
                                            <span className="bg-primary-50 text-primary-700 px-2 py-1 rounded-md">{post.category?.name || 'عمومی'}</span>
                                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(post.publishedAt || post.createdAt).toLocaleDateString('fa-IR')}</span>
                                        </div>
                                        <h2 className="text-xl font-bold text-secondary-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
                                            {post.title}
                                        </h2>
                                        <p className="text-secondary-600 text-sm line-clamp-3 mb-4">
                                            {post.summary}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-secondary-400 pt-4 border-t border-gray-100">
                                            <div className="flex items-center gap-1">
                                                <User className="w-3 h-3" />
                                                {post.author?.fullName || post.author?.username || 'نویسنده'}
                                            </div>
                                            <span>خواندن: ۵ دقیقه</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
