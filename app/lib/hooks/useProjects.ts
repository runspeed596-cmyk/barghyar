import useSWR from 'swr';
import { get } from '@/lib/api';

// Define the fetcher function that uses your existing API wrapper
const fetcher = (url: string) => get(url).then(res => res.data);

interface UseProjectsParams {
    pageIndex?: number;
    pageSize?: number;
    search?: string;
    category?: string;
    province?: string;
    city?: string;
}

export function useProjects({
    pageIndex = 0,
    pageSize = 12,
    search = '',
    category = '',
    province = '',
    city = ''
}: UseProjectsParams) {
    // Construct the query string key for SWR
    // SWR uses this key to cache the data. If any param changes, it refetches.
    let url = `/projects?pageIndex=${pageIndex}&pageSize=${pageSize}`;

    if (search.trim()) url += `&search=${encodeURIComponent(search)}`;
    if (category) url += `&category=${category}`;
    if (province) url += `&province=${encodeURIComponent(province)}`;
    if (city) url += `&city=${encodeURIComponent(city)}`;

    const { data, error, isLoading, mutate } = useSWR(url, fetcher, {
        keepPreviousData: true, // Show previous data while fetching new page - CRITICAL for UX
        revalidateOnFocus: false, // Don't aggressive refetch on window focus
        dedupingInterval: 5000, // Cache for 5 seconds locally
    });

    return {
        projects: data ? data[0]?.content || [] : [],
        totalPages: data ? data[0]?.totalPages || 0 : 0,
        totalElements: data ? data[0]?.totalElements || 0 : 0,
        isLoading,
        isError: error,
        mutate
    };
}
