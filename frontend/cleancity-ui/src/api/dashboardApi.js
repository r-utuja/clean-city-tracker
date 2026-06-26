import { apiRequest } from './client.js';
import { getOfflineComplaints } from '../utils/offlineStore.js';

export const dashboardApi = {
  manager: async () => {
    try {
      return await apiRequest('/dashboard/manager');
    } catch (err) {
      console.warn('Backend dashboard fetch failed, generating offline manager dashboard:', err.message);
      const complaints = getOfflineComplaints();
      
      // Calculate wardSummary
      const wardSummary = {};
      complaints.forEach(c => {
        wardSummary[c.wardName] = (wardSummary[c.wardName] || 0) + 1;
      });

      // Calculate statusSummary
      const statusSummary = {
        PENDING: 0,
        ASSIGNED: 0,
        IN_PROGRESS: 0,
        RESOLVED: 0,
        ESCALATED: 0
      };
      complaints.forEach(c => {
        if (statusSummary[c.status] !== undefined) {
          statusSummary[c.status]++;
        }
      });

      // Calculate priority queue (severity * 2 + supportCount) desc
      const priorityQueue = complaints
        .filter(c => c.status === 'PENDING' || c.status === 'ESCALATED')
        .map(c => {
          const priorityScore = (c.severity * 2) + (c.supportCount || 0);
          return {
            complaint: c,
            priorityScore
          };
        })
        .sort((a, b) => b.priorityScore - a.priorityScore);

      return {
        priorityQueue,
        wardSummary,
        statusSummary
      };
    }
  },

  citizen: async (citizenId) => {
    try {
      return await apiRequest(`/dashboard/citizen/${citizenId}`);
    } catch (err) {
      console.warn('Backend citizen dashboard failed, returning offline complaints:', err.message);
      // For offline demo, return all offline complaints so the citizen sees their list
      return getOfflineComplaints();
    }
  },

  priorityQueue: async () => {
    try {
      return await apiRequest('/dashboard/priority-queue');
    } catch (err) {
      console.warn('Backend fetch failed, returning offline priority queue:', err.message);
      const complaints = getOfflineComplaints();
      return complaints
        .filter(c => c.status === 'PENDING' || c.status === 'ESCALATED')
        .map(c => {
          const priorityScore = (c.severity * 2) + (c.supportCount || 0);
          return {
            complaint: c,
            priorityScore
          };
        })
        .sort((a, b) => b.priorityScore - a.priorityScore);
    }
  },

  wardSummary: async () => {
    try {
      return await apiRequest('/dashboard/ward-summary');
    } catch (err) {
      const complaints = getOfflineComplaints();
      const summary = {};
      complaints.forEach(c => {
        summary[c.wardName] = (summary[c.wardName] || 0) + 1;
      });
      return summary;
    }
  },

  statusSummary: async () => {
    try {
      return await apiRequest('/dashboard/status-summary');
    } catch (err) {
      const complaints = getOfflineComplaints();
      const summary = { PENDING: 0, ASSIGNED: 0, IN_PROGRESS: 0, RESOLVED: 0, ESCALATED: 0 };
      complaints.forEach(c => {
        if (summary[c.status] !== undefined) {
          summary[c.status]++;
        }
      });
      return summary;
    }
  }
};
