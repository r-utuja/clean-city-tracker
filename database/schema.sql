DROP DATABASE IF EXISTS cleancity_pune;
CREATE DATABASE IF NOT EXISTS cleancity_pune;
USE cleancity_pune;

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('CITIZEN', 'MANAGER') NOT NULL DEFAULT 'CITIZEN',
  phone VARCHAR(20),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wards (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL UNIQUE,
  zone VARCHAR(80)
);

CREATE TABLE locations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(160) NOT NULL,
  latitude DOUBLE NOT NULL,
  longitude DOUBLE NOT NULL,
  graph_node_key VARCHAR(80) UNIQUE,
  ward_id BIGINT NOT NULL,
  CONSTRAINT fk_locations_ward FOREIGN KEY (ward_id) REFERENCES wards(id)
);

CREATE TABLE managers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  ward_id BIGINT NOT NULL,
  designation VARCHAR(120),
  CONSTRAINT fk_managers_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_managers_ward FOREIGN KEY (ward_id) REFERENCES wards(id)
);

CREATE TABLE complaints (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  ward_id BIGINT NOT NULL,
  location_id BIGINT NOT NULL,
  issue_type ENUM('GARBAGE_OVERFLOW', 'ROAD_SWEEPING', 'DRAIN_BLOCKAGE', 'PUBLIC_TOILET', 'ILLEGAL_DUMPING', 'OTHER') NOT NULL,
  severity INT NOT NULL CHECK (severity BETWEEN 1 AND 5),
  description VARCHAR(1000) NOT NULL,
  status ENUM('PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED') NOT NULL DEFAULT 'PENDING',
  support_count INT NOT NULL DEFAULT 0,
  image_path VARCHAR(500),
  ai_severity INT,
  ai_confidence DOUBLE,
  ai_category VARCHAR(120),
  latitude DOUBLE,
  longitude DOUBLE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_complaints_ward FOREIGN KEY (ward_id) REFERENCES wards(id),
  CONSTRAINT fk_complaints_location FOREIGN KEY (location_id) REFERENCES locations(id),
  INDEX idx_complaints_status (status),
  INDEX idx_complaints_ward (ward_id),
  INDEX idx_complaints_priority (severity, support_count, created_at)
);

CREATE TABLE complaint_support (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  complaint_id BIGINT NOT NULL,
  supported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_support_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_support_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
  CONSTRAINT uq_support_once UNIQUE (user_id, complaint_id)
);

CREATE TABLE cleanup_teams (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  ward_id BIGINT NOT NULL,
  base_location_id BIGINT NOT NULL,
  status ENUM('AVAILABLE', 'ASSIGNED', 'OFF_DUTY') NOT NULL DEFAULT 'AVAILABLE',
  CONSTRAINT fk_teams_ward FOREIGN KEY (ward_id) REFERENCES wards(id),
  CONSTRAINT fk_teams_base_location FOREIGN KEY (base_location_id) REFERENCES locations(id)
);

CREATE TABLE assignments (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  manager_id BIGINT NOT NULL,
  team_id BIGINT NOT NULL,
  complaint_id BIGINT NOT NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  started_at DATETIME,
  completed_at DATETIME,
  CONSTRAINT fk_assignments_manager FOREIGN KEY (manager_id) REFERENCES managers(id),
  CONSTRAINT fk_assignments_team FOREIGN KEY (team_id) REFERENCES cleanup_teams(id),
  CONSTRAINT fk_assignments_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id)
);

CREATE TABLE status_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  complaint_id BIGINT NOT NULL,
  old_status ENUM('PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'),
  new_status ENUM('PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED') NOT NULL,
  changed_by_user_id BIGINT,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_status_history_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id),
  CONSTRAINT fk_status_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id)
);
