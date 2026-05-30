import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const getToken = () => localStorage.getItem('token');
const getHeaders = () => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Auth Endpoints
export const authAPI = {
    sendOTP: (email) => axios.post(`${API_URL}/auth/send-otp`, { email }),
    verifyOTP: (email, otp) => axios.post(`${API_URL}/auth/verify-otp`, { email, otp }),
    register: (data) => axios.post(`${API_URL}/auth/register`, data),
    login: (email, password) => axios.post(`${API_URL}/auth/login`, { email, password }),
    forgotPassword: (email) => axios.post(`${API_URL}/auth/forgot-password`, { email }),
    resetPassword: (email, otp, password) => axios.post(`${API_URL}/auth/reset-password`, { email, otp, password }),
};

// Post Endpoints
export const postAPI = {
    getAll: (category) => axios.get(`${API_URL}/posts`, { params: { category } }),
    getById: (id) => axios.get(`${API_URL}/posts/${id}`),
    search: (q) => axios.get(`${API_URL}/posts/search`, { params: { q } }),
    create: (data) => axios.post(`${API_URL}/posts`, data, { headers: getHeaders() }),
    update: (id, data) => axios.put(`${API_URL}/posts/${id}`, data, { headers: getHeaders() }),
    like: (id) => axios.post(`${API_URL}/posts/like/${id}`, {}, { headers: getHeaders() }),
    myPosts: () => axios.get(`${API_URL}/posts/user/me`, { headers: getHeaders() }),
    drafts: () => axios.get(`${API_URL}/posts/user/drafts`, { headers: getHeaders() }),
    trash: () => axios.get(`${API_URL}/posts/user/trash`, { headers: getHeaders() }),
    delete: (id) => axios.delete(`${API_URL}/posts/delete/${id}`, { headers: getHeaders() }),
    restore: (id) => axios.put(`${API_URL}/posts/restore/${id}`, {}, { headers: getHeaders() }),
    permanentDelete: (id) => axios.delete(`${API_URL}/posts/permanent/${id}`, { headers: getHeaders() }),
    getBannedWords: () => axios.get(`${API_URL}/posts/banned-words`)
};

// Bookmark Endpoints
export const bookmarkAPI = {
    toggle: (postId) => axios.post(`${API_URL}/bookmarks/${postId}`, {}, { headers: getHeaders() }),
    getMyBookmarks: () => axios.get(`${API_URL}/bookmarks`, { headers: getHeaders() }),
    check: (postId) => axios.get(`${API_URL}/bookmarks/check/${postId}`, { headers: getHeaders() })
};

// Comment Endpoints
export const commentAPI = {
    create: (data) => axios.post(`${API_URL}/comments`, data, { headers: getHeaders() }),
    getByPost: (postId) => axios.get(`${API_URL}/comments/${postId}`),
    like: (id) => axios.put(`${API_URL}/comments/${id}/like`, {}, { headers: getHeaders() }),
    dislike: (id) => axios.put(`${API_URL}/comments/${id}/dislike`, {}, { headers: getHeaders() }),
    delete: (id) => axios.delete(`${API_URL}/comments/${id}`, { headers: getHeaders() })
};

// User Endpoints
export const userAPI = {
    getProfile: () => axios.get(`${API_URL}/users/profile`, { headers: getHeaders() }),
    updateProfile: (data) => axios.post(`${API_URL}/users/profile`, data, { headers: getHeaders() }),
    requestDeletion: () => {
        const token = getToken();
        if (!token) {
            return Promise.reject(new Error('No authentication token found. Please log in again.'));
        }
        return axios.post(`${API_URL}/users/profile/deletion-request`, {}, { headers: getHeaders() });
    },
    getNotifications: () => axios.get(`${API_URL}/users/notifications`, { headers: getHeaders() }),
    markNotificationRead: (id) => axios.post(`${API_URL}/users/notifications/read/${id}`, {}, { headers: getHeaders() }),
    markAllRead: () => axios.post(`${API_URL}/users/notifications/read-all`, {}, { headers: getHeaders() })
};

// Admin Endpoints
export const adminAPI = {
    getPendingPosts: () => axios.get(`${API_URL}/admin/pending-posts`, { headers: getHeaders() }),
    approvePost: (id, comment) => axios.post(`${API_URL}/admin/approve/${id}`, { moderationComment: comment }, { headers: getHeaders() }),
    rejectPost: (id, comment) => axios.post(`${API_URL}/admin/reject/${id}`, { moderationComment: comment }, { headers: getHeaders() }),
    deletePost: (id) => axios.delete(`${API_URL}/admin/delete/${id}`, { headers: getHeaders() }),
    getTrash: () => axios.get(`${API_URL}/admin/trash`, { headers: getHeaders() }),
    restorePost: (id) => axios.post(`${API_URL}/admin/restore/${id}`, {}, { headers: getHeaders() }),
    permanentDelete: (id) => axios.delete(`${API_URL}/admin/permanent/${id}`, { headers: getHeaders() }),
    getDashboardStats: () => axios.get(`${API_URL}/admin/dashboard-stats`, { headers: getHeaders() }),
    getUsers: () => axios.get(`${API_URL}/admin/users`, { headers: getHeaders() }),
    approveDeletion: (id) => axios.post(`${API_URL}/admin/users/${id}/approve-deletion`, {}, { headers: getHeaders() }),
    rejectDeletion: (id) => axios.post(`${API_URL}/admin/users/${id}/reject-deletion`, {}, { headers: getHeaders() }),
    deleteUser: (id) => axios.delete(`${API_URL}/admin/users/${id}`, { headers: getHeaders() })
};

// Analytics Endpoints
export const analyticsAPI = {
    getUserAnalytics: () => axios.get(`${API_URL}/analytics/user`, { headers: getHeaders() }),
    getAdminAnalytics: () => axios.get(`${API_URL}/analytics/admin`, { headers: getHeaders() })
};

// Report Endpoints
export const reportAPI = {
    create: (data) => axios.post(`${API_URL}/reports`, data, { headers: getHeaders() }),
    getAll: () => axios.get(`${API_URL}/reports`, { headers: getHeaders() }),
    updateStatus: (id, status) => axios.put(`${API_URL}/reports/${id}/status`, { status }, { headers: getHeaders() }),
    deleteContent: (id) => axios.delete(`${API_URL}/reports/${id}/content`, { headers: getHeaders() })
};
