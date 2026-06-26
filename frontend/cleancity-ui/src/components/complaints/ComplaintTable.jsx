import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import SeverityBadge from './SeverityBadge.jsx';

export default function ComplaintTable({ complaints = [] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Issue</th>
            <th>Ward</th>
            <th>Location</th>
            <th>Severity</th>
            <th>Support</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((complaint) => (
            <tr key={complaint.id}>
              <td>#{complaint.id}</td>
              <td>{complaint.issueType.replaceAll('_', ' ')}</td>
              <td>{complaint.wardName}</td>
              <td>{complaint.locationName}</td>
              <td><SeverityBadge severity={complaint.severity} /></td>
              <td>{complaint.supportCount}</td>
              <td><StatusBadge status={complaint.status} /></td>
              <td>
                <Link 
                  to={`/complaints/${complaint.id}`} 
                  style={{ fontWeight: '700', color: '#0f766e', fontSize: '13px', textDecoration: 'none' }}
                >
                  Manage
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

