import { Link } from 'react-router-dom';
import SeverityBadge from './SeverityBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import useAuth from '../../hooks/useAuth.js';
import { supportApi } from '../../api/supportApi.js';

export default function ComplaintCard({ complaint, onSupport, showSupportButton, isOwnComplaint }) {
  const { user } = useAuth();
  const isAssigned = complaint.status === 'ASSIGNED' || complaint.status === 'IN_PROGRESS';
  const isResolved = complaint.status === 'RESOLVED';
  const hasSupported = user ? supportApi.hasSupported(complaint.id, user.id) : false;

  return (
    <article className="card complaint-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', position: 'relative' }}>
      <div>
        <div className="row between" style={{ marginBottom: '12px' }}>
          <SeverityBadge severity={complaint.severity} />
          <StatusBadge status={complaint.status} />
        </div>
        
        <h3 style={{ fontSize: '15px', color: '#1e293b', margin: '0 0 8px 0', fontWeight: '800' }}>
          {complaint.issueType.replaceAll('_', ' ')}
        </h3>
        
        <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 12px 0', lineHeight: '1.5' }}>
          {complaint.description}
        </p>

        <div className="meta" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '11px', color: '#64748b', marginBottom: '12px' }}>
          <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
            {complaint.wardName}
          </span>
          <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
            {complaint.locationName}
          </span>
          <span style={{ background: '#f0fdf4', color: '#166534', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>
            {complaint.supportCount} supports
          </span>
        </div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        {/* Active assignment banner */}
        {isOwnComplaint && isAssigned && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '6px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', marginBottom: '10px' }}>
            Cleanup team assigned to manage this area!
          </div>
        )}

        {/* Resolved banner */}
        {isOwnComplaint && isResolved && (
          <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', padding: '6px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', marginBottom: '10px' }}>
            Area cleaned and resolved!
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
          <Link to={`/complaints/${complaint.id}`} style={{ fontSize: '13px', fontWeight: '700', color: '#0f766e' }}>
            View details
          </Link>

          {showSupportButton && !isResolved && (
            <button 
              onClick={(e) => {
                e.preventDefault();
                if (hasSupported) return;
                onSupport(complaint.id);
              }}
              disabled={hasSupported}
              style={{
                padding: '6px 12px',
                background: hasSupported ? '#e2e8f0' : '#0f766e',
                color: hasSupported ? '#64748b' : '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '700',
                cursor: hasSupported ? 'default' : 'pointer',
                transition: 'background 0.2s'
              }}
            >
              {hasSupported ? 'Supported' : 'Support'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
