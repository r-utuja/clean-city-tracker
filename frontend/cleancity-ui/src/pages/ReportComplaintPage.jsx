import { useState } from 'react';
import { complaintApi } from '../api/complaintApi.js';
import ComplaintForm from '../components/complaints/ComplaintForm.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';

export default function ReportComplaintPage() {
  const [created, setCreated] = useState(null);

  async function createComplaint(payload, imageFile) {
    setCreated(await complaintApi.create(payload, imageFile));
  }

  return (
    <>
      <PageHeader eyebrow="Citizen" title="Report cleanliness issue" />
      <ComplaintForm onSubmit={createComplaint} />
      {created && <p className="success">Complaint #{created.id} submitted with {created.status} status.</p>}
    </>
  );
}
