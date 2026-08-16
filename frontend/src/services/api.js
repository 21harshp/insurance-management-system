import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    changePassword: (passwords) => api.post('/auth/change-password', passwords),
};

// User Management APIs (Admin)
export const userAPI = {
    getSalesManagers: () => api.get('/users/sales-managers'),
    createSalesManager: (data) => api.post('/users/sales-managers', data),
    resetPassword: (id, data) => api.put(`/users/sales-managers/${id}/reset-password`, data),
    toggleStatus: (id) => api.patch(`/users/sales-managers/${id}/toggle-status`),
    updateNotes: (id, notes) => api.patch(`/users/sales-managers/${id}/notes`, { notes }),
    updateProfile: (id, data) => api.patch(`/users/sales-managers/${id}/profile`, data),
    deleteSalesManager: (id) => api.delete(`/users/sales-managers/${id}`),
    updateMaxStaff: (id, maxStaffAllowed) => api.patch(`/users/sales-managers/${id}/max-staff`, { maxStaffAllowed }),
};

// Staff Management APIs (Sales Manager)
export const staffAPI = {
    getStaff: () => api.get('/users/staff'),
    createStaff: (data) => api.post('/users/staff', data),
    resetPassword: (id, data) => api.put(`/users/staff/${id}/reset-password`, data),
    deleteStaff: (id) => api.delete(`/users/staff/${id}`),
};

// Task Management APIs (Sales Manager & Staff)
export const taskAPI = {
    getAll: (params) => api.get('/tasks', { params }),
    create: (data) => api.post('/tasks', data),
    updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
    archive: (id) => api.patch(`/tasks/${id}/archive`),
    delete: (id) => api.delete(`/tasks/${id}`),
};

// Health Insurance APIs
export const healthInsuranceAPI = {
    getAll: (params) => api.get('/health-insurance', { params }),
    create: (data) => api.post('/health-insurance', data),
    update: (id, data) => api.put(`/health-insurance/${id}`, data),
    delete: (id, password) => api.delete(`/health-insurance/${id}`, { data: { password } }),
};

// Motor Insurance APIs
export const motorInsuranceAPI = {
    getAll: (params) => api.get('/motor-insurance', { params }),
    create: (data) => api.post('/motor-insurance', data),
    update: (id, data) => api.put(`/motor-insurance/${id}`, data),
    delete: (id, password) => api.delete(`/motor-insurance/${id}`, { data: { password } }),
};

// Life Insurance APIs
export const lifeInsuranceAPI = {
    getAll: (params) => api.get('/life-insurance', { params }),
    create: (data) => api.post('/life-insurance', data),
    update: (id, data) => api.put(`/life-insurance/${id}`, data),
    delete: (id, password) => api.delete(`/life-insurance/${id}`, { data: { password } }),
};

// File Upload API (Google Drive)
export const uploadAPI = {
    uploadPolicyCopy: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/upload/policy-copy', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};

// Document Field Extraction API (Gemini AI)
export const extractAPI = {
    extractFields: (file, insuranceType) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('insuranceType', insuranceType);
        return api.post('/extract/document', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000, // 60 second timeout for AI processing
        });
    },
};

export default api;
