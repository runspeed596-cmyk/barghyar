import { get, post, put, del } from './api';

// Types
export interface Project {
    id: string;
    title: string;
    description: string;
    category: string;
    status: 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    budgetMin?: number;
    budgetMax?: number;
    deadline?: string;
    isUrgent?: boolean;
    clientId?: string;
    clientName?: string;
    contractorId?: string;
    proposalCount?: number;
    viewCount?: number;
    percentComplete?: number;
    createdAt?: string;
}

export interface Proposal {
    id: string;
    projectId: string;
    contractorId: string;
    contractorName?: string;
    amount: number;
    duration: number;
    description: string;
    status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
    createdAt?: string;
}

interface PaginatedResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number;
}

// ========== Project API ==========

export const projectService = {
    // Get all open projects
    getProjects: (page = 0, size = 10, category?: string | null, search?: string | null) => {
        let url = `/projects?page=${page}&size=${size}`;
        if (category) url += `&category=${category}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        return get<PaginatedResponse<Project>>(url);
    },

    // Get single project
    getProject: (id: string) => get<{ data: Project[] }>(`/projects/${id}`),

    // Get my projects (as client)
    getMyProjects: (clientId: string, page = 0, size = 10) =>
        get<PaginatedResponse<Project>>(`/projects/my?clientId=${clientId}&page=${page}&size=${size}`),

    // Get assigned projects (as contractor)
    getAssignedProjects: (contractorId: string, page = 0, size = 10) =>
        get<PaginatedResponse<Project>>(`/projects/assigned?contractorId=${contractorId}&page=${page}&size=${size}`),

    // Get urgent projects
    getUrgentProjects: (page = 0, size = 10) =>
        get<PaginatedResponse<Project>>(`/projects/urgent?page=${page}&size=${size}`),

    // Create project
    createProject: (projectData: Partial<Project>) => post('/projects', projectData),

    // Publish project
    publishProject: (id: string) => post(`/projects/${id}/publish`),

    // Select proposal (accept contractor)
    selectProposal: (projectId: string, proposalId: string) =>
        post(`/projects/${projectId}/select-proposal/${proposalId}`),

    // Mark project as complete
    completeProject: (id: string) => post(`/projects/${id}/complete`),

    // Cancel project
    cancelProject: (id: string) => post(`/projects/${id}/cancel`),

    // Update progress
    updateProgress: (id: string, percentComplete: number) =>
        put(`/projects/${id}/progress`, { percentComplete }),
};

// ========== Proposal API ==========

export const proposalService = {
    // Get proposals for a project
    getProjectProposals: (projectId: string, page = 0, size = 10) =>
        get<PaginatedResponse<Proposal>>(`/projects/${projectId}/proposals?page=${page}&size=${size}`),

    // Get my proposals (as contractor)
    getMyProposals: (contractorId: string, page = 0, size = 10) =>
        get<PaginatedResponse<Proposal>>(`/proposals/my?contractorId=${contractorId}&page=${page}&size=${size}`),

    // Get single proposal
    getProposal: (id: string) => get<Proposal>(`/proposals/${id}`),

    // Submit proposal
    submitProposal: (projectId: string, proposalData: Partial<Proposal>) =>
        post(`/projects/${projectId}/proposals`, proposalData),

    // Update proposal
    updateProposal: (id: string, proposalData: Partial<Proposal>) =>
        put(`/proposals/${id}`, proposalData),

    // Withdraw proposal
    withdrawProposal: (id: string) => del(`/proposals/${id}`),
};

// ========== Payment API (IDPay Integration) ==========

export const paymentService = {
    // Initiate escrow payment 🔗 IDPay
    initiateEscrowPayment: (escrowId: string, paymentData: Record<string, unknown>) =>
        post<{ paymentLink?: string }>(`/payments/escrow/${escrowId}/pay`, paymentData),

    // Get escrow status
    getEscrowStatus: (escrowId: string) => get(`/payments/escrow/${escrowId}`),

    // Check transaction status 🔗 IDPay
    getTransactionStatus: (orderId: string) => get(`/payments/transactions/${orderId}/status`),

    // Release escrow (internal)
    releaseEscrow: (escrowId: string) => post(`/payments/escrow/${escrowId}/release`),

    // Dispute escrow (internal)
    disputeEscrow: (escrowId: string, reason: string) =>
        post(`/payments/escrow/${escrowId}/dispute`, { reason }),
};

export default { projectService, proposalService, paymentService };
