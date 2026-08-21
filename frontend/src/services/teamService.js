import apiRequest from './api';

export const teamService = {
  createTeam: async (teamData) => {
    return await apiRequest('/teams', {
      method: 'POST',
      body: teamData,
    });
  },

  getTeams: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.game) params.append('game', filters.game);
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/teams${queryString}`, {
      method: 'GET',
    });
  },

  getTeamById: async (id) => {
    return await apiRequest(`/teams/${id}`, {
      method: 'GET',
    });
  },

  updateTeam: async (id, teamData) => {
    return await apiRequest(`/teams/${id}`, {
      method: 'PUT',
      body: teamData,
    });
  },

  deleteTeam: async (id) => {
    return await apiRequest(`/teams/${id}`, {
      method: 'DELETE',
    });
  },

  addMember: async (id, userId) => {
    return await apiRequest(`/teams/${id}/members`, {
      method: 'POST',
      body: { userId },
    });
  },

  removeMember: async (id, userId) => {
    return await apiRequest(`/teams/${id}/members/${userId}`, {
      method: 'DELETE',
    });
  },

  joinTeam: async (id) => {
    return await apiRequest(`/teams/${id}/join`, {
      method: 'POST',
    });
  },

  leaveTeam: async (id) => {
    return await apiRequest(`/teams/${id}/leave`, {
      method: 'POST',
    });
  },
};

export default teamService;
