import { create } from 'zustand';
import client from '../api/client';

const useReportStore = create((set) => ({
    reports: [],
    isLoading: false,
    error: null,

    fetchReports: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await client.get('/incidents');
            set({ reports: response.data, isLoading: false });
        } catch (error) {
            console.error(error);
            set({ error: 'Failed to fetch reports', isLoading: false });
        }
    },

    addReport: (report) => set((state) => ({ reports: [report, ...state.reports] })),

    fetchAssignedIncident: async () => {
        try {
            const response = await client.get('/incidents/assigned');
            return response.data;
        } catch (error) {
            console.error('Failed to fetch assigned incident:', error);
            return null;
        }
    },
}));

export default useReportStore;
