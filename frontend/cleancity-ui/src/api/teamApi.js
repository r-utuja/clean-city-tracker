import { apiRequest } from './client.js';
import { getOfflineTeams, updateOfflineTeamStatus } from '../utils/offlineStore.js';

const MOCK_TEAMS = [
  { 
    id: 1, 
    name: 'Central Rapid Cleanup', 
    status: 'AVAILABLE', 
    ward: { id: 1, name: 'Shivajinagar-Ghole Road' }, 
    baseLocation: { id: 1, name: 'Shivajinagar', graphNodeKey: 'shivajinagar' } 
  },
  { 
    id: 2, 
    name: 'East Drain Response', 
    status: 'AVAILABLE', 
    ward: { id: 3, name: 'Hadapsar-Mundhwa' }, 
    baseLocation: { id: 6, name: 'Hadapsar', graphNodeKey: 'hadapsar' } 
  },
  { 
    id: 3, 
    name: 'South Waste Crew', 
    status: 'AVAILABLE', 
    ward: { id: 4, name: 'Dhankawadi-Katraj' }, 
    baseLocation: { id: 5, name: 'Swargate', graphNodeKey: 'swargate' } 
  }
];

export const teamApi = {
  all: async () => {
    try {
      return await apiRequest('/teams');
    } catch (err) {
      console.warn('Backend fetch failed, returning faked teams:', err.message);
      return getOfflineTeams();
    }
  },

  available: async () => {
    try {
      return await apiRequest('/teams/available');
    } catch (err) {
      console.warn('Backend fetch failed, returning faked available teams:', err.message);
      return getOfflineTeams().filter(t => t.status === 'AVAILABLE');
    }
  },

  updateStatus: async (teamId, status) => {
    try {
      return await apiRequest(`/teams/${teamId}/status?status=${status}`, { method: 'PATCH' });
    } catch (err) {
      console.warn('Backend patch failed, updating mock team status:', err.message);
      const updated = updateOfflineTeamStatus(teamId, status);
      if (updated) return updated;
      throw new Error('Team not found');
    }
  }
};
