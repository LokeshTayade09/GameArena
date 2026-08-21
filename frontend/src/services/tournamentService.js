import apiRequest from './api';

export const tournamentService = {
  createTournament: async (tournamentData) => {
    return await apiRequest('/tournaments', {
      method: 'POST',
      body: tournamentData,
    });
  },

  getTournaments: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.game) params.append('game', filters.game);
    if (filters.status) params.append('status', filters.status);
    if (filters.type) params.append('type', filters.type);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/tournaments${queryString}`, {
      method: 'GET',
    });
  },

  getTournamentById: async (id) => {
    return await apiRequest(`/tournaments/${id}`, {
      method: 'GET',
    });
  },

  updateTournament: async (id, tournamentData) => {
    return await apiRequest(`/tournaments/${id}`, {
      method: 'PUT',
      body: tournamentData,
    });
  },

  deleteTournament: async (id) => {
    return await apiRequest(`/tournaments/${id}`, {
      method: 'DELETE',
    });
  },

  registerTeam: async (id, teamId) => {
    return await apiRequest(`/tournaments/${id}/register`, {
      method: 'POST',
      body: { teamId },
    });
  },

  removeTeam: async (id, teamId) => {
    return await apiRequest(`/tournaments/${id}/teams/${teamId}`, {
      method: 'DELETE',
    });
  },

  startTournament: async (id) => {
    return await apiRequest(`/tournaments/${id}/start`, {
      method: 'POST',
    });
  },

  completeTournament: async (id) => {
    return await apiRequest(`/tournaments/${id}/complete`, {
      method: 'POST',
    });
  },

  getLeaderboard: async (id) => {
    return await apiRequest(`/leaderboard/${id}`, {
      method: 'GET',
    });
  },
};

export default tournamentService;
