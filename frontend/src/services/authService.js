import apiRequest from './api';

export const authService = {
  register: async (userData) => {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: userData,
    });
    if (response.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response;
  },

  login: async (credentials) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
    if (response.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response;
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  getMe: async () => {
    return await apiRequest('/auth/me', {
      method: 'GET',
    });
  },

  getUsers: async () => {
    return await apiRequest('/users', {
      method: 'GET',
    });
  },

  getUserById: async (id) => {
    return await apiRequest(`/users/${id}`, {
      method: 'GET',
    });
  },

  updateUser: async (id, userData) => {
    return await apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: userData,
    });
  },

  deleteUser: async (id) => {
    return await apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

export default authService;
