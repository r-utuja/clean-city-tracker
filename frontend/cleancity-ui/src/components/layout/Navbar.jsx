import { useState, useEffect, useMemo } from 'react';
import { LogOut, Sparkles, Bell, Sun, Moon } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import { complaintApi } from '../../api/complaintApi.js';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client/dist/sockjs';

export default function Navbar() {
  const { user, setUser } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem("cleancity-theme") || "light");

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('cleancity-theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Load complaints and subscribe to WebSocket updates
  useEffect(() => {
    if (!user) return;

    complaintApi.all().then(setComplaints).catch(err => console.warn('Navbar failed to load complaints:', err.message));

    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      onConnect: () => {
        client.subscribe('/topic/complaints', (message) => {
          const updatedComplaint = JSON.parse(message.body);
          setComplaints(prev => {
            const exists = prev.find(c => c.id === updatedComplaint.id);
            if (exists) {
              return prev.map(c => c.id === updatedComplaint.id ? updatedComplaint : c);
            } else {
              return [...prev, updatedComplaint];
            }
          });
        });
      }
    });
    client.activate();

    return () => {
      client.deactivate();
    };
  }, [user]);

  const notifications = useMemo(() => {
    if (!user || complaints.length === 0) return [];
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
      const myComplaints = complaints.filter(c => Number(c.userId) === Number(user.id));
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
  }, [user, complaints]);

  return (
    <header className="navbar" style={{ position: 'relative' }}>
      <div className="brand">
        <Sparkles size={22} />
        <span>CleanCity Pune</span>
      </div>
      <div className="nav-user" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Theme Toggle Button */}
        <button 
          className="icon-button" 
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} 
          onClick={toggleTheme}
          style={{ display: 'grid', placeItems: 'center' }}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {user && (
          <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => setShowDropdown(!showDropdown)}>
            <Bell size={20} color={notifications.length > 0 ? 'var(--primary)' : 'var(--text-muted)'} />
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
          background: 'var(--bg-surface)', 
          borderRadius: '12px',
          boxShadow: 'var(--shadow-lg)', 
          border: '1px solid var(--border-color)',
          padding: '16px',
          display: 'grid',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Notifications
            </h4>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: '700' }} onClick={() => setShowDropdown(false)}>Close</span>
          </div>
          {notifications.length > 0 ? (
            <div style={{ display: 'grid', gap: '8px' }}>
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  style={{ 
                    fontSize: '12px', 
                    padding: '10px 12px', 
                    background: 'var(--bg-app)', 
                    borderRadius: '8px', 
                    borderLeft: '4px solid var(--primary)', 
                    color: 'var(--text-main)',
                    lineHeight: '1.4'
                  }}
                >
                  {n.text}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '20px 0', textAlign: 'center', fontSize: '12px', color: 'var(--text-light)', fontStyle: 'italic' }}>
              No new updates or activity notifications.
            </div>
          )}
        </div>
      )}
    </header>
  );
}
