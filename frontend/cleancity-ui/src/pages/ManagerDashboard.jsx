import { useState, useMemo } from 'react';
import ComplaintTable from '../components/complaints/ComplaintTable.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';
import PriorityQueuePanel from '../components/dashboard/PriorityQueuePanel.jsx';
import StatusSummaryCards from '../components/dashboard/StatusSummaryCards.jsx';
import WardStatsPanel from '../components/dashboard/WardStatsPanel.jsx';
import useComplaints from '../hooks/useComplaints.js';
import useDashboard from '../hooks/useDashboard.js';

export default function ManagerDashboard() {
  const [sortBy, setSortBy] = useState('createdAt');
  const { complaints } = useComplaints(sortBy);
  const dashboard = useDashboard();
  const [activeTab, setActiveTab] = useState('active');

  const activeComplaints = complaints.filter(c => c.status !== 'RESOLVED');
  const resolvedComplaints = complaints.filter(c => c.status === 'RESOLVED');

  const notifications = useMemo(() => {
    const alerts = [];
    complaints.forEach(c => {
      if (c.status === 'RESOLVED') {
        alerts.push({
          id: `resolve-${c.id}`,
          type: 'success',
          text: `Cleanup completed: Complaint #${c.id} (${c.issueType.replace('_', ' ')}) at ${c.locationName} has been successfully resolved!`
        });
      } else if (c.status === 'ASSIGNED') {
        alerts.push({
          id: `assign-${c.id}`,
          type: 'info',
          text: `Team assigned: Cleanup team dispatched for Complaint #${c.id} (${c.issueType.replace('_', ' ')}) at ${c.locationName}.`
        });
      }
    });
    return alerts;
  }, [complaints]);

  return (
    <>
      <PageHeader
        eyebrow="Manager"
        title="Sanitation operations"
      />

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #cbd5e1', marginBottom: '20px', paddingBottom: '2px' }}>
        <button
          onClick={() => setActiveTab('active')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'active' ? '3px solid #0f766e' : '3px solid transparent',
            color: activeTab === 'active' ? '#0f766e' : '#64748b',
            padding: '8px 12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.2s'
          }}
        >
          Active Operations ({activeComplaints.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'history' ? '3px solid #0f766e' : '3px solid transparent',
            color: activeTab === 'history' ? '#0f766e' : '#64748b',
            padding: '8px 12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.2s'
          }}
        >
          History of Reports ({resolvedComplaints.length})
        </button>
      </div>

      {activeTab === 'active' ? (
        <>
          <StatusSummaryCards statusSummary={dashboard.statusSummary} />
          
          <div className="grid two">
            <PriorityQueuePanel items={dashboard.priorityQueue} />
            <WardStatsPanel wardSummary={dashboard.wardSummary} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '24px 0 12px 0' }}>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
              Active Complaints List
            </h3>
            <select 
              value={sortBy} 
              onChange={(event) => setSortBy(event.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                background: '#ffffff',
                color: '#334155',
                fontWeight: '600',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="createdAt">Newest</option>
              <option value="severity">Severity</option>
              <option value="supportCount">Support count</option>
              <option value="ward">Ward</option>
              <option value="status">Status</option>
            </select>
          </div>
          <ComplaintTable complaints={activeComplaints} />
        </>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 12px 0' }}>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
              Resolved Reports Archive
            </h3>
            <select 
              value={sortBy} 
              onChange={(event) => setSortBy(event.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                background: '#ffffff',
                color: '#334155',
                fontWeight: '600',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="createdAt">Newest</option>
              <option value="severity">Severity</option>
              <option value="supportCount">Support count</option>
              <option value="ward">Ward</option>
              <option value="status">Status</option>
            </select>
          </div>
          {resolvedComplaints.length > 0 ? (
            <ComplaintTable complaints={resolvedComplaints} />
          ) : (
            <div style={{ padding: '40px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1', color: '#64748b' }}>
              No completed/resolved reports found in history.
            </div>
          )}
        </>
      )}
    </>
  );
}
