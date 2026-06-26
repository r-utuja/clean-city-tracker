import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/dashboardApi.js';

export default function useDashboard() {
  const [dashboard, setDashboard] = useState({ priorityQueue: [], wardSummary: {}, statusSummary: {} });

  useEffect(() => {
    dashboardApi.manager().then(setDashboard).catch(() => setDashboard({ priorityQueue: [], wardSummary: {}, statusSummary: {} }));
  }, []);

  return dashboard;
}
