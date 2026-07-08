import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPath";

export const authApi = {
  login: async (credentials) => {
    const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, credentials);
    return response.data;
  },
};
// Future endpoints you'll likely need based on your db schema
// register: async (data) => await api.post('/auth/register', data),
// resetPassword: async (data) => await api.post('/auth/reset-password', data),
// getMe: async () => await api.get('/auth/me'),