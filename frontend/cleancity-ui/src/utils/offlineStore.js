import { WARDS, LOCATIONS } from '../constants/locations.js';

const INITIAL_COMPLAINTS = [
  { 
    id: 1, 
    citizenName: 'Aarav Patil', 
    wardName: 'Shivajinagar-Ghole Road', 
    locationName: 'JM Road', 
    issueType: 'GARBAGE_OVERFLOW', 
    severity: 5, 
    description: 'Overflowing bin near the main bus stop creating bad smell.', 
    status: 'PENDING', 
    supportCount: 4, 
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString() 
  },
  { 
    id: 2, 
    citizenName: 'Sneha Kulkarni', 
    wardName: 'Hadapsar-Mundhwa', 
    locationName: 'Hadapsar', 
    issueType: 'DRAIN_BLOCKAGE', 
    severity: 4, 
    description: 'Severely blocked drainage pipe after heavy overnight rain.', 
    status: 'ASSIGNED', 
    supportCount: 2, 
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString() 
  },
  { 
    id: 3, 
    citizenName: 'Rahul Deshmukh', 
    wardName: 'Dhankawadi-Katraj', 
    locationName: 'Katraj', 
    issueType: 'ILLEGAL_DUMPING', 
    severity: 3, 
    description: 'Construction debris dumped illegally on the pavement.', 
    status: 'RESOLVED', 
    supportCount: 1, 
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString() 
  },
  { 
    id: 4, 
    citizenName: 'Priya Sharma', 
    wardName: 'Kothrud-Bavdhan', 
    locationName: 'Kothrud', 
    issueType: 'PUBLIC_TOILET', 
    severity: 4, 
    description: 'Municipal toilet in highly unhygienic condition with no running water.', 
    status: 'PENDING', 
    supportCount: 2, 
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString() 
  },
  { 
    id: 5, 
    citizenName: 'Vikram Malhotra', 
    wardName: 'Kothrud-Bavdhan', 
    locationName: 'Kothrud', 
    issueType: 'PUBLIC_TOILET', 
    severity: 4, 
    description: 'Clogged sewage outlet causing water logging in public toilet area.', 
    status: 'IN_PROGRESS', 
    supportCount: 0, 
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString() 
  },
  { 
    id: 6, 
    citizenName: 'Ananya Joshi', 
    wardName: 'Shivajinagar-Ghole Road', 
    locationName: 'Shivajinagar', 
    issueType: 'GARBAGE_OVERFLOW', 
    severity: 4, 
    description: 'Litter scattered outside containment bins on the road corner.', 
    status: 'PENDING', 
    supportCount: 0, 
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString() 
  },
  { 
    id: 7, 
    citizenName: 'Amit Shinde', 
    wardName: 'Shivajinagar-Ghole Road', 
    locationName: 'Shivajinagar', 
    issueType: 'GARBAGE_OVERFLOW', 
    severity: 3, 
    description: 'Plastic bags and waste accumulated near local garden entry.', 
    status: 'ESCALATED', 
    supportCount: 0, 
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString() 
  },
  { 
    id: 8, 
    citizenName: 'Neha Gupta', 
    wardName: 'Dhankawadi-Katraj', 
    locationName: 'Katraj', 
    issueType: 'DRAIN_BLOCKAGE', 
    severity: 5, 
    description: 'Major drain water backflow flooding parts of the residential lane.', 
    status: 'PENDING', 
    supportCount: 8, 
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString() 
  },
  { 
    id: 9, 
    citizenName: 'Sandeep Patil', 
    wardName: 'Hadapsar-Mundhwa', 
    locationName: 'Mundhwa', 
    issueType: 'ILLEGAL_DUMPING', 
    severity: 2, 
    description: 'Discarded furniture and cardboard boxes left on sidewalk.', 
    status: 'RESOLVED', 
    supportCount: 3, 
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString() 
  },
  { 
    id: 10, 
    citizenName: 'Kavita Rao', 
    wardName: 'Kothrud-Bavdhan', 
    locationName: 'Bavdhan', 
    issueType: 'GARBAGE_OVERFLOW', 
    severity: 3, 
    description: 'Commercial waste piled up behind market complex.', 
    status: 'PENDING', 
    supportCount: 5, 
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString() 
  }
];

const INITIAL_TEAMS = [
  { 
    id: 1, 
    name: 'Central Rapid Cleanup', 
    status: 'ASSIGNED', 
    ward: { id: 1, name: 'Shivajinagar-Ghole Road' }, 
    baseLocation: { id: 1, name: 'Shivajinagar', graphNodeKey: 'shivajinagar' } 
  },
  { 
    id: 2, 
    name: 'East Drain Response', 
    status: 'ASSIGNED', 
    ward: { id: 3, name: 'Hadapsar-Mundhwa' }, 
    baseLocation: { id: 6, name: 'Hadapsar', graphNodeKey: 'hadapsar' } 
  },
  { 
    id: 3, 
    name: 'South Waste Crew', 
    status: 'ASSIGNED', 
    ward: { id: 4, name: 'Dhankawadi-Katraj' }, 
    baseLocation: { id: 5, name: 'Swargate', graphNodeKey: 'swargate' } 
  },
  { 
    id: 4, 
    name: 'Kothrud Cleaners', 
    status: 'AVAILABLE', 
    ward: { id: 2, name: 'Kothrud-Bavdhan' }, 
    baseLocation: { id: 4, name: 'Kothrud', graphNodeKey: 'kothrud' } 
  },
  { 
    id: 5, 
    name: 'Viman Nagar Sanitation', 
    status: 'AVAILABLE', 
    ward: { id: 3, name: 'Hadapsar-Mundhwa' }, 
    baseLocation: { id: 8, name: 'Viman Nagar', graphNodeKey: 'viman-nagar' } 
  },
  { 
    id: 6, 
    name: 'Shivajinagar Sweepers', 
    status: 'AVAILABLE', 
    ward: { id: 1, name: 'Shivajinagar-Ghole Road' }, 
    baseLocation: { id: 1, name: 'Shivajinagar', graphNodeKey: 'shivajinagar' } 
  }
];

