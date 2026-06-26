import { apiRequest } from './client.js';
import { getOfflineComplaints, addOfflineComplaint, updateOfflineComplaintStatus } from '../utils/offlineStore.js';

export const complaintApi = {
  all: async (sortBy = 'createdAt') => {
    try {
      return await apiRequest(`/complaints?sortBy=${sortBy}`);
    } catch (err) {
      console.warn('Backend fetch failed, returning offline complaints:', err.message);
      const list = getOfflineComplaints();
      const sorted = [...list];
      
      if (sortBy === 'severity') {
        sorted.sort((a, b) => b.severity - a.severity);
      } else if (sortBy === 'supportCount') {
        sorted.sort((a, b) => (b.supportCount || 0) - (a.supportCount || 0));
      } else if (sortBy === 'ward') {
        sorted.sort((a, b) => a.wardName.localeCompare(b.wardName));
      } else if (sortBy === 'status') {
        sorted.sort((a, b) => a.status.localeCompare(b.status));
      } else {
        // default: newest first
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
      return sorted;
    }
  },

  get: async (id) => {
    try {
      return await apiRequest(`/complaints/${id}`);
    } catch (err) {
      console.warn('Backend fetch failed, returning offline complaint:', err.message);
      const list = getOfflineComplaints();
      const found = list.find(c => c.id === Number(id));
      if (found) return found;
      throw new Error('Complaint not found.');
    }
  },

  create: async (payload) => {
    try {
      return await apiRequest('/complaints', { method: 'POST', body: JSON.stringify(payload) });
    } catch (err) {
      console.warn('Backend post failed, adding to offline complaints:', err.message);
      return addOfflineComplaint(payload);
    }
  },

  updateStatus: async (id, payload) => {
    try {
      return await apiRequest(`/complaints/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) });
    } catch (err) {
      console.warn('Backend patch failed, updating offline complaint status:', err.message);
      const updated = updateOfflineComplaintStatus(id, payload.status);
      if (updated) return updated;
      throw new Error('Complaint not found.');
    }
  },

  history: async (id) => {
    try {
      return await apiRequest(`/complaints/${id}/history`);
    } catch (err) {
      console.warn('Backend fetch failed, returning faked history:', err.message);
      // Return a faked status history
      const list = getOfflineComplaints();
      const found = list.find(c => c.id === Number(id));
      if (!found) return [];
      return [
        {
          id: 101,
          oldStatus: null,
          newStatus: 'PENDING',
          changedByUserName: found.citizenName || 'Aarav Patil',
          changedAt: found.createdAt
        },
        found.status !== 'PENDING' && {
          id: 102,
          oldStatus: 'PENDING',
          newStatus: found.status,
          changedByUserName: 'Meera Joshi',
          changedAt: new Date().toISOString()
        }
      ].filter(Boolean);
    }
  }
};
