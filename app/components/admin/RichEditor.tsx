'use client';

// TEMPORARY MOCK EDITOR
// Replaces Tiptap due to installation issues.
// This allows the project to build.

import { FileText } from 'lucide-react';

interface RichEditorProps {
    content: string;
    onChange: (html: string) => void;
}

export default function RichEditor({ content, onChange }: RichEditorProps) {
    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-yellow-50 border-b border-yellow-100 p-3 flex items-center gap-2 text-yellow-700 text-sm">
                <FileText className="w-4 h-4" />
                <span>ویرایشگر پیشرفته موقتاً غیرفعال است (مشکل در نصب کتابخانه). لطفاً از متن ساده استفاده کنید.</span>
            </div>
            <textarea
                className="w-full p-4 min-h-[300px] outline-none resize-y text-gray-700 leading-relaxed"
                value={content}
                onChange={(e) => onChange(e.target.value)}
                placeholder="متن خود را اینجا بنویسید..."
            />
        </div>
    );
}
