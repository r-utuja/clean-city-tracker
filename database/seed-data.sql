USE cleancity_pune;

INSERT INTO users (id, name, email, password, role, phone) VALUES
  (1, 'Aarav Patil', 'citizen@pune.in', '$2a$10$fHtqrwYpQB6RYgiVj8Hemuy5wjqkgPmo3h/1J3G/UdTDFysJmZr0u', 'CITIZEN', '9000000001'),
  (2, 'Meera Joshi', 'manager@pune.gov', '$2a$10$fHtqrwYpQB6RYgiVj8Hemuy5wjqkgPmo3h/1J3G/UdTDFysJmZr0u', 'MANAGER', '9000000002');

INSERT INTO wards (id, name, zone) VALUES
  (1, 'Shivajinagar-Ghole Road', 'Central'),
  (2, 'Kothrud-Bavdhan', 'West'),
  (3, 'Hadapsar-Mundhwa', 'East'),
  (4, 'Dhankawadi-Katraj', 'South');

INSERT INTO locations (id, name, latitude, longitude, graph_node_key, ward_id) VALUES
  (1, 'Shivajinagar', 18.5308, 73.8475, 'shivajinagar', 1),
  (2, 'JM Road', 18.5204, 73.8412, 'jm-road', 1),
  (3, 'FC Road', 18.5202, 73.8419, 'fc-road', 1),
  (4, 'Kothrud', 18.5074, 73.8077, 'kothrud', 2),
  (5, 'Swargate', 18.5018, 73.8636, 'swargate', 4),
  (6, 'Hadapsar', 18.5089, 73.9259, 'hadapsar', 3),
  (7, 'Katraj', 18.4529, 73.8652, 'katraj', 4),
  (8, 'Viman Nagar', 18.5679, 73.9143, 'viman-nagar', 3),
  (9, 'Kalyani Nagar', 18.5481, 73.9033, 'kalyani-nagar', 3);

INSERT INTO managers (id, user_id, ward_id, designation) VALUES
  (1, 2, 1, 'Ward Sanitation Manager');

INSERT INTO cleanup_teams (id, name, ward_id, base_location_id, status) VALUES
  (1, 'Central Rapid Cleanup', 1, 1, 'AVAILABLE'),
  (2, 'East Drain Response', 3, 6, 'AVAILABLE'),
  (3, 'South Waste Crew', 4, 5, 'AVAILABLE');

INSERT INTO complaints (id, user_id, ward_id, location_id, issue_type, severity, description, status, support_count) VALUES
  (1, 1, 1, 2, 'GARBAGE_OVERFLOW', 5, 'Overflowing bin near bus stop creating smell and traffic obstruction.', 'PENDING', 4),
  (2, 1, 3, 6, 'DRAIN_BLOCKAGE', 4, 'Blocked drain after rainfall near market lane.', 'PENDING', 2),
  (3, 1, 4, 7, 'ILLEGAL_DUMPING', 3, 'Construction waste dumped beside main road.', 'ASSIGNED', 1);

INSERT INTO status_history (complaint_id, old_status, new_status, changed_by_user_id) VALUES
  (1, NULL, 'PENDING', 1),
  (2, NULL, 'PENDING', 1),
  (3, NULL, 'PENDING', 1),
  (3, 'PENDING', 'ASSIGNED', 2);
