// API Service Configuration with Persian Error Messages
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ||
    (typeof window !== 'undefined'
        ? `http://${window.location.hostname}:8080/api`
        : 'http://localhost:8080/api');

// Default headers
const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
};

// Check if JWT token is expired
const isTokenExpired = (token: string): boolean => {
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
                return true;
            }
        }
        return false;
    } catch {
        return true; // Treat as expired if can't decode
    }
};

// Get auth token from localStorage (client-side only) - validates expiry
const getAuthToken = (): string | null => {
    if (typeof window === 'undefined') return null;

    const token = localStorage.getItem('token');
    if (!token) return null;

    // Check if token is expired
    if (isTokenExpired(token)) {
        console.log('API: Clearing expired token');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return null;
    }

    return token;
};

// Generate or retrieve unique visitor ID for view tracking
const getVisitorId = (): string | null => {
    if (typeof window === 'undefined') return null;

    let visitorId = localStorage.getItem('visitorId');
    if (!visitorId) {
        // Generate a unique visitor ID using timestamp and random string
        visitorId = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
        localStorage.setItem('visitorId', visitorId);
    }
    return visitorId;
};

// Persian error messages
const ERROR_MESSAGES = {
    NETWORK_ERROR: 'ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید.',
    SERVER_ERROR: 'خطای سرور رخ داد. لطفاً بعداً تلاش کنید.',
    UNAUTHORIZED: 'نشست شما منقضی شده. لطفاً دوباره وارد شوید.',
    FORBIDDEN: 'شما اجازه دسترسی به این بخش را ندارید.',
    NOT_FOUND: 'اطلاعات مورد نظر یافت نشد.',
    BAD_REQUEST: 'اطلاعات ارسالی نامعتبر است.',
    TIMEOUT: 'زمان درخواست به پایان رسید. لطفاً دوباره تلاش کنید.',
    UNKNOWN: 'خطایی رخ داد. لطفاً دوباره تلاش کنید.',
};

// Get error message based on status code
function getErrorMessage(status: number, serverMessage?: string): string {
    // If server provided a message, usually it is more specific than status code
    if (serverMessage && serverMessage !== 'Unexpected error') {
        return serverMessage;
    }

    switch (status) {
        case 400:
            return serverMessage || ERROR_MESSAGES.BAD_REQUEST; // Only use default if no server message
        case 401:
            return ERROR_MESSAGES.UNAUTHORIZED;
        case 403:
            return ERROR_MESSAGES.FORBIDDEN;
        case 404:
            return ERROR_MESSAGES.NOT_FOUND;
        case 500:
        case 502:
        case 503:
            return ERROR_MESSAGES.SERVER_ERROR;
        default:
            return serverMessage || ERROR_MESSAGES.UNKNOWN;
    }
}

// Custom error class with Persian support
// Custom error class with Persian support
export class ApiError extends Error {
    status: number;
    details?: any;
    isNetworkError?: boolean;

    constructor(message: string, status: number = 0, details?: any) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;

        // Backward compatibility for third argument being boolean
        if (typeof details === 'boolean') {
            this.isNetworkError = details;
            this.details = undefined;
        }
    }
}

