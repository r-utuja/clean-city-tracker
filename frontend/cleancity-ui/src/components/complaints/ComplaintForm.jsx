import { useState, useEffect } from 'react';
import { ISSUE_TYPES } from '../../constants/issueTypes.js';
import { WARDS, LOCATIONS } from '../../constants/locations.js';
import useAuth from '../../hooks/useAuth.js';
import { complaintApi } from '../../api/complaintApi.js';

export default function ComplaintForm({ onSubmit }) {
  const { user } = useAuth();
  const [locations, setLocations] = useState([]);
  const [error, setError] = useState('');
  const [allActiveComplaints, setAllActiveComplaints] = useState([]);
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  const [form, setForm] = useState({
    userId: user?.id || '',
    wardId: WARDS[0]?.id || '',
    locationId: '',
    issueType: 'GARBAGE_OVERFLOW',
    severity: 3,
    description: ''
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  // Set user ID when loaded
  useEffect(() => {
    if (user?.id) {
      update('userId', user.id);
    }
  }, [user]);

  // Filter locations dynamically when wardId changes (offline instant populate)
  useEffect(() => {
    if (form.wardId) {
      const wardIdNum = Number(form.wardId);
      const filteredLocs = LOCATIONS.filter((l) => l.wardId === wardIdNum);
      setLocations(filteredLocs);
      
      if (filteredLocs.length > 0) {
        // Retain current location selection if it exists in the new list, else default to first
        const matchesCurrent = filteredLocs.some((l) => l.id === form.locationId);
        if (!matchesCurrent) {
          update('locationId', filteredLocs[0].id);
        }
      } else {
        update('locationId', '');
      }
    } else {
      setLocations([]);
    }
  }, [form.wardId]);

  // Load all complaints for duplicate checking
  useEffect(() => {
    async function loadActive() {
      try {
        const list = await complaintApi.all();
        setAllActiveComplaints(list.filter(c => c.status !== 'RESOLVED'));
      } catch (err) {
        console.warn('Failed to load complaints for duplicate check');
      }
    }
    loadActive();
  }, []);

  // Monitor location and issue type for duplicates
  useEffect(() => {
    if (!form.locationId || !form.issueType) {
      setDuplicateWarning(null);
      return;
    }

    const loc = LOCATIONS.find(l => l.id === Number(form.locationId));
    if (!loc) {
      setDuplicateWarning(null);
      return;
    }

    const duplicate = allActiveComplaints.find(c => 
      c.locationName.toLowerCase() === loc.name.toLowerCase() && 
      c.issueType === form.issueType
    );

    if (duplicate) {
      setDuplicateWarning({
        id: duplicate.id,
        message: `An active complaint (#${duplicate.id}: ${duplicate.issueType.replace('_', ' ')}) has already been registered at ${loc.name}.`
      });
    } else {
      setDuplicateWarning(null);
    }
  }, [form.locationId, form.issueType, allActiveComplaints]);

  function submit(event) {
    event.preventDefault();
    if (!form.wardId || !form.locationId) {
      setError('Please select a valid ward and location');
      return;
    }
    if (!form.description.trim()) {
      setError('Please provide a description of the issue');
      return;
    }
    onSubmit(form);
  }

  return (
    <form className="form-panel" onSubmit={submit}>
      {error && <div className="error">{error}</div>}

      {duplicateWarning && (
        <div style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '700', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span>{duplicateWarning.message}</span>
          <a 
            href={`/complaints/${duplicateWarning.id}`}
            style={{ color: '#991b1b', textDecoration: 'underline', fontWeight: '800' }}
          >
            View and Support Active Complaint #{duplicateWarning.id}
          </a>
        </div>
      )}

      <div className="grid two">
        <label>
          Ward
          <select 
            value={form.wardId} 
            onChange={(event) => update('wardId', Number(event.target.value))}
          >
            {WARDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.zone} Zone)
              </option>
            ))}
          </select>
        </label>

        <label>
          Location
          <select 
            value={form.locationId} 
            onChange={(event) => update('locationId', Number(event.target.value))}
            disabled={locations.length === 0}
          >
            {locations.length === 0 ? (
              <option value="">No locations available</option>
            ) : (
              locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))
            )}
          </select>
        </label>
      </div>

      <div className="grid two">
        <label>
          Issue Type
          <select 
            value={form.issueType} 
            onChange={(event) => update('issueType', event.target.value)}
          >
            {ISSUE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.replace('_', ' ')}
              </option>
            ))}
          </select>
        </label>
        
        <label>
          Severity Level
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
            <input 
              type="range" 
              min="1" 
              max="5" 
              value={form.severity} 
              onChange={(event) => update('severity', Number(event.target.value))} 
              style={{ flex: 1, padding: 0 }}
            />
            <strong className="severity">{form.severity}</strong>
          </div>
        </label>
      </div>

      <label>
        Describe the Issue
        <textarea 
          placeholder="Please describe the issue in detail (e.g. location details, severity impact)..."
          value={form.description} 
          onChange={(event) => update('description', event.target.value)} 
        />
      </label>

      <button type="submit">Submit Complaint</button>
    </form>
  );
}
