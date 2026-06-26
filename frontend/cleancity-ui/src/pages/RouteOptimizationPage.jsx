import { useState, useEffect } from 'react';
import { LOCATIONS, calculateMultiplePaths } from '../constants/locations.js';
import { getOfflineTeams } from '../utils/offlineStore.js';
import { complaintApi } from '../api/complaintApi.js';
import { assignmentApi } from '../api/assignmentApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import RouteView from '../components/maps/RouteView.jsx';

export default function RouteOptimizationPage() {
  const [locations] = useState(LOCATIONS);
  const [activeDispatches, setActiveDispatches] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState('');
  const [manualMode, setManualMode] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    startNodeKey: LOCATIONS[0]?.graphNodeKey || '',
    endNodeKey: LOCATIONS[1]?.graphNodeKey || ''
  });
  
  // Track calculated routes
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(1);

  // Load active dispatches on mount
  useEffect(() => {
    async function loadDispatches() {
      try {
        const allComplaints = await complaintApi.all();
        // filter complaints that are currently assigned or in progress
        const activeAssigned = allComplaints.filter(c => c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS' || c.status === 'ESCALATED');
        
        const dispatches = [];
        for (const c of activeAssigned) {
          const assign = await assignmentApi.byComplaint(c.id);
          if (assign) {
            dispatches.push({
              complaint: c,
              assignment: assign
            });
          }
        }
        setActiveDispatches(dispatches);
        setRoutes([]);
        
        if (dispatches.length === 0) {
          setManualMode(true); // default to manual if no active dispatches exist
        }
      } catch (err) {
        console.warn('Failed to load active dispatches:', err.message);
        setManualMode(true);
      }
    }
    loadDispatches();
  }, []);

  // Clear routes and error when switching modes
  useEffect(() => {
    setRoutes([]);
    setError('');
  }, [manualMode]);

  function submitManual(event) {
    event.preventDefault();
    if (!form.startNodeKey || !form.endNodeKey) {
      setError('Please select both a start and destination location.');
      return;
    }
    if (form.startNodeKey === form.endNodeKey) {
      setError('Start location and destination cannot be the same.');
      return;
    }

    try {
      setError('');
      setRoutes([]);
      const calculatedRoutes = calculateMultiplePaths(form.startNodeKey, form.endNodeKey);
      setRoutes(calculatedRoutes.slice(0, 1)); // Keep ONLY shortest route
      setSelectedRouteId(1);
    } catch (err) {
      setError(err.message || 'Could not calculate routes.');
      setRoutes([]);
    }
  }

  return (
    <>
      <PageHeader eyebrow="Operations" title="Operations Control Map" />
      
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
        <button
          onClick={() => setManualMode(false)}
          disabled={activeDispatches.length === 0}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: !manualMode ? '3px solid #0f766e' : '3px solid transparent',
            color: !manualMode ? '#0f766e' : '#64748b',
            padding: '6px 12px',
            cursor: activeDispatches.length === 0 ? 'not-allowed' : 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            opacity: activeDispatches.length === 0 ? 0.5 : 1
          }}
        >
          Active Dispatches ({activeDispatches.length})
        </button>
        <button
          onClick={() => setManualMode(true)}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: manualMode ? '3px solid #0f766e' : '3px solid transparent',
            color: manualMode ? '#0f766e' : '#64748b',
            padding: '6px 12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px'
          }}
        >
          Manual Path Planner
        </button>
      </div>

      {!manualMode ? (
        <div style={{ marginBottom: '20px', padding: '12px 16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #cbd5e1', color: '#475569', fontSize: '13px', fontWeight: '700' }}>
          Currently showing all active dispatch areas across Pune. Locations with active cleanup assignments are highlighted in purple.
        </div>
      ) : (
        <div className="form-panel compact" style={{ marginBottom: '24px' }}>
          <form onSubmit={submitManual} style={{ display: 'grid', gap: '16px' }}>
            <div className="grid two">
              <label>
                Start Location
                <select 
                  value={form.startNodeKey} 
                  onChange={(event) => setForm({ ...form, startNodeKey: event.target.value })}
                >
                  {locations.map((node) => (
                    <option key={node.graphNodeKey} value={node.graphNodeKey}>
                      {node.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Destination
                <select 
                  value={form.endNodeKey} 
                  onChange={(event) => setForm({ ...form, endNodeKey: event.target.value })}
                >
                  {locations.map((node) => (
                    <option key={node.graphNodeKey} value={node.graphNodeKey}>
                      {node.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit">Calculate Route</button>
          </form>
        </div>
      )}

      <RouteView 
        routes={routes} 
        selectedRouteId={selectedRouteId} 
        onSelectRoute={setSelectedRouteId} 
        activeDispatches={manualMode ? [] : activeDispatches}
      />
    </>
  );
}
