import { apiRequest } from './client.js';

export const routeApi = {
  optimize: (payload) => apiRequest('/routes/optimize', { method: 'POST', body: JSON.stringify(payload) }),
  teamRoute: (teamId, destinationNodeKey) => apiRequest(`/routes/team/${teamId}?destinationNodeKey=${destinationNodeKey}`)
};
