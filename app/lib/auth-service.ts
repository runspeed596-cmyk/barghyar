import { get, post } from './api';

// User types
export interface User {
    id: string;
    username: string;
    fullName?: string;
    email?: string;
    phone?: string;
    userType: 'CLIENT' | 'CONTRACTOR' | 'ADMIN';
    isAdmin?: boolean;
    isProfileComplete?: boolean;
    token?: string;
}

interface LoginResponse {
    data: User[];
}

// ========== Authentication API ==========

export const authService = {
    // Login
    login: async (username: string, password: string): Promise<LoginResponse> => {
        const response = await post<LoginResponse>('/user/login', { username, password });
        if (response.data?.[0]?.token) {
            localStorage.setItem('token', response.data[0].token);
            localStorage.setItem('user', JSON.stringify(response.data[0]));
        }
        return response;
    },

    // Register client
    registerClient: (userData: Record<string, unknown>) =>
        post('/user/register', {
            ...userData,
            userType: 'CLIENT',
        }),

    // Register contractor
    registerContractor: (userData: Record<string, unknown>) =>
        post('/user/register', {
            ...userData,
            userType: 'CONTRACTOR',
        }),

    // Check if JWT token is expired
    isTokenExpired: (token: string): boolean => {
        try {
            // JWT tokens have 3 parts separated by dots
            const parts = token.split('.');
            if (parts.length !== 3) return true;

            // Decode payload (middle part)
            const payload = JSON.parse(atob(parts[1]));

            // Check expiry (exp is in seconds, Date.now() is in milliseconds)
            if (payload.exp) {
                const expiryTime = payload.exp * 1000;
                const now = Date.now();
                if (now >= expiryTime) {
                    console.log('Token expired at:', new Date(expiryTime).toISOString());
                    return true;
                }
            }
            return false;
        } catch (e) {
            console.error('Error checking token expiry:', e);
            return true; // Treat as expired if can't decode
        }
    },

    // Get current user (with token validation)
    getCurrentUser: (): User | null => {
        if (typeof window === 'undefined') return null;

        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (!token || !userStr) return null;

        // Check if token is expired
        if (authService.isTokenExpired(token)) {
            console.log('Clearing expired token on startup');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return null;
        }

        return JSON.parse(userStr);
    },

    // Logout
    logout: () => {
        if (typeof window === 'undefined') return;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    // Check if logged in
    isLoggedIn: (): boolean => {
        if (typeof window === 'undefined') return false;
        return !!localStorage.getItem('token');
    },

    // Get user profile
    getProfile: (userId: string) => get(`/user/${userId}`),

    // Update profile
    updateProfile: (userData: Record<string, unknown>) => post('/user/update', userData),
};

export default authService;
