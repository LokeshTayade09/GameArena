import apiRequest from './api';

export const matchService = {
  createMatch: async (matchData) => {
    return await apiRequest('/matches', {
      method: 'POST',
      body: matchData,
    });
  },

  getMatches: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.tournament) params.append('tournament', filters.tournament);
    if (filters.team) params.append('team', filters.team);
    if (filters.status) params.append('status', filters.status);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/matches${queryString}`, {
      method: 'GET',
    });
  },

  getMatchById: async (id) => {
    return await apiRequest(`/matches/${id}`, {
      method: 'GET',
    });
  },

  updateMatch: async (id, matchData) => {
    return await apiRequest(`/matches/${id}`, {
      method: 'PUT',
      body: matchData,
    });
  },

  submitResult: async (id, scoreA, scoreB) => {
    return await apiRequest(`/matches/${id}/result`, {
      method: 'POST',
      body: { scoreA, scoreB },
    });
  },

  verifyResult: async (id) => {
    return await apiRequest(`/matches/${id}/verify`, {
      method: 'POST',
    });
  },
};

export default matchService;
