"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Calendar, User, Clock, MessagesSquare, ThumbsUp, Share2 } from 'lucide-react';

export default function BlogPostDetail() {
    const params = useParams();
    const idOrSlug = params.id as string;

    const [post, setPost] = useState<any>(null);
    const [comments, setComments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (idOrSlug) {
            fetchPost();
        }
    }, [idOrSlug]);

    const fetchPost = async () => {
        setLoading(true);
        try {
            const res = await api.get<any>(`/blog/${idOrSlug}`);
            const postData = res.data?.[0]; // Corrected access
            setPost(postData);

            // Fetch comments and related posts if post exists
            if (postData?.id) {
                const [commentsRes, relatedRes] = await Promise.all([
                    api.get<any>(`/blog/${postData.id}/comments`),
                    api.get<any>(`/blog/${postData.id}/related`)
                ]);
                setComments(commentsRes.data?.[0] || []);
                setPost((prev: any) => ({ ...prev, relatedPosts: relatedRes.data?.[0] || [] }));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const submitComment = async () => {
        if (!newComment.trim()) return;
        setSubmitting(true);
        try {
            await api.post(`/blog/${post.id}/comments`, { content: newComment });
            setNewComment('');
            alert('نظر شما با موفقیت ثبت شد و پس از تایید نمایش داده می‌شود.');
        } catch (error) {
            console.error(error);
            alert('خطا در ثبت نظر. لطفا وارد حساب کاربری خود شوید.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20">در حال بارگزاری...</div>;
    if (!post) return <div className="flex justify-center p-20 text-red-500">مقاله یافت نشد.</div>;

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                        {post.category?.name || 'عمومی'}
                    </span>
                    <span className="text-secondary-400 text-sm flex items-center gap-1">
                        <Calendar className="w-4 h-4" /> {new Date(post.publishedAt || post.createdAt).toLocaleDateString('fa-IR')}
                    </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-secondary-900 leading-tight mb-6">
                    {post.title}
                </h1>
                <div className="flex items-center justify-between border-b pb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
                            {post.author?.profileImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={post.author.profileImage} alt={post.author.fullName} className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-6 h-6 m-2 text-gray-500" />
                            )}
                        </div>
                        <div>
                            <p className="font-semibold text-secondary-900">{post.author?.fullName || post.author?.username}</p>
                            <p className="text-xs text-secondary-500">نویسنده</p>
                        </div>
                    </div>
                    <div className="flex gap-4 text-secondary-500">
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(window.location.href);
                                alert('لینک مقاله کپی شد');
                            }}
                            className="hover:text-primary-600 transition-colors"
                        >
                            <Share2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Cover Image */}
            {post.coverImage && (
                <div className="rounded-2xl overflow-hidden shadow-lg mb-10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.coverImage} alt={post.title} className="w-full object-cover max-h-[500px]" />
                </div>
            )}

            {/* Content */}
            <article className="prose prose-lg prose-indigo max-w-none text-secondary-800 mb-12">
                <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </article>

            {/* Tags */}
            {post.tags && (
                <div className="flex flex-wrap gap-2 mb-12">
                    {post.tags.split(',').map((tag: string) => (
                        <span key={tag} className="px-3 py-1 bg-gray-100 text-secondary-600 rounded-lg text-sm hover:bg-gray-200 cursor-pointer transition-colors">
                            #{tag.trim()}
                        </span>
                    ))}
                </div>
            )}

            {/* Related Posts */}
            {post.relatedPosts && post.relatedPosts.length > 0 && (
                <div className="mb-12">
                    <h3 className="text-xl font-bold mb-6 text-secondary-900 border-r-4 border-primary-500 pr-3">مقاله‌های مرتبط</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {post.relatedPosts.map((related: any) => (
                            <a key={related.id} href={`/blog/${related.slug || related.id}`} className="group block bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-all">
                                <div className="aspect-video bg-gray-200 relative">
                                    {related.coverImage && <img src={related.coverImage} alt={related.title} className="w-full h-full object-cover" />}
                                </div>
                                <div className="p-4">
                                    <h4 className="font-bold text-secondary-900 group-hover:text-primary-600 transition-colors line-clamp-2">{related.title}</h4>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* Comments */}
            <div className="bg-gray-50 rounded-2xl p-6 md:p-8">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <MessagesSquare className="w-6 h-6 text-primary-600" />
                    نظرات کاربران ({comments.length})
                </h3>

                {/* Add Comment */}
                <div className="mb-8 bg-white p-4 rounded-xl shadow-sm">
                    <textarea
                        className="w-full border-none focus:ring-0 resize-none text-secondary-700 placeholder-gray-400"
                        rows={3}
                        placeholder="دیدگاه خود را بنویسید..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                    />
                    <div className="flex justify-end mt-2 pt-2 border-t">
                        <button
                            disabled={submitting}
                            onClick={submitComment}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            {submitting ? 'در حال ثبت...' : 'ارسال دیدگاه'}
                        </button>
                    </div>
                </div>

                {/* Comments List */}
                <div className="space-y-6">
                    {comments.map((comment) => (
                        <div key={comment.id} className="flex gap-4">
                            <div className="w-10 h-10 bg-white rounded-full flex-shrink-0 flex items-center justify-center border text-gray-400 font-bold">
                                {comment.user?.fullName?.[0] || 'U'}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-secondary-900">{comment.user?.fullName || 'کاربر مهمان'}</span>
                                    <span className="text-xs text-secondary-400">{new Date(comment.createdAt).toLocaleDateString('fa-IR')}</span>
                                </div>
                                <p className="text-secondary-600 text-sm">{comment.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
