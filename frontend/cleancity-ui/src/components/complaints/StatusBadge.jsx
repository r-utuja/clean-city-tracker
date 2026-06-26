const classMap = {
  PENDING: 'status pending',
  ASSIGNED: 'status assigned',
  IN_PROGRESS: 'status progress',
  RESOLVED: 'status resolved',
  ESCALATED: 'status escalated'
};

export default function StatusBadge({ status }) {
  return <span className={classMap[status] || 'status'}>{status}</span>;
}