const INITIAL_ASSIGNMENTS = [
  {
    id: 201,
    teamId: 2,
    teamName: 'East Drain Response',
    complaintId: 2,
    assignedAt: new Date(Date.now() - 3600000 * 18).toISOString()
  },
  {
    id: 202,
    teamId: 3,
    teamName: 'South Waste Crew',
    complaintId: 3,
    assignedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    startedAt: new Date(Date.now() - 3600000 * 47).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 46).toISOString()
  },
  {
    id: 203,
    teamId: 3,
    teamName: 'South Waste Crew',
    complaintId: 5,
    assignedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    startedAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 204,
    teamId: 1,
    teamName: 'Central Rapid Cleanup',
    complaintId: 7,
    assignedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
    startedAt: new Date(Date.now() - 3600000 * 35).toISOString()
  },
  {
    id: 205,
    teamId: 2,
    teamName: 'East Drain Response',
    complaintId: 9,
    assignedAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    startedAt: new Date(Date.now() - 3600000 * 71).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 70).toISOString()
  }
];

export function getOfflineComplaints() {
  const saved = localStorage.getItem('cleancity-offline-complaints');
  if (!saved || JSON.parse(saved).length < 10) {
    localStorage.setItem('cleancity-offline-complaints', JSON.stringify(INITIAL_COMPLAINTS));
    localStorage.setItem('cleancity-offline-teams', JSON.stringify(INITIAL_TEAMS));
    localStorage.setItem('cleancity-offline-assignments', JSON.stringify(INITIAL_ASSIGNMENTS));
    return INITIAL_COMPLAINTS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_COMPLAINTS;
  }
}

export function saveOfflineComplaints(complaints) {
  localStorage.setItem('cleancity-offline-complaints', JSON.stringify(complaints));
  window.dispatchEvent(new Event('cleancity-updated'));
}

export function addOfflineComplaint(complaint) {
  const list = getOfflineComplaints();
  const maxId = list.reduce((max, c) => Math.max(max, c.id), 10);
  
  const ward = WARDS.find(w => w.id === Number(complaint.wardId));
  const loc = LOCATIONS.find(l => l.id === Number(complaint.locationId));

  const newComplaint = {
    ...complaint,
    id: maxId + 1,
    citizenName: complaint.citizenName || 'Aarav Patil',
    wardName: ward ? ward.name : 'Unknown Ward',
    locationName: loc ? loc.name : 'Unknown Location',
    status: 'PENDING',
    supportCount: 0,
    createdAt: new Date().toISOString()
  };
  list.push(newComplaint);
  saveOfflineComplaints(list);
  return newComplaint;
}

export function updateOfflineComplaintStatus(id, status) {
  const list = getOfflineComplaints();
  const found = list.find(c => c.id === Number(id));
  if (found) {
    found.status = status;
    saveOfflineComplaints(list);

    // If resolved, release the team
    if (status === 'RESOLVED') {
      const assignments = getOfflineAssignments();
      const assignment = assignments.find(a => Number(a.complaintId) === Number(id));
      if (assignment) {
        updateOfflineTeamStatus(assignment.teamId, 'AVAILABLE');
      }
    }
    return found;
  }
  return null;
}

export function incrementOfflineSupport(id) {
  const list = getOfflineComplaints();
  const found = list.find(c => c.id === Number(id));
  if (found) {
    found.supportCount += 1;
    saveOfflineComplaints(list);
    return found;
  }
  return null;
}

export function getOfflineTeams() {
  const saved = localStorage.getItem('cleancity-offline-teams');
  if (!saved) {
    localStorage.setItem('cleancity-offline-teams', JSON.stringify(INITIAL_TEAMS));
    return INITIAL_TEAMS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_TEAMS;
  }
}

export function updateOfflineTeamStatus(teamId, status) {
  const list = getOfflineTeams();
  const found = list.find(t => t.id === Number(teamId));
  if (found) {
    found.status = status;
    localStorage.setItem('cleancity-offline-teams', JSON.stringify(list));
    window.dispatchEvent(new Event('cleancity-updated'));
    return found;
  }
  return null;
}

export function getOfflineAssignments() {
  const saved = localStorage.getItem('cleancity-offline-assignments');
  if (!saved) {
    localStorage.setItem('cleancity-offline-assignments', JSON.stringify(INITIAL_ASSIGNMENTS));
    return INITIAL_ASSIGNMENTS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return INITIAL_ASSIGNMENTS;
  }
}

export function saveOfflineAssignment(assignment) {
  const list = getOfflineAssignments();
  const filtered = list.filter(a => Number(a.complaintId) !== Number(assignment.complaintId));
  filtered.push(assignment);
  localStorage.setItem('cleancity-offline-assignments', JSON.stringify(filtered));
  window.dispatchEvent(new Event('cleancity-updated'));
}
