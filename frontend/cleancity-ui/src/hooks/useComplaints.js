import { useEffect, useState } from 'react';
import { complaintApi } from '../api/complaintApi.js';

export default function useComplaints(sortBy = 'createdAt') {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complaintApi.all(sortBy).then(setComplaints).finally(() => setLoading(false));
  }, [sortBy]);

  return { complaints, loading, setComplaints };
}
