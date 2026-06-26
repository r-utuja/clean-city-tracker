import { useState, useEffect, useMemo } from 'react';
import useAuth from '../../hooks/useAuth.js';
import { apiRequest } from '../../api/client.js';
import { teamApi } from '../../api/teamApi.js';
import { complaintApi } from '../../api/complaintApi.js';
import { LOCATIONS, calculateMultiplePaths } from '../../constants/locations.js';

export default function AssignmentForm({ onSubmit, initialComplaintId }) {
  const { user } = useAuth();
  const [manager, setManager] = useState(null);
  const [teams, setTeams] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const [form, setForm] = useState({
    managerId: '',
    teamId: '',
    complaintId: ''
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: Number(value) }));

  const loadData = async () => {
    let managerData = null;
    let teamsData = [];
    let complaintsData = [];
    let offline = false;

    // 1. Load Manager
    try {
      managerData = await apiRequest(`/managers/user/${user.id}`);
    } catch (err) {
      console.warn('Backend manager lookup failed, using faked manager profile:', err.message);
      managerData = {
        id: 1,
        designation: 'Ward Sanitation Manager',
        user: { id: 2, name: 'Meera Joshi' },
        ward: { id: 1, name: 'Shivajinagar-Ghole Road', zone: 'Central' }
      };
      offline = true;
    }

    // 2. Load Teams
    try {
      teamsData = await teamApi.available();
    } catch (err) {
      console.warn('Failed to load available teams:', err.message);
      offline = true;
    }

    // 3. Load Complaints
    try {
      const allComplaints = await complaintApi.all();
      complaintsData = allComplaints.filter(
        c => c.status === 'PENDING' || c.status === 'ESCALATED'
      );
    } catch (err) {
      console.warn('Failed to load complaints:', err.message);
      offline = true;
    }

    setManager(managerData);
    setTeams(teamsData);
    setComplaints(complaintsData);
    setIsOfflineMode(offline);

    // Resolve initial complaint ID pre-selection from URL
    let selectedComplaintId = complaintsData.length > 0 ? complaintsData[0].id : '';
    if (initialComplaintId && complaintsData.some(c => c.id === Number(initialComplaintId))) {
      selectedComplaintId = Number(initialComplaintId);
    }

    setForm({
      managerId: managerData.id,
      teamId: teamsData.length > 0 ? teamsData[0].id : '',
      complaintId: selectedComplaintId
    });
  };

  // Load manager info, available teams, and complaints
  useEffect(() => {
    if (!user?.id) return;

    setLoading(true);
    setError('');
    setIsOfflineMode(false);

    loadData().then(() => setLoading(false));
  }, [user, initialComplaintId]);

  // Compute AI Suggested Assignments
  const suggestedMatches = useMemo(() => {
    if (teams.length === 0 || complaints.length === 0) return [];

    // 1. Calculate complaint density per ward
    const wardCounts = {};
    complaints.forEach(c => {
      wardCounts[c.wardName] = (wardCounts[c.wardName] || 0) + 1;
    });

    // 2. Build pairings with scores
    const pairings = [];
    
    teams.forEach(team => {
      const teamNodeKey = team.baseLocation?.graphNodeKey || 'shivajinagar';
      
      complaints.forEach(complaint => {
        // Resolve complaint location node key
        const loc = LOCATIONS.find(l => l.name.toLowerCase() === complaint.locationName.toLowerCase());
        const complaintNodeKey = loc ? loc.graphNodeKey : 'shivajinagar';

        // Calculate travel distance using Dijkstra shortest route
        let distance = 0;
        try {
          if (teamNodeKey === complaintNodeKey) {
            distance = 0;
          } else {
            const routes = calculateMultiplePaths(teamNodeKey, complaintNodeKey);
            distance = routes[0]?.totalDistanceKm || 0;
          }
        } catch (e) {
          distance = 15; // default high cost if disconnected
        }

        const severityWeight = complaint.severity * 10;
        const supportWeight = (complaint.supportCount || 0) * 2;
        const densityWeight = (wardCounts[complaint.wardName] || 1) * 15;
        
        // AI Optimization equation balancing Proximity + Priority + Area Clustering
        const score = (severityWeight + supportWeight + densityWeight) / (1 + distance);

        pairings.push({
          team,
          complaint,
          distance,
          score,
          reason: `Proximity (${distance} km) + ${complaint.severity} Severity + Cluster density (${wardCounts[complaint.wardName]} complaints nearby)`
        });
      });
    });

    // 3. Sort pairings by score descending
    pairings.sort((a, b) => b.score - a.score);

    // 4. Greedy match available teams and complaints
    const matchedTeams = new Set();
    const matchedComplaints = new Set();
    const suggestions = [];

    for (const pair of pairings) {
      if (!matchedTeams.has(pair.team.id) && !matchedComplaints.has(pair.complaint.id)) {
        suggestions.push(pair);
        matchedTeams.add(pair.team.id);
        matchedComplaints.add(pair.complaint.id);
      }
      // Stop if all teams or complaints are matched
      if (suggestions.length === teams.length || suggestions.length === complaints.length) {
        break;
      }
    }

    return suggestions;
  }, [teams, complaints]);

  async function submit(event) {
    event.preventDefault();
    if (!form.managerId) {
      setError('Manager profile not loaded yet');
      return;
    }
    if (!form.teamId) {
      setError('Please select a cleanup team');
      return;
    }
    if (!form.complaintId) {
      setError('Please select a complaint to assign');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      // Update offline complaint/team status optimistically
      if (isOfflineMode) {
        await complaintApi.updateStatus(form.complaintId, { status: 'ASSIGNED' });
        await teamApi.updateStatus(form.teamId, 'ASSIGNED');
      }
      await onSubmit(form);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to assign team.');
    } finally {
      setLoading(false);
    }
  }

  async function applySuggestion(teamId, complaintId) {
    setLoading(true);
    setError('');
    try {
      if (isOfflineMode) {
        await complaintApi.updateStatus(complaintId, { status: 'ASSIGNED' });
        await teamApi.updateStatus(teamId, 'ASSIGNED');
      }
      await onSubmit({
        managerId: form.managerId,
        teamId,
        complaintId
      });
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to apply assignment.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Loading assignment data...</div>;
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      
      {/* Suggested Assignments Section */}
      {suggestedMatches.length > 0 && (
        <section className="panel" style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', padding: '20px', borderRadius: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', color: '#166534', letterSpacing: '0.5px' }}>
              Optimized cleanup route
            </h3>
            <span style={{ fontSize: '11px', color: '#166534', fontWeight: '700', background: '#dcfce7', padding: '2px 8px', borderRadius: '10px' }}>
              Balanced priority
            </span>
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {suggestedMatches.map((match) => (
              <div 
                key={`${match.team.id}-${match.complaint.id}`}
                style={{ 
                  background: '#ffffff', 
                  border: '1px solid #dcfce7', 
                  padding: '12px 16px', 
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>
                    Send <strong style={{ color: '#0f766e' }}>{match.team.name}</strong> to Complaint <strong style={{ color: '#0f766e' }}>#{match.complaint.id}</strong>
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                    Type: {match.complaint.issueType.replace('_', ' ')} at {match.complaint.locationName}
                  </div>
                  
                  <details style={{ marginTop: '6px', fontSize: '11px' }}>
                    <summary style={{ cursor: 'pointer', color: '#0f766e', fontWeight: '700', outline: 'none' }}>
                      Optimization details
                    </summary>
                    <div style={{ marginTop: '6px', color: '#166534', background: '#f0fdf4', padding: '6px 10px', borderRadius: '6px', fontSize: '11px', lineHeight: '1.4' }}>
                      {match.reason}
                    </div>
                  </details>
                </div>
                <button 
                  onClick={() => applySuggestion(match.team.id, match.complaint.id)}
                  style={{ padding: '8px 16px', background: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Apply Assignment
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Manual Assignment Form */}
      <section className="panel" style={{ padding: '20px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
          Manual Override Assignment Form
        </h3>
        
        <form onSubmit={submit} style={{ display: 'grid', gap: '16px' }}>
          {manager && (
            <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '8px' }}>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', marginBottom: '4px' }}>
                Sanitation Manager
              </span>
              <strong style={{ fontSize: '14px', color: '#0f766e' }}>{manager.user?.name}</strong>
              <span style={{ display: 'block', fontSize: '12px', color: '#64748b' }}>
                {manager.designation} · Ward: {manager.ward?.name}
              </span>
            </div>
          )}

          <label>
            Select Unassigned Complaint
            <select 
              value={form.complaintId} 
              onChange={(event) => update('complaintId', event.target.value)}
              disabled={complaints.length === 0}
            >
              {complaints.length === 0 ? (
                <option value="">No pending or escalated complaints</option>
              ) : (
                complaints.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.id}: {c.issueType.replace('_', ' ')} at {c.locationName} (Severity: {c.severity})
                  </option>
                ))
              )}
            </select>
          </label>

          <label>
            Select Available Cleanup Team
            <select 
              value={form.teamId} 
              onChange={(event) => update('teamId', event.target.value)}
              disabled={teams.length === 0}
            >
              {teams.length === 0 ? (
                <option value="">No available teams</option>
              ) : (
                teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Ward: {t.ward?.name || 'Local Ward'})
                  </option>
                ))
              )}
            </select>
          </label>

          <button 
            type="submit" 
            disabled={teams.length === 0 || complaints.length === 0}
            style={{ width: '100%', marginTop: '8px' }}
          >
            Assign Cleanup Team (Manual Override)
          </button>
        </form>
      </section>
    </div>
  );
}
