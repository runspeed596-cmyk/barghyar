'use client';

import { useState, useEffect, useCallback } from 'react';
import { projectService, proposalService, paymentService, Project, Proposal } from '@/lib/project-service';

// ========== useProjects Hook ==========
interface UseProjectsOptions {
    page?: number;
    size?: number;
    category?: string;
    search?: string;
}

export function useProjects(options: UseProjectsOptions = {}) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [totalPages, setTotalPages] = useState(0);
    const [page, setPage] = useState(options.page || 0);

    const fetchProjects = useCallback(async () => {
        try {
            setLoading(true);
            const response = await projectService.getProjects(
                page,
                options.size || 10,
                options.category,
                options.search
            );
            setProjects(response.content || []);
            setTotalPages(response.totalPages || 0);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [page, options.size, options.category, options.search]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    return {
        projects,
        loading,
        error,
        page,
        totalPages,
        setPage,
        refresh: fetchProjects,
    };
}

// ========== useProject Hook (single project) ==========
export function useProject(projectId: string | undefined) {
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!projectId) return;

        const fetchProject = async () => {
            try {
                setLoading(true);
                const response = await projectService.getProject(projectId);
                setProject(response.data?.[0] || null);
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [projectId]);

    return { project, loading, error };
}

// ========== useProposals Hook ==========
export function useProposals(projectId: string | undefined) {
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProposals = useCallback(async () => {
        if (!projectId) return;

        try {
            setLoading(true);
            const response = await proposalService.getProjectProposals(projectId);
            setProposals(response.content || []);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchProposals();
    }, [fetchProposals]);

    const submitProposal = async (proposalData: Partial<Proposal>) => {
        if (!projectId) return;
        const response = await proposalService.submitProposal(projectId, proposalData);
        await fetchProposals();
        return response;
    };

    return {
        proposals,
        loading,
        error,
        refresh: fetchProposals,
        submitProposal,
    };
}

// ========== usePayment Hook ==========
interface Escrow {
    id: string;
    status: string;
    amount: number;
}

export function usePayment(escrowId: string | undefined) {
    const [escrow, setEscrow] = useState<Escrow | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchEscrowStatus = useCallback(async () => {
        if (!escrowId) return;

        try {
            setLoading(true);
            const response = await paymentService.getEscrowStatus(escrowId) as Escrow;
            setEscrow(response);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [escrowId]);

    useEffect(() => {
        fetchEscrowStatus();
    }, [fetchEscrowStatus]);

    const initiatePayment = async (paymentData: Record<string, unknown>) => {
        if (!escrowId) return;
        const response = await paymentService.initiateEscrowPayment(escrowId, paymentData);
        // Redirect to IDPay payment link
        if (response.paymentLink && typeof window !== 'undefined') {
            window.location.href = response.paymentLink;
        }
        return response;
    };

    return {
        escrow,
        loading,
        error,
        refresh: fetchEscrowStatus,
        initiatePayment,
    };
}
