import { apiRequest } from './client.js';
import { saveOfflineAssignment, getOfflineAssignments } from '../utils/offlineStore.js';

export const assignmentApi = {
  all: async () => {
    try {
      return await apiRequest('/assignments');
    } catch (err) {
      console.warn('Backend fetch failed, returning offline assignments:', err.message);
      return getOfflineAssignments();
    }
  },

  assign: async (payload) => {
    try {
      return await apiRequest('/assignments', { method: 'POST', body: JSON.stringify(payload) });
    } catch (err) {
      console.warn('Backend post failed, returning mock assignment response:', err.message);
      
      // Attempt to find the team name in local storage/constants or mock it
      let teamName = 'Cleanup Team';
      if (Number(payload.teamId) === 1) teamName = 'Central Rapid Cleanup';
      if (Number(payload.teamId) === 2) teamName = 'East Drain Response';
      if (Number(payload.teamId) === 3) teamName = 'South Waste Crew';

      const mockAssign = {
        id: Math.floor(Math.random() * 1000) + 100,
        teamId: Number(payload.teamId),
        teamName: teamName,
        complaintId: Number(payload.complaintId),
        assignedAt: new Date().toISOString()
      };
      saveOfflineAssignment(mockAssign);
      return mockAssign;
    }
  },

  byTeam: async (teamId) => {
    try {
      return await apiRequest(`/assignments/team/${teamId}`);
    } catch (err) {
      return null;
    }
  },

  byComplaint: async (complaintId) => {
    try {
      const list = await apiRequest(`/assignments/complaint/${complaintId}`);
      return list && list.length > 0 ? list[list.length - 1] : null;
    } catch (err) {
      console.warn('Backend fetch failed, returning mock assignment by complaint:', err.message);
      const list = getOfflineAssignments();
      const found = list.find(a => Number(a.complaintId) === Number(complaintId));
      return found || null;
    }
  }
};