// Helper function for API calls with improved error handling
async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = getAuthToken();
    const visitorId = getVisitorId();

    const headers: HeadersInit = {
        ...defaultHeaders,
        ...options.headers,
    };

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    // Add visitor ID for view tracking (unique per browser)
    if (visitorId) {
        (headers as Record<string, string>)['X-Visitor-Id'] = visitorId;
    }

    // Handle FormData (remove Content-Type to let browser set boundary)
    if (options.body instanceof FormData) {
        delete (headers as Record<string, string>)['Content-Type'];
    }

    // Add timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            let serverMessage: string | undefined;
            try {
                const errorData = await response.json();
                serverMessage = errorData.message || errorData.error;
            } catch {
                // Response is not JSON
            }

            const errorMessage = getErrorMessage(response.status, serverMessage);

            // Handle 401 - check if it's an expired JWT
            if (response.status === 401) {
                if (typeof window !== 'undefined') {
                    // Check if it's a JWT expiration error
                    const isExpiredToken = serverMessage?.toLowerCase().includes('jwt expired') ||
                        serverMessage?.toLowerCase().includes('expired') ||
                        serverMessage?.toLowerCase().includes('token');

                    // Handle 401 - Invalid Token
                    if (response.status === 401) {
                        console.log('API: 401 Unauthorized - Clearing token');
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                    }

                    // Only redirect if we're on a protected route
                    // Public routes: /, /projects, /contractors, /profiles, /blog, /login, /register
                    const protectedRoutes = ['/dashboard', '/complete-profile', '/messages', '/settings', '/notifications', '/admin'];
                    const isProtectedRoute = protectedRoutes.some(route => window.location.pathname.startsWith(route));

                    if (isProtectedRoute) {
                        // Redirect to login for protected routes
                        if (window.location.pathname.startsWith('/admin')) {
                            window.location.href = '/admin/login';
                        } else {
                            window.location.href = '/login';
                        }
                    }
                }
            }

            throw new ApiError(errorMessage, response.status, serverMessage);
        }

        // Handle empty response
        const text = await response.text();
        if (!text) {
            return {} as T;
        }

        return JSON.parse(text);
    } catch (error) {
        clearTimeout(timeoutId);

        // Handle network errors (no internet, server down, etc.)
        if (error instanceof TypeError && error.message === 'Failed to fetch') {
            throw new ApiError(ERROR_MESSAGES.NETWORK_ERROR, 0, true);
        }

        // Handle timeout
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw new ApiError(ERROR_MESSAGES.TIMEOUT, 0, true);
        }

        // Re-throw ApiError as is
        if (error instanceof ApiError) {
            throw error;
        }

        // Handle other errors
        throw new ApiError(ERROR_MESSAGES.UNKNOWN, 0);
    }
}

// GET request
export const get = <T>(endpoint: string): Promise<T> =>
    apiCall<T>(endpoint, { method: 'GET' });

// POST request
export const post = <T>(endpoint: string, data?: unknown): Promise<T> =>
    apiCall<T>(endpoint, {
        method: 'POST',
        body: data ? JSON.stringify(data) : undefined,
    });

// PUT request
export const put = <T>(endpoint: string, data?: unknown): Promise<T> =>
    apiCall<T>(endpoint, {
        method: 'PUT',
        body: data ? JSON.stringify(data) : undefined,
    });

// PATCH request
export const patch = <T>(endpoint: string, data?: unknown): Promise<T> =>
    apiCall<T>(endpoint, {
        method: 'PATCH',
        body: data ? JSON.stringify(data) : undefined,
    });

// DELETE request
export const del = <T>(endpoint: string): Promise<T> =>
    apiCall<T>(endpoint, { method: 'DELETE' });

// UPLOAD request
export const upload = <T>(endpoint: string, formData: FormData): Promise<T> =>
    apiCall<T>(endpoint, {
        method: 'POST',
        body: formData,
    });

// ========== PUBLIC API CALLS (No Authentication) ==========
// For public endpoints that should NEVER send auth tokens

const API_BASE_URL_VALUE = process.env.NEXT_PUBLIC_API_URL ||
    (typeof window !== 'undefined'
        ? `http://${window.location.hostname}:8080/api`
        : 'http://localhost:8080/api');

async function publicApiCall<T>(endpoint: string): Promise<T> {
    const visitorId = getVisitorId();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };

    // Add visitor ID for view tracking (unique per browser)
    if (visitorId) {
        headers['X-Visitor-Id'] = visitorId;
    }

    // NO Authorization header - this is public!

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(`${API_BASE_URL_VALUE}${endpoint}`, {
            method: 'GET',
            headers,
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            let serverMessage: string | undefined;
            try {
                const errorData = await response.json();
                serverMessage = errorData.message || errorData.error;
            } catch {
                // Response is not JSON
            }
            throw new ApiError(serverMessage || `HTTP ${response.status}`, response.status);
        }

        const text = await response.text();
        if (!text) return {} as T;
        return JSON.parse(text);
    } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof ApiError) throw error;
        if (error instanceof TypeError && error.message === 'Failed to fetch') {
            throw new ApiError(ERROR_MESSAGES.NETWORK_ERROR, 0, true);
        }
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw new ApiError(ERROR_MESSAGES.TIMEOUT, 0, true);
        }
        throw new ApiError(ERROR_MESSAGES.UNKNOWN, 0);
    }
}

// Public GET request - NO auth header sent
export const getPublic = <T>(endpoint: string): Promise<T> => publicApiCall<T>(endpoint);

const api = { get, getPublic, post, put, patch, del, upload, ApiError, ERROR_MESSAGES };
export default api;
