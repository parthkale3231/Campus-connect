import api from '../api';

export const adminService = {
    // Auth - Admin login is likely handled by common auth or specific admin auth component
    // but if we need specific admin auth calls:
    login: (credentials) => api.post('/admin/auth/login', credentials),
    getMe: () => api.get('/admin/auth/me'),

    // Dashboard
    getStats: async () => {
        console.log('[FRONTEND] adminService.getStats called');
        try {
            const apiRes = await api.get('/admin/dashboard/stats');
            console.log('[FRONTEND] adminService.getStats result:', apiRes);
            return apiRes;
        } catch (error) {
            console.error('[FRONTEND] adminService.getStats FAILED:', error);
            throw error;
        }
    },
    getAnalytics: async () => {
        console.log('[FRONTEND] adminService.getAnalytics called');
        try {
            const apiRes = await api.get('/admin/dashboard/analytics');
            console.log('[FRONTEND] adminService.getAnalytics result:', apiRes);
            return apiRes;
        } catch (error) {
            console.error('[FRONTEND] adminService.getAnalytics FAILED:', error);
            throw error;
        }
    },

    // Students
    getAllStudents: (params) => {
        const query = new URLSearchParams(params).toString();
        return api.get(`/admin/students?${query}`);
    },
    getStudentDetails: (id) => api.get(`/admin/students/${id}`),
    createStudent: (data) => api.post('/admin/students', data),
    updateStudentStatus: (id, status) => api.put(`/admin/students/${id}/status`, { status }),

    // Companies
    getAllCompanies: (params) => {
        const query = new URLSearchParams(params).toString();
        return api.get(`/admin/companies?${query}`);
    },
    getCompanyDetails: (id) => api.get(`/admin/companies/${id}`),
    createCompany: (data) => api.post('/admin/companies', data),
    updateCompanyStatus: (id, status) => api.put(`/admin/companies/${id}/status`, { status }),
};
