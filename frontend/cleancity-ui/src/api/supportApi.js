import { apiRequest } from './client.js';
import { incrementOfflineSupport } from '../utils/offlineStore.js';

export const supportApi = {
  support: async (complaintId, userId) => {
    const supportedKey = `cleancity-supported-${userId || 1}`;
    const supportedList = JSON.parse(localStorage.getItem(supportedKey) || '[]');

    try {
      const res = await apiRequest(`/complaints/${complaintId}/support`, {
        method: 'POST',
        body: JSON.stringify({ userId })
      });
      if (!supportedList.includes(Number(complaintId))) {
        supportedList.push(Number(complaintId));
        localStorage.setItem(supportedKey, JSON.stringify(supportedList));
      }
      return res;
    } catch (err) {
      console.warn('Backend support request failed, using faked offline support:', err.message);
      if (supportedList.includes(Number(complaintId))) {
        throw new Error('You have already supported this complaint.');
      }
      const updated = incrementOfflineSupport(complaintId);
      supportedList.push(Number(complaintId));
      localStorage.setItem(supportedKey, JSON.stringify(supportedList));
      return updated;
    }
  },

  hasSupported: (complaintId, userId) => {
    if (!userId) return false;
    const supportedKey = `cleancity-supported-${userId}`;
    const supportedList = JSON.parse(localStorage.getItem(supportedKey) || '[]');
    return supportedList.includes(Number(complaintId));
  },
  
  supporters: async (complaintId) => {
    try {
      return await apiRequest(`/complaints/${complaintId}/supporters`);
    } catch (err) {
      console.warn('Backend supporters fetch failed, returning mock supporters:', err.message);
      return [];
    }
  }
};
