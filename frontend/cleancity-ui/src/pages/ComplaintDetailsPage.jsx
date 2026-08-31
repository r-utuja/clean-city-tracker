import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { complaintApi } from '../api/complaintApi.js';
import { supportApi } from '../api/supportApi.js';
import { assignmentApi } from '../api/assignmentApi.js';
import { teamApi } from '../api/teamApi.js';
import useAuth from '../hooks/useAuth.js';
import StatusBadge from '../components/complaints/StatusBadge.jsx';
import SeverityBadge from '../components/complaints/SeverityBadge.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';

const STATUS_STEPS = [
  { key: 'PENDING', label: 'Reported' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'RESOLVED', label: 'Resolved' }
];

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [assignment, setAssignment] = useState(null);
  const [availableTeams, setAvailableTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadAvailableTeams() {
    if (user?.role === 'MANAGER') {
      try {
        const list = await teamApi.available();
        setAvailableTeams(list);
      } catch (e) {
        console.warn('Failed to load available teams:', e.message);
      }
    }
  }

  useEffect(() => {
    loadAvailableTeams();
  }, [user]);

  async function loadDetails() {
    try {
      const data = await complaintApi.get(id);
      setComplaint(data);
      const hist = await complaintApi.history(id);
      setHistory(hist);

      if (data.status !== 'PENDING') {
        const assignData = await assignmentApi.byComplaint(id);
        setAssignment(assignData);
      } else {
        setAssignment(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetails();
  }, [id]);

  async function support() {
    try {
      const citizenId = user?.id || 1;
      await supportApi.support(id, citizenId);
      setMessage('Support recorded successfully!');
      loadDetails();
    } catch (err) {
      setMessage(err.message || 'Support could not be recorded.');
    }
  }

  async function handleStatusUpdate(nextStatus) {
    try {
      setMessage('');
      const changerId = user?.id || 2; // Default to manager user 2
      await complaintApi.updateStatus(id, { 
        status: nextStatus, 
        changedByUserId: changerId 
      });
      setMessage(`Status updated to ${nextStatus.replace('_', ' ')}.`);
      loadDetails();
    } catch (err) {
      setMessage(err.message || 'Failed to update status.');
    }
  }

  if (loading) return <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Loading details...</div>;
  if (!complaint) return <div style={{ padding: '20px', color: '#ef4444' }}>Complaint not found.</div>;

  // Determine active step index for timeline
  let activeIndex = 0;
  if (complaint.status === 'ASSIGNED') activeIndex = 1;
  else if (complaint.status === 'IN_PROGRESS') activeIndex = 2;
  else if (complaint.status === 'RESOLVED') activeIndex = 3;
  else if (complaint.status === 'ESCALATED') activeIndex = 2; // Render escalated alongside In Progress with custom red highlights

  const isManager = user?.role === 'MANAGER';

  return (
    <>
      <PageHeader eyebrow="Complaint Profile" title={`Complaint #${complaint.id}`} />
      
      {message && <div className="success" style={{ marginBottom: '16px' }}>{message}</div>}

      <div style={{ display: 'grid', gap: '20px' }}>
        {/* Visual Lifecycle Timeline */}
        <section className="panel" style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
            Complaint Tracking Timeline
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', padding: '0 10px' }}>
            {/* Background progress bar */}
            <div style={{ position: 'absolute', left: '10%', right: '10%', height: '4px', background: '#e2e8f0', zIndex: 1 }}>
              <div 
                style={{ 
                  height: '100%', 
                  background: complaint.status === 'ESCALATED' ? '#ef4444' : '#0f766e', 
                  width: `${(activeIndex / 3) * 100}%`,
                  transition: 'width 0.4s ease' 
                }} 
              />
            </div>

            {STATUS_STEPS.map((step, idx) => {
              const completed = idx <= activeIndex;
              const current = idx === activeIndex;
              
              let stepBg = '#ffffff';
              let stepBorder = '2px solid #cbd5e1';
              let labelColor = '#64748b';

              if (completed) {
                stepBg = complaint.status === 'ESCALATED' && idx === 2 ? '#ef4444' : '#0f766e';
                stepBorder = `2px solid ${complaint.status === 'ESCALATED' && idx === 2 ? '#ef4444' : '#0f766e'}`;
                labelColor = '#334155';
              }

              return (
                <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative', width: '60px' }}>
                  <div 
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: stepBg,
                      border: stepBorder,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: completed ? '#ffffff' : '#cbd5e1',
                      fontSize: '11px',
                      fontWeight: '800',
                      transition: 'all 0.3s ease',
                      boxShadow: current ? '0 0 8px rgba(15, 118, 110, 0.4)' : 'none'
                    }}
                  >
                    {completed ? '✓' : idx + 1}
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: current ? '800' : '600', color: labelColor, marginTop: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    {complaint.status === 'ESCALATED' && idx === 2 ? 'Escalated' : step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Details Card */}
        <section className="panel" style={{ display: 'grid', gap: '16px' }}>
          <div className="row gap" style={{ justifyContent: 'space-between' }}>
            <div className="row gap">
              <SeverityBadge severity={complaint.severity} />
              <StatusBadge status={complaint.status} />
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
              Reported by: <strong>{complaint.citizenName}</strong>
            </span>
          </div>
          
          <h2 style={{ fontSize: '20px', color: 'var(--text-main)', margin: 0 }}>
            {complaint.issueType.replaceAll('_', ' ')}
          </h2>
          
          <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
            {complaint.description}
          </p>

          {complaint.imageUrl && (
            <div style={{ marginTop: '8px' }}>
              <img 
                src={complaint.imageUrl.startsWith('blob:') ? complaint.imageUrl : `http://localhost:8080${complaint.imageUrl}`} 
                alt="Complaint evidence"
                style={{ width: '100%', maxWidth: '500px', maxHeight: '320px', borderRadius: 'var(--radius-md)', objectFit: 'cover', border: '1px solid var(--border-color)' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
            <span>
              Ward: <strong>{complaint.wardName}</strong> · Location: <strong>{complaint.locationName}</strong>
            </span>
            <span style={{ background: 'var(--bg-app)', padding: '4px 10px', borderRadius: '12px', fontWeight: '700', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
              {complaint.supportCount} citizens support this
            </span>
          </div>
        </section>

        {/* AI Smart Verification Card */}
        {complaint.aiSeverity !== null && complaint.aiSeverity > 0 && (
          <section className="panel" style={{ borderLeft: '4px solid var(--accent)', display: 'grid', gap: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
              AI Smart Verification Results
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>Detected Issue Category</div>
                <strong style={{ fontSize: '16px', color: 'var(--accent)' }}>{complaint.aiCategory || 'Verified'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>AI Confidence Rating</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ flex: 1, background: 'var(--bg-app)', height: '8px', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <div style={{ height: '100%', background: 'var(--accent)', width: `${complaint.aiConfidence}%` }} />
                  </div>
                  <strong style={{ fontSize: '14px', color: 'var(--accent)' }}>{complaint.aiConfidence?.toFixed(1)}%</strong>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>Severity Verification</div>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', color: 'var(--text-main)' }}>User Claimed: <strong className="severity">{complaint.severity}</strong></div>
                  <div style={{ fontSize: '13px', color: 'var(--text-main)' }}>AI Calculated: <strong className="severity" style={{ background: 'var(--accent-light)', color: 'var(--accent)', borderColor: 'var(--accent)' }}>{complaint.aiSeverity}</strong></div>
                </div>
              </div>
            </div>
          </section>
        )}

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            {/* Citizen Action */}
            {!isManager && complaint.status === 'PENDING' && (
              <button 
                onClick={support} 
                disabled={user ? supportApi.hasSupported(complaint.id, user.id) : false}
                style={{ 
                  flex: 1,
                  background: (user && supportApi.hasSupported(complaint.id, user.id)) ? '#e2e8f0' : '#0f766e',
                  color: (user && supportApi.hasSupported(complaint.id, user.id)) ? '#64748b' : '#ffffff',
                  cursor: (user && supportApi.hasSupported(complaint.id, user.id)) ? 'default' : 'pointer',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '700',
                  padding: '10px 16px',
                  transition: 'background 0.2s'
                }}
              >
                {(user && supportApi.hasSupported(complaint.id, user.id)) ? 'Supported' : 'Support this Complaint'}
              </button>
            )}

            {/* Manager Actions */}
            {isManager && (
              <>
                {complaint.status === 'PENDING' && (
                  <>
                    <div style={{ display: 'flex', gap: '10px', flex: 1, alignItems: 'center' }}>
                      <select 
                        value={selectedTeamId} 
                        onChange={(e) => setSelectedTeamId(e.target.value)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '13px',
                          background: '#ffffff',
                          color: '#334155',
                          fontWeight: '600',
                          flex: 1
                        }}
                      >
                        <option value="">Select available team...</option>
                        {availableTeams.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                      <button 
                        onClick={async () => {
                          if (!selectedTeamId) return;
                          try {
                            setMessage('');
                            // Optimistically update statuses offline
                            try {
                              await teamApi.updateStatus(selectedTeamId, 'ASSIGNED');
                              await complaintApi.updateStatus(id, { status: 'ASSIGNED' });
                            } catch (e) {}
                            
                            await assignmentApi.assign({
                              managerId: user?.id === 2 ? 1 : user?.id,
                              teamId: Number(selectedTeamId),
                              complaintId: Number(id)
                            });
                            setMessage('Cleanup team successfully assigned.');
                            setSelectedTeamId('');
                            await loadDetails();
                            await loadAvailableTeams();
                          } catch (err) {
                            setMessage(err.message || 'Failed to assign team.');
                          }
                        }}
                        disabled={!selectedTeamId}
                        style={{ 
                          background: '#0f766e', 
                          color: '#ffffff', 
                          border: 'none', 
                          borderRadius: '8px', 
                          padding: '8px 16px', 
                          fontSize: '13px', 
                          fontWeight: '700', 
                          cursor: 'pointer' 
                        }}
                      >
                        Assign Team
                      </button>
                    </div>
                    <button 
                      onClick={() => handleStatusUpdate('ESCALATED')}
                      style={{ background: '#ef4444', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                    >
                      Escalate
                    </button>
                  </>
                )}
                {complaint.status === 'ASSIGNED' && (
                  <>
                    <button 
                      onClick={() => handleStatusUpdate('IN_PROGRESS')}
                      style={{ flex: 1 }}
                    >
                      Start Cleanup Work
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate('ESCALATED')}
                      style={{ flex: 1, background: '#ef4444', color: '#ffffff' }}
                    >
                      Escalate Issue
                    </button>
                  </>
                )}
                {(complaint.status === 'IN_PROGRESS' || complaint.status === 'ESCALATED') && (
                  <button 
                    onClick={() => handleStatusUpdate('RESOLVED')}
                    style={{ flex: 1, background: '#10b981', color: '#ffffff' }}
                  >
                    Complete & Resolve Cleanup
                  </button>
                )}
                {complaint.status === 'RESOLVED' && (
                  <div style={{ flex: 1, padding: '8px 12px', background: '#d1fae5', color: '#065f46', borderRadius: '8px', fontSize: '13px', fontWeight: '700', textAlign: 'center' }}>
                    Cleanup operation completed and resolved.
                  </div>
                )}
              </>
            )}
          </div>

        {/* Assigned Cleanup Team Details Panel */}
        {assignment && (
          <section className="panel" style={{ borderLeft: '4px solid #0f766e', padding: '16px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
              Assigned Cleanup Team
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <strong style={{ fontSize: '15px', color: '#0f766e' }}>{assignment.teamName}</strong>
                <span style={{ display: 'block', fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                  Assigned on: {new Date(assignment.assignedAt).toLocaleString()}
                </span>
                {assignment.startedAt && (
                  <span style={{ display: 'block', fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                    Started: {new Date(assignment.startedAt).toLocaleString()}
                  </span>
                )}
                {assignment.completedAt && (
                  <span style={{ display: 'block', fontSize: '12px', color: '#10b981', fontWeight: '700', marginTop: '2px' }}>
                    Resolved: {new Date(assignment.completedAt).toLocaleString()}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '12px', fontWeight: '700', padding: '6px 12px', borderRadius: '12px', background: assignment.completedAt ? '#d1fae5' : '#fee2e2', color: assignment.completedAt ? '#065f46' : '#991b1b' }}>
                {assignment.completedAt ? 'Work Completed' : assignment.startedAt ? 'In Progress' : 'Assigned / Dispatched'}
              </div>
            </div>
          </section>
        )}

        {/* Status History / Audit Log */}
        {history.length > 0 && (
          <section className="panel" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px' }}>
              Status Audit Log
            </h3>
            <div style={{ display: 'grid', gap: '10px' }}>
              {history.map((log) => (
                <div 
                  key={log.id} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    fontSize: '12px', 
                    padding: '8px 12px', 
                    background: '#f8fafc', 
                    borderRadius: '8px',
                    borderLeft: `3px solid ${log.newStatus === 'RESOLVED' ? '#10b981' : log.newStatus === 'ESCALATED' ? '#ef4444' : '#0f766e'}` 
                  }}
                >
                  <div>
                    Status changed to <strong style={{ color: '#0f766e' }}>{log.newStatus.replace('_', ' ')}</strong>
                    <span style={{ color: '#64748b' }}> by {log.changedByUserName}</span>
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '11px' }}>
                    {new Date(log.changedAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
