"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, User } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { TextInput, Button } from '@/components/ui/FormElements';
import api from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function LoginPage() {
    const router = useRouter();
    const { t } = useLanguage();
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        identifier: '',
        password: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg('');

        try {
            const { data } = await api.post('/auth/login', {
                identifier: formData.identifier,
                password: formData.password,
            });

            if (data.success && data.data) {
                const accessToken = data.data.access_token;
                localStorage.setItem('access_token', accessToken);
                if (data.data.refresh_token) {
                    localStorage.setItem('refresh_token', data.data.refresh_token);
                }

                const { data: userData } = await api.get('/users/me', {
                    headers: { Authorization: `Bearer ${accessToken}` }
                });

                if (userData.success && userData.data) {
                    localStorage.setItem('cached_user_profile', JSON.stringify(userData.data));
                    router.push(userData.data.role === 'ADMIN' ? '/admin/users' : '/dashboard');
                } else {
                    router.push('/dashboard');
                }
            } else {
                throw new Error(t('auth_login_fail'));
            }

        } catch (error: any) {
            setErrorMsg(error.response?.data?.message || error.message || t('auth_error'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            subtitleBlock1={t('auth_sub_login_1')}
            subtitleBlock2={t('auth_sub_login_2')}
            subtitleBlock3={t('auth_sub_login_3')}
            formMaxWidth="600px"
        >
            <div className="flex flex-col h-full">
                <div className="mb-8 lg:mb-10">
                    <h2 className="text-4xl lg:text-[3rem] font-black text-brand-brown tracking-tight leading-none mb-2">{t('auth_login_title')}</h2>
                    <p className="text-brand-text/60 font-medium text-sm lg:text-base">{t('auth_login_subtitle')}</p>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col pt-2 border-t border-brand-text/5">
                    {errorMsg && (
                        <div className="p-3 mb-4 text-sm text-red-500 bg-red-50 rounded-lg">
                            {errorMsg}
                        </div>
                    )}
                    <TextInput
                        name="identifier"
                        label={t('auth_email_label')}
                        type="text"
                        placeholder={t('auth_email_placeholder')}
                        required
                        icon={User}
                        value={formData.identifier}
                        onChange={handleChange}
                        className="mb-5 lg:mb-6 mt-4 lg:mt-6"
                    />

                    <TextInput
                        name="password"
                        label={t('auth_password_label')}
                        rightLabel={<Link href="/forgot-password" className="text-[10px] font-bold text-brand-brown tracking-widest uppercase hover:underline underline-offset-4">{t('auth_forgot_link')}</Link>}
                        type={showPassword ? "text" : "password"}
                        placeholder="........"
                        required
                        icon={Lock}
                        rightIcon={
                            <div onClick={() => setShowPassword(!showPassword)} className="p-1">
                                {showPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
                            </div>
                        }
                        value={formData.password}
                        onChange={handleChange}
                        className="mb-6 lg:mb-8"
                    />

                    <Button type="submit" disabled={isLoading} rightIcon={isLoading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}>
                        {isLoading ? t('auth_login_loading') : t('auth_login_btn')}
                    </Button>

                    {/* <div className="my-6 lg:my-8 border-t border-brand-text/10 w-full relative">
                        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-transparent px-2 text-[10px] text-brand-text/30 font-bold">CYANGWA</span>
                    </div> */}

                    {/* <Button variant="google" type="button" rightIcon={
                        <div className="w-5 h-5 flex items-center justify-center bg-white rounded-full ml-2">
                            <svg viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                        </div>
                    }>
                        KOMEZA NA GOOGLE
                    </Button> */}

                    <div className="mt-8 lg:mt-10 text-center text-[10px] lg:text-xs font-bold text-brand-text/60 tracking-widest uppercase">
                        {t('auth_no_account')} <Link href="/register" className="text-brand-brown hover:underline underline-offset-4">{t('auth_register_link')}</Link>
                    </div>
                </form>
            </div>
        </AuthLayout>
    );
}
