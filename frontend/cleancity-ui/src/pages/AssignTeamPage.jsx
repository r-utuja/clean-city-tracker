import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { assignmentApi } from '../api/assignmentApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import AssignmentForm from '../components/teams/AssignmentForm.jsx';

export default function AssignTeamPage() {
  const [searchParams] = useSearchParams();
  const [assignment, setAssignment] = useState(null);
  
  const initialComplaintId = searchParams.get('complaintId');

  return (
    <>
      <PageHeader eyebrow="Manager" title="Assign cleanup team" />
      {assignment && (
        <p className="success" style={{ marginBottom: '16px' }}>
          Successfully assigned team <strong>{assignment.teamName}</strong> to complaint #{assignment.complaintId}.
        </p>
      )}
      <AssignmentForm 
        initialComplaintId={initialComplaintId} 
        onSubmit={async (payload) => setAssignment(await assignmentApi.assign(payload))} 
      />
    </>
  );
}
