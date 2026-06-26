import { Link } from 'react-router-dom';
import SeverityBadge from '../complaints/SeverityBadge.jsx';
import StatusBadge from '../complaints/StatusBadge.jsx';

export default function PriorityQueuePanel({ items = [] }) {
  return (
    <section className="panel">
      <h2>Urgent Cleanups Required</h2>
      <div className="queue-list">
        {items.map((item) => (
          <Link 
            to={`/complaints/${item.complaint.id}`}
            key={item.complaint.id}
            className="queue-item"
            style={{ textDecoration: 'none', display: 'flex', color: 'inherit', cursor: 'pointer', transition: 'background 0.2s' }}
          >
            <div style={{ flex: 1 }}>
              <strong style={{ display: 'block', fontSize: '13px', color: '#1e293b' }}>
                #{item.complaint.id} {item.complaint.issueType.replaceAll('_', ' ')}
              </strong>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                {item.complaint.wardName} · Urgency Score {item.priorityScore}
              </span>
            </div>
            <SeverityBadge severity={item.complaint.severity} />
            <StatusBadge status={item.complaint.status} />
          </Link>
        ))}
      </div>
    </section>
  );
}

