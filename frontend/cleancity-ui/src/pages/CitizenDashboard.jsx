import { useEffect, useState, useMemo } from 'react';
import { dashboardApi } from '../api/dashboardApi.js';
import { supportApi } from '../api/supportApi.js';
import useAuth from '../hooks/useAuth.js';
import ComplaintCard from '../components/complaints/ComplaintCard.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [activeTab, setActiveTab] = useState('my-reports');
  const [message, setMessage] = useState('');

  async function loadComplaints() {
    if (user?.id) {
      const data = await dashboardApi.citizen(user.id);
      setComplaints(data);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, [user]);

  // Support / Upvote handler
  async function handleSupport(complaintId) {
    try {
      setMessage('');
      const citizenId = user?.id || 1;
      await supportApi.support(complaintId, citizenId);
      loadComplaints();
    } catch (err) {
      setMessage(err.message || 'Already supported this report.');
    }
  }

  // Filter logic
  // 1. My Complaints
  const myComplaints = useMemo(() => {
    return complaints.filter(c => {
      // Handle fallback and actual matching
      return c.citizenName === user?.name || Number(c.userId) === Number(user?.id);
    });
  }, [complaints, user]);

  const myActiveComplaints = myComplaints.filter(c => c.status !== 'RESOLVED');
  const myResolvedComplaints = myComplaints.filter(c => c.status === 'RESOLVED');

  // 2. City Feed (All active reports across Pune)
  const cityActiveComplaints = useMemo(() => {
    return complaints.filter(c => c.status !== 'RESOLVED');
  }, [complaints]);

  // 3. City Completed Work (History archive across Pune)
  const cityResolvedComplaints = useMemo(() => {
    return complaints.filter(c => c.status === 'RESOLVED');
  }, [complaints]);

  // Impact stats for the logged-in citizen
  const stats = useMemo(() => {
    const totalReported = myComplaints.length;
    const totalResolved = myResolvedComplaints.length;
    const totalSupports = myComplaints.reduce((acc, c) => acc + (c.supportCount || 0), 0);
    return { totalReported, totalResolved, totalSupports };
  }, [myComplaints, myResolvedComplaints]);

  // Notifications feed based on citizen's own complaints
  const notifications = useMemo(() => {
    const alerts = [];
    myComplaints.forEach(c => {
      if (c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS') {
        alerts.push({
          id: `assign-${c.id}`,
          type: 'info',
          text: `Cleanup team is currently assigned to manage your report #${c.id} (${c.issueType.replace('_', ' ')}) at ${c.locationName}!`
        });
      } else if (c.status === 'RESOLVED') {
        alerts.push({
          id: `resolve-${c.id}`,
          type: 'success',
          text: `Cleaned and resolved: Your report #${c.id} at ${c.locationName} has been successfully resolved!`
        });
      }
    });
    return alerts;
  }, [myComplaints]);

  return (
    <>
      <PageHeader eyebrow="Citizen Dashboard" title="CleanCity Pune" />

      {message && <div className="error" style={{ marginBottom: '16px' }}>{message}</div>}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid #cbd5e1', marginBottom: '20px', paddingBottom: '2px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('my-reports')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'my-reports' ? '3px solid #0f766e' : '3px solid transparent',
            color: activeTab === 'my-reports' ? '#0f766e' : '#64748b',
            padding: '8px 12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.2s'
          }}
        >
          My Complaints ({myComplaints.length})
        </button>
        <button
          onClick={() => setActiveTab('city-feed')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'city-feed' ? '3px solid #0f766e' : '3px solid transparent',
            color: activeTab === 'city-feed' ? '#0f766e' : '#64748b',
            padding: '8px 12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.2s'
          }}
        >
          City Complaints Feed ({cityActiveComplaints.length})
        </button>
        <button
          onClick={() => setActiveTab('city-history')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'city-history' ? '3px solid #0f766e' : '3px solid transparent',
            color: activeTab === 'city-history' ? '#0f766e' : '#64748b',
            padding: '8px 12px',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            outline: 'none',
            transition: 'all 0.2s'
          }}
        >
          City Completed Work ({cityResolvedComplaints.length})
        </button>
      </div>

      {/* 1. MY COMPLAINTS TAB */}
      {activeTab === 'my-reports' && (
        <div style={{ display: 'grid', gap: '20px' }}>
          {/* Top Panel: Analytics */}
          <div className="panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', padding: '20px', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Reported</span>
              <strong style={{ fontSize: '24px', color: '#0f766e' }}>{stats.totalReported}</strong>
            </div>
            <div style={{ textAlign: 'center', borderLeft: '1px solid #cbd5e1', borderRight: '1px solid #cbd5e1' }}>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Resolved</span>
              <strong style={{ fontSize: '24px', color: '#10b981' }}>{stats.totalResolved}</strong>
            </div>
            <div style={{ textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Upvotes</span>
              <strong style={{ fontSize: '24px', color: '#f59e0b' }}>{stats.totalSupports}</strong>
            </div>
          </div>

          {/* List of My Complaints */}
          <h3 style={{ margin: '10px 0 0 0', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b' }}>
            My Submitted Reports
          </h3>
          
          <div className="card-grid">
            {myComplaints.length > 0 ? (
              myComplaints.map((complaint) => (
                <ComplaintCard 
                  key={complaint.id} 
                  complaint={complaint} 
                  isOwnComplaint={true}
                />
              ))
            ) : (
              <div style={{ gridColumn: '1 / -1', padding: '40px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1', color: '#64748b' }}>
                You have not filed any cleanliness reports. Click "Report Issue" in the sidebar to report.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. CITY COMPLAINTS FEED TAB */}
      {activeTab === 'city-feed' && (
        <div style={{ display: 'grid', gap: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b' }}>
            Active Pune Cleanliness Reports
          </h3>
          <div className="card-grid">
            {cityActiveComplaints.length > 0 ? (
              cityActiveComplaints.map((complaint) => (
                <ComplaintCard 
                  key={complaint.id} 
                  complaint={complaint} 
                  showSupportButton={true}
                  onSupport={handleSupport}
                  isOwnComplaint={complaint.citizenName === user?.name || Number(complaint.userId) === Number(user?.id)}
                />
              ))
            ) : (
              <div style={{ gridColumn: '1 / -1', padding: '40px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1', color: '#64748b' }}>
                All clear! No active complaints in Pune.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. CITY COMPLETED WORK TAB */}
      {activeTab === 'city-history' && (
        <div style={{ display: 'grid', gap: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b' }}>
            Pune Cleanup History Archive
          </h3>
          <div className="card-grid">
            {cityResolvedComplaints.length > 0 ? (
              cityResolvedComplaints.map((complaint) => (
                <ComplaintCard 
                  key={complaint.id} 
                  complaint={complaint} 
                  isOwnComplaint={complaint.citizenName === user?.name || Number(complaint.userId) === Number(user?.id)}
                />
              ))
            ) : (
              <div style={{ gridColumn: '1 / -1', padding: '40px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1', color: '#64748b' }}>
                No completed work found in history.
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
