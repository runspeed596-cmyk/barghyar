import { post, put, del } from './api';

export const adminService = {
    // Change User Status (SUSPENDED, BANNED, ACTIVE)
    changeStatus: (userId: number | string, status: string) =>
        put(`/admin/users/${userId}/status?status=${status}`),

    // Change User Role (CLIENT, CONTRACTOR, ADMIN)
    changeRole: (userId: number | string, role: string) =>
        put(`/admin/users/${userId}/role?role=${role}`),

    // Reset Password
    resetPassword: (userId: number | string, password: string) =>
        post(`/admin/users/${userId}/reset-password`, { password }),

    // Soft Delete
    softDelete: (userId: number | string) =>
        del(`/admin/users/${userId}/soft`),
};
