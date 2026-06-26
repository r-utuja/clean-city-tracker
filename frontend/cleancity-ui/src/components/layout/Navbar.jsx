import { useState, useEffect, useMemo } from 'react';
import { LogOut, Sparkles, Bell } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import { getOfflineComplaints } from '../../utils/offlineStore.js';

export default function Navbar() {
  const { user, setUser } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [updateTrigger, setUpdateTrigger] = useState(0);

  // Sync state when local storage updates occur anywhere in the app
  useEffect(() => {
    const handleUpdate = () => setUpdateTrigger(prev => prev + 1);
    window.addEventListener('cleancity-updated', handleUpdate);
    return () => window.removeEventListener('cleancity-updated', handleUpdate);
  }, []);

  const notifications = useMemo(() => {
    if (!user) return [];

    const complaints = getOfflineComplaints();
    const alerts = [];

    if (user.role === 'MANAGER') {
      complaints.forEach(c => {
        if (c.status === 'RESOLVED') {
          alerts.push({
            id: `resolve-${c.id}`,
            text: `Cleanup completed: Complaint #${c.id} (${c.issueType.replaceAll('_', ' ')}) at ${c.locationName} has been successfully resolved!`
          });
        } else if (c.status === 'ASSIGNED') {
          alerts.push({
            id: `assign-${c.id}`,
            text: `Team assigned: Cleanup team dispatched for Complaint #${c.id} (${c.issueType.replaceAll('_', ' ')}) at ${c.locationName}.`
          });
        }
      });
    } else {
      // Citizen: only show for their own complaints
      const myComplaints = complaints.filter(c => c.citizenName === user.name || Number(c.userId) === Number(user.id));
      myComplaints.forEach(c => {
        if (c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS') {
          alerts.push({
            id: `assign-${c.id}`,
            text: `Cleanup team is currently assigned to manage your report #${c.id} (${c.issueType.replaceAll('_', ' ')}) at ${c.locationName}!`
          });
        } else if (c.status === 'RESOLVED') {
          alerts.push({
            id: `resolve-${c.id}`,
            text: `Cleaned and resolved: Your report #${c.id} at ${c.locationName} has been successfully resolved!`
          });
        }
      });
    }

    return alerts.reverse(); // Newest first
  }, [user, updateTrigger]);

  return (
    <header className="navbar" style={{ position: 'relative' }}>
      <div className="brand">
        <Sparkles size={22} />
        <span>CleanCity Pune</span>
      </div>
      <div className="nav-user" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user && (
          <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => setShowDropdown(!showDropdown)}>
            <Bell size={20} color={notifications.length > 0 ? '#0f766e' : '#64748b'} />
            {notifications.length > 0 && (
              <span style={{ 
                position: 'absolute', 
                top: '-8px', 
                right: '-8px', 
                background: '#ef4444', 
                color: '#ffffff', 
                fontSize: '9px', 
                fontWeight: '800', 
                borderRadius: '50%', 
                width: '15px', 
                height: '15px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                {notifications.length}
              </span>
            )}
          </div>
        )}

        <span>{user ? `${user.name} · ${user.role}` : 'Portfolio Demo'}</span>
        
        {user && (
          <button className="icon-button" title="Sign out" onClick={() => setUser(null)}>
            <LogOut size={18} />
          </button>
        )}
      </div>

      {showDropdown && user && (
        <div className="card" style={{ 
          position: 'absolute', 
          right: '20px', 
          top: '60px', 
          width: '320px', 
          maxHeight: '350px', 
          overflowY: 'auto', 
          zIndex: 1000, 
          background: '#ffffff', 
          borderRadius: '12px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
          border: '1px solid #e2e8f0',
          padding: '16px',
          display: 'grid',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b' }}>
              Notifications
            </h4>
            <span style={{ fontSize: '11px', color: '#64748b', cursor: 'pointer', fontWeight: '700' }} onClick={() => setShowDropdown(false)}>Close</span>
          </div>
          {notifications.length > 0 ? (
            <div style={{ display: 'grid', gap: '8px' }}>
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  style={{ 
                    fontSize: '12px', 
                    padding: '10px 12px', 
                    background: '#f8fafc', 
                    borderRadius: '8px', 
                    borderLeft: '4px solid #0f766e', 
                    color: '#334155',
                    lineHeight: '1.4'
                  }}
                >
                  {n.text}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>
              No new updates or activity notifications.
            </div>
          )}
        </div>
      )}
    </header>
  );
}

