'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import authService, { User } from '@/lib/auth-service';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isClient: boolean;
    isContractor: boolean;
    isAdmin: boolean;
    loading: boolean;
    login: (username: string, password: string) => Promise<{ data: User[] }>;
    logout: () => void;
    register: (userData: Record<string, unknown>, userType: string) => Promise<unknown>;
    refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for existing session
        const savedUser = authService.getCurrentUser();
        if (savedUser) {
            setUser(savedUser);
        }
        setLoading(false);
    }, []);

    const login = async (username: string, password: string) => {
        const response = await authService.login(username, password);
        if (response.data?.[0]) {
            setUser(response.data[0]);
        }
        return response;
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const register = async (userData: Record<string, unknown>, userType: string) => {
        if (userType === 'CONTRACTOR') {
            return authService.registerContractor(userData);
        }
        return authService.registerClient(userData);
    };

    const refreshUser = () => {
        const savedUser = authService.getCurrentUser();
        if (savedUser) {
            setUser(savedUser);
        }
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isClient: user?.userType === 'CLIENT',
        isContractor: user?.userType === 'CONTRACTOR',
        isAdmin: !!user?.isAdmin,
        loading,
        login,
        logout,
        register,
        refreshUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
