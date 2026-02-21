import React, { useState, useEffect } from 'react';
import { get } from '@/lib/api';
import { Button, Input, LoadingSpinner } from '@/components/common/UIComponents';
import { RefreshCw } from 'lucide-react';

interface CaptchaProps {
    onChange: (id: string, code: string) => void;
}

export default function Captcha({ onChange }: CaptchaProps) {
    const [captchaImage, setCaptchaImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [code, setCode] = useState('');

    const fetchCaptcha = async () => {
        setLoading(true);
        setCode('');
        setCaptchaImage(null);
        onChange('', '');
        try {
            // Using 'any' to bypass potential type mismatch with strict generic
            const response = await get<any>('/captcha/generate') as any;

            // Check if response has data array (Standard ServiceResponse)
            const data = response?.data || response; // Fallback if wrapper is missing
            const item = Array.isArray(data) ? data[0] : data;

            if (item?.image && item?.captchaId) {
                setCaptchaImage(item.image);
                setLocalCaptchaId(item.captchaId);
            } else {
                console.error('Invalid captcha response format:', response);
            }
        } catch (error) {
            console.error('Error loading captcha', error);
        } finally {
            setLoading(false);
        }
    };

    const [localCaptchaId, setLocalCaptchaId] = useState('');

    useEffect(() => {
        fetchCaptcha();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setCode(val);
        onChange(localCaptchaId, val);
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
                <div className="relative w-40 h-14 bg-gray-100 rounded-lg border overflow-hidden flex items-center justify-center">
                    {loading ? (
                        <LoadingSpinner size="sm" />
                    ) : captchaImage ? (
                        <img src={captchaImage} alt="Captcha" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xs text-red-500">خطا</span>
                    )}
                </div>
                <Button
                    type="button"
                    variant="secondary"
                    onClick={fetchCaptcha}
                    className="p-3"
                    title="تغییر کد"
                >
                    <RefreshCw size={20} />
                </Button>
            </div>
            <Input
                label=""
                placeholder="کد امنیتی را وارد کنید"
                value={code}
                onChange={handleInputChange}
                className="text-center font-bold tracking-widest"
                required
            />
        </div>
    );
}
