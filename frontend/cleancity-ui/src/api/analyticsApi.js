import { apiRequest } from './client.js';

export const analyticsApi = {
  get: async () => {
    try {
      return await apiRequest('/analytics');
    } catch (err) {
      console.warn('Backend analytics fetch failed, returning offline mock data:', err.message);
      // Offline statistics mock data
      return {
        totalComplaints: 24,
        pendingCount: 6,
        assignedCount: 4,
        inProgressCount: 8,
        resolvedCount: 5,
        escalatedCount: 1,
        complaintsByWard: {
          "Shivajinagar-Ghole Road": 8,
          "Kothrud-Bavdhan": 5,
          "Hadapsar-Mundhwa": 6,
          "Aundh-Baner": 5
        },
        complaintsByIssueType: {
          "GARBAGE_OVERFLOW": 10,
          "ROAD_SWEEPING": 4,
          "DRAIN_BLOCKAGE": 5,
          "PUBLIC_TOILET": 3,
          "ILLEGAL_DUMPING": 2
        },
        severityDistribution: {
          1: 2,
          2: 4,
          3: 8,
          4: 6,
          5: 4
        },
        complaintsByMonth: {
          "2026-03": 3,
          "2026-04": 5,
          "2026-05": 6,
          "2026-06": 10
        },
        avgResolutionHours: 24.5,
        aiAnalyzedCount: 14
      };
    }
  }
};
