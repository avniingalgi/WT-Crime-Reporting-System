-- ==============================================================
-- CrimeGuard — Fictional Demonstration Seed Data
-- ==============================================================

USE `crimeguard_db`;

-- Disable FK checks for clean seeding
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE `audit_logs`;
TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `investigation_tasks`;
TRUNCATE TABLE `investigation_notes`;
TRUNCATE TABLE `evidence_files`;
TRUNCATE TABLE `case_status_history`;
TRUNCATE TABLE `case_assignments`;
TRUNCATE TABLE `crime_reports`;
TRUNCATE TABLE `crime_categories`;
TRUNCATE TABLE `officer_profiles`;
TRUNCATE TABLE `police_stations`;
TRUNCATE TABLE `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. USERS
-- Passwords:
-- Admin:      Admin@123
-- Supervisor: Supervisor@123
-- Officer:    Officer@123
-- Citizen:    Citizen@123
-- -------------------------------------------------------------
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `role`, `status`, `avatar_url`, `created_at`) VALUES
(1, 'System Administrator', 'admin@crimeguard.org', '$2y$10$ypUNKMaLBfgJRDsLYr/6pOcV3jxUwHv8Yf0jor/WlTFChQ6A.GwSG', '+1 (555) 019-2001', 'admin', 'active', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', NOW()),
(2, 'Captain Arthur Hayes', 'supervisor.central@crimeguard.org', '$2y$10$lu8DICgbDnChJzEQ/ho/wOQJmyC9Hs6yK2266sfWQOJP.J8eFnWrW', '+1 (555) 019-2002', 'supervisor', 'active', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', NOW()),
(3, 'Commander Elena Rostova', 'supervisor.north@crimeguard.org', '$2y$10$lu8DICgbDnChJzEQ/ho/wOQJmyC9Hs6yK2266sfWQOJP.J8eFnWrW', '+1 (555) 019-2003', 'supervisor', 'active', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', NOW()),
(4, 'Inspector Rajesh Sharma', 'officer.sharma@crimeguard.org', '$2y$10$ZhIbzHRIk.vPsPMKW/PK7O6FOIUh7roz.kF7kGJthOkbDpPkU7fNK', '+1 (555) 019-2004', 'officer', 'active', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', NOW()),
(5, 'Sub-Inspector Priya Patel', 'officer.patel@crimeguard.org', '$2y$10$ZhIbzHRIk.vPsPMKW/PK7O6FOIUh7roz.kF7kGJthOkbDpPkU7fNK', '+1 (555) 019-2005', 'officer', 'active', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', NOW()),
(6, 'Detective David Chen', 'officer.chen@crimeguard.org', '$2y$10$ZhIbzHRIk.vPsPMKW/PK7O6FOIUh7roz.kF7kGJthOkbDpPkU7fNK', '+1 (555) 019-2006', 'officer', 'active', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', NOW()),
(7, 'Johnathan Doe', 'citizen.john@example.com', '$2y$10$66E5b/1oGYb4N6nhpjTzU.0BANqoHIm1S0lIkQwMX9cT6UrCZYaFu', '+1 (555) 019-3001', 'citizen', 'active', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', NOW()),
(8, 'Jane Miller', 'citizen.jane@example.com', '$2y$10$66E5b/1oGYb4N6nhpjTzU.0BANqoHIm1S0lIkQwMX9cT6UrCZYaFu', '+1 (555) 019-3002', 'citizen', 'active', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', NOW()),
(9, 'Alex Rivera', 'citizen.alex@example.com', '$2y$10$66E5b/1oGYb4N6nhpjTzU.0BANqoHIm1S0lIkQwMX9cT6UrCZYaFu', '+1 (555) 019-3003', 'citizen', 'active', 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150', NOW());

-- -------------------------------------------------------------
-- 2. POLICE STATIONS
-- -------------------------------------------------------------
INSERT INTO `police_stations` (`id`, `station_code`, `name`, `address`, `city`, `state`, `jurisdiction_area`, `contact_phone`, `contact_email`, `is_active`, `created_at`) VALUES
(1, 'CPS-01', 'Central Metropolitan Station', '100 Government Plaza, Downtown Sector', 'Metropolis', 'Metro State', 'Downtown, Financial District, Waterfront Promenade', '+1 (555) 019-4001', 'central.station@crimeguard.org', 1, NOW()),
(2, 'MND-02', 'Metro North Division Precinct', '452 Elmridge Parkway, North Sector', 'Metropolis', 'Metro State', 'North Suburbs, Highgate Park, Highland Commercial Zone', '+1 (555) 019-4002', 'north.precinct@crimeguard.org', 1, NOW()),
(3, 'CCC-03', 'Cyber Crime & Special Cells', '88 Innovation Boulevard, Tech Park Tower B', 'Metropolis', 'Metro State', 'City-wide Cyber, Financial Frauds, Identity Theft', '+1 (555) 019-4003', 'cyber.cell@crimeguard.org', 1, NOW()),
(4, 'SHP-04', 'South Harbour Precinct', '12 Dockside Way, Maritime Quarter', 'Metropolis', 'Metro State', 'Port Terminals, Shipyards, South Coastal Belt', '+1 (555) 019-4004', 'harbour.precinct@crimeguard.org', 1, NOW());

-- -------------------------------------------------------------
-- 3. OFFICER PROFILES
-- -------------------------------------------------------------
INSERT INTO `officer_profiles` (`id`, `user_id`, `station_id`, `badge_number`, `rank`, `specialization`, `is_available`, `created_at`) VALUES
(1, 4, 1, 'CP-4401', 'Senior Inspector', 'Cyber Fraud & Economic Offenses', 1, NOW()),
(2, 5, 1, 'CP-4402', 'Sub-Inspector', 'Property Crime & Burglary', 1, NOW()),
(3, 6, 2, 'MN-5501', 'Detective Inspector', 'Violent Offenses & Forensics', 1, NOW());

-- -------------------------------------------------------------
-- 4. CRIME CATEGORIES
-- -------------------------------------------------------------
INSERT INTO `crime_categories` (`id`, `name`, `code`, `description`, `severity_level`, `icon`, `is_active`, `created_at`) VALUES
(1, 'Cybercrime & Online Fraud', 'CYB', 'Phishing scams, ransomware, unauthorized fund transfers, identity spoofing, and data breaches.', 'high', 'ShieldAlert', 1, NOW()),
(2, 'Theft & Burglary', 'THF', 'Residential break-ins, vehicle theft, shoplifting, and unlawful possession of stolen goods.', 'medium', 'Lock', 1, NOW()),
(3, 'Financial Fraud & Scam', 'FIN', 'Investment fraud, fake check schemes, credit card cloning, and deceptive merchant transactions.', 'high', 'CircleDollarSign', 1, NOW()),
(4, 'Physical Assault & Battery', 'ASL', 'Physical attacks, street violence, domestic disputes, and armed intimidation.', 'critical', 'Flame', 1, NOW()),
(5, 'Vandalism & Property Damage', 'VAN', 'Defacement of public or private property, arson attempts, and structural destruction.', 'low', 'Wrench', 1, NOW()),
(6, 'Harassment & Stalking', 'HAR', 'Persistent stalking, cyber-bullying, threatening communications, and intimidation.', 'high', 'EyeOff', 1, NOW()),
(7, 'Missing Persons', 'MIS', 'Unexplained disappearance of minors, vulnerable individuals, or missing adults.', 'critical', 'UserX', 1, NOW()),
(8, 'Narcotics & Illicit Trade', 'NAR', 'Suspicious drug trafficking, illegal substance distribution, or unauthorized pharmacy sales.', 'high', 'AlertOctagon', 1, NOW());

-- -------------------------------------------------------------
-- 5. CRIME REPORTS
-- -------------------------------------------------------------
INSERT INTO `crime_reports` (
  `id`, `reference_number`, `citizen_id`, `category_id`, `station_id`, 
  `incident_date`, `incident_time`, `incident_location`, `landmark`, 
  `latitude`, `longitude`, `description`, `witness_details`, `is_anonymous`, 
  `contact_email`, `contact_phone`, `status`, `priority`, 
  `rejection_reason`, `resolution_summary`, `created_at`
) VALUES
(
  1, 'CR-2026-08192', 7, 1, 1,
  '2026-10-10', '14:30:00', 'Online Banking / 14th Ave Residence', 'Near City Center Bank branch',
  40.7128, -74.0060,
  'Received an official-looking notification purportedly from my bank alerting to an urgent security review. Clicked the verification portal which spoofed the authentic portal, resulting in an unauthorized wire transfer of $3,450 to an offshore account.',
  'Bank branch officer contacted: Officer Miller (Account verification ref #B-8819)', 0,
  'citizen.john@example.com', '+1 (555) 019-3001', 'under_investigation', 'high',
  NULL, NULL, DATE_SUB(NOW(), INTERVAL 7 DAY)
),
(
  2, 'CR-2026-04918', 8, 2, 1,
  '2026-10-12', '21:15:00', '742 Evergreen Terrace, North Ridge', 'Opposite North Ridge Library',
  40.7282, -73.9942,
  'Returned home from work to discover the rear sliding patio door forced open. Master bedroom was ransacked; stolen items include two laptops, a Nikon DSLR camera, and family heirloom jewelry estimated at $5,200.',
  'Neighbor across street (Mrs. Higgins) noted an unfamiliar gray compact sedan idling near driveway around 20:45.', 0,
  'citizen.jane@example.com', '+1 (555) 019-3002', 'evidence_collected', 'medium',
  NULL, NULL, DATE_SUB(NOW(), INTERVAL 5 DAY)
),
(
  3, 'CR-2026-01204', 7, 3, 3,
  '2026-09-28', '11:00:00', 'Tech Park Suites, Suite 402', 'Building 4 Innovation Hub',
  40.7580, -73.9855,
  'Vendor invoice email address spoofed by one character. Wire of $8,900 sent to fraudulent routing number before discrepancy was flagged by supplier controller.',
  'Company accountant provided audit mail headers and authentic contract invoice.', 0,
  'citizen.john@example.com', '+1 (555) 019-3001', 'resolved', 'high',
  NULL, 'Bank intercepted transaction in coordination with Cyber Crime Cell. $8,900 frozen and restored to victim account. Source IP traced to compromised VPS provider.', DATE_SUB(NOW(), INTERVAL 19 DAY)
),
(
  4, 'CR-2026-09331', 9, 4, 2,
  '2026-10-14', '23:45:00', 'Metro North Subway Station Exit B', 'Near Oakwood pedestrian underpass',
  40.7831, -73.9712,
  'Two unidentified males approached while exiting the subway station, demanded wallet and phone, and struck complainant on left shoulder with a blunt instrument when resisting before fleeing toward 8th Street.',
  'Underpass transit worker assisted and contacted local ambulance dispatch.', 0,
  'citizen.alex@example.com', '+1 (555) 019-3003', 'in_court', 'critical',
  NULL, 'Suspect apprehended with victim personal belongings. Indictment filed with District Attorney.', DATE_SUB(NOW(), INTERVAL 3 DAY)
),
(
  5, 'CR-2026-07442', NULL, 8, 1,
  '2026-10-15', '02:00:00', 'Abandoned Cold Storage Warehouse, Pier 19', 'Dockside Industrial Strip',
  40.6900, -74.0200,
  'Repetitive late-night vehicle exchanges observed between 01:30 and 03:30 AM involving unmarked cargo vans and concealed packages. Activity occurs every Tuesday and Friday.',
  'Security camera footage available at neighbouring marine supply warehouse.', 1,
  NULL, NULL, 'under_review', 'urgent',
  NULL, NULL, DATE_SUB(NOW(), INTERVAL 2 DAY)
),
(
  6, 'CR-2026-03119', 8, 5, 2,
  '2026-10-16', '16:00:00', 'Highgate Community Park Pavilion', 'Children playground east wing',
  40.7910, -73.9600,
  'Extensive spray-painted offensive graffiti across public restroom exterior walls and broken solar walkway lighting fixtures.',
  'Park maintenance staff noticed damage during morning inspection at 07:00.', 0,
  'citizen.jane@example.com', '+1 (555) 019-3002', 'submitted', 'low',
  NULL, NULL, DATE_SUB(NOW(), INTERVAL 1 DAY)
);

-- -------------------------------------------------------------
-- 6. CASE ASSIGNMENTS
-- -------------------------------------------------------------
INSERT INTO `case_assignments` (`id`, `report_id`, `officer_id`, `assigned_by_supervisor_id`, `status`, `assignment_notes`, `deadline_date`, `assigned_at`) VALUES
(1, 1, 4, 2, 'active', 'Track transaction IP logs and issue formal preservation letter to financial institution.', DATE_ADD(CURRENT_DATE, INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, 2, 5, 2, 'active', 'Canvass neighborhood security cameras and coordinate with pawn shop registry.', DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 3, 4, 2, 'completed', 'Coordinate with Cyber Crime Cell for bank freezing order.', DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY)),
(4, 4, 6, 3, 'active', 'Subway CCTV footage retrieved; assault weapons recovered and submitted to forensics.', DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY));

-- -------------------------------------------------------------
-- 7. CASE STATUS HISTORY
-- -------------------------------------------------------------
INSERT INTO `case_status_history` (`id`, `report_id`, `old_status`, `new_status`, `changed_by_user_id`, `public_comment`, `internal_comment`, `created_at`) VALUES
(1, 1, 'submitted', 'under_review', 2, 'Report received and assigned to Central Metropolitan Investigation Unit.', 'Initial triage verified legitimate banking complaint.', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, 1, 'under_review', 'assigned', 2, 'Assigned to Inspector Rajesh Sharma, Cyber Crime Specialist.', 'Assigned to Officer Sharma based on specialized financial cyber experience.', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(3, 1, 'assigned', 'under_investigation', 4, 'Formal inquiry opened with clearinghouse and fraud division.', 'Subpoena submitted to intermediary payments gateway.', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(4, 2, 'submitted', 'under_review', 2, 'Report verified by station supervisor.', 'Property burglary validated; high item value.', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(5, 2, 'under_review', 'assigned', 2, 'Assigned to Sub-Inspector Priya Patel.', 'Patel assigned for property investigation.', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(6, 2, 'assigned', 'evidence_collected', 5, 'Forensic fingerprints lifted from entry point; CCTV samples secured.', 'Latent prints matched against regional database pending lab analysis.', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(7, 3, 'submitted', 'under_investigation', 2, 'Fast-tracked emergency investigation due to wire-transfer window.', 'Cyber cell notified immediately.', DATE_SUB(NOW(), INTERVAL 18 DAY)),
(8, 3, 'under_investigation', 'resolved', 4, 'Case resolved. Funds fully recovered and credited back to victim account.', 'Suspect proxy nodes seized; funds repatriation complete.', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(9, 4, 'submitted', 'under_investigation', 3, 'Emergency assault unit mobilized.', 'Priority 1 violent crime assignment.', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(10, 4, 'under_investigation', 'in_court', 6, 'Suspects detained and remanded into judicial custody. Hearing scheduled.', 'Forensic weapon match verified by regional lab.', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- -------------------------------------------------------------
-- 8. EVIDENCE FILES
-- -------------------------------------------------------------
INSERT INTO `evidence_files` (`id`, `report_id`, `uploaded_by_user_id`, `original_file_name`, `stored_file_name`, `file_path`, `file_size_bytes`, `mime_type`, `file_type`, `description`, `is_sensitive`, `created_at`) VALUES
(1, 1, 7, 'phishing_email_headers.pdf', 'ev_2026_08192_01.pdf', 'uploads/evidence/ev_2026_08192_01.pdf', 384000, 'application/pdf', 'document', 'Original fraudulent email notification and full RFC 822 email headers', 0, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 1, 7, 'bank_statement_deduction.png', 'ev_2026_08192_02.png', 'uploads/evidence/ev_2026_08192_02.png', 720000, 'image/png', 'image', 'Screenshot of transaction ledger indicating unauthorized $3,450 outbound transfer', 0, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(3, 2, 8, 'broken_patio_latch.jpg', 'ev_2026_04918_01.jpg', 'uploads/evidence/ev_2026_04918_01.jpg', 1450000, 'image/jpeg', 'image', 'Photograph of forced sliding door frame showing crowbar pry marks', 0, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(4, 2, 5, 'surveillance_gray_sedan.mp4', 'ev_2026_04918_02.mp4', 'uploads/evidence/ev_2026_04918_02.mp4', 8500000, 'video/mp4', 'video', 'Neighborhood security footage capturing suspect vehicle license plate fragment', 1, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(5, 4, 6, 'cctv_underpass_assault.mp4', 'ev_2026_09331_01.mp4', 'uploads/evidence/ev_2026_09331_01.mp4', 12300000, 'video/mp4', 'video', 'Transit authority high-definition surveillance recording incident occurrence', 1, DATE_SUB(NOW(), INTERVAL 2 DAY));

-- -------------------------------------------------------------
-- 9. INVESTIGATION NOTES (Confidential / Internal)
-- -------------------------------------------------------------
INSERT INTO `investigation_notes` (`id`, `report_id`, `officer_id`, `note_type`, `note_text`, `is_internal_only`, `created_at`) VALUES
(1, 1, 4, 'action_taken', 'Issued 2703(d) preservation letter to intermediary cloud hosting platform based in Virginia. Awaiting ISP subscriber logs.', 1, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 1, 4, 'forensic_finding', 'Domain was registered 48 hours before phishing campaign via privacy guard proxy. SSL certificate issued via Let\'s Encrypt.', 1, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 2, 5, 'witness_interview', 'Interviewed neighbor Mrs. Higgins; vehicle was a 2018 Honda Civic with damaged right taillight.', 1, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 2, 5, 'action_taken', 'Shared serial numbers of both stolen laptops with regional pawn trade network database.', 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 4, 6, 'action_taken', 'Suspect vehicle intercepted during traffic stop on 5th Avenue. Victim wallet found under passenger seat.', 1, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- -------------------------------------------------------------
-- 10. INVESTIGATION TASKS
-- -------------------------------------------------------------
INSERT INTO `investigation_tasks` (`id`, `report_id`, `officer_id`, `title`, `description`, `due_date`, `status`, `completed_at`, `created_at`) VALUES
(1, 1, 4, 'Subpoena Bank Wire Logs', 'Request SWIFT transfer trace from sending bank fraud unit.', DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY), 'in_progress', NULL, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 1, 4, 'Analyze Host IP DNS history', 'Run reverse whois and passive DNS queries on malicious domain.', DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY), 'pending', NULL, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 2, 5, 'Check pawn database for camera serial', 'Nikon serial #4902181 flagged in county electronics exchange.', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'completed', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 2, 5, 'Verify doorbell camera at 748 Evergreen', 'Request additional footage from residence two doors down.', DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY), 'pending', NULL, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 4, 6, 'Submit weapon for ballistics & print verification', 'Deliver crowbar & recovered phone to State Forensics Bureau.', DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), 'completed', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY));

-- -------------------------------------------------------------
-- 11. NOTIFICATIONS
-- -------------------------------------------------------------
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `report_reference`, `is_read`, `created_at`) VALUES
(1, 7, 'Case Update: CR-2026-08192', 'Your report has been assigned to Inspector Rajesh Sharma and is currently under active investigation.', 'info', 'CR-2026-08192', 1, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 7, 'Case Resolved: CR-2026-01204', 'Investigation concluded. Funds have been successfully recovered and restored.', 'success', 'CR-2026-01204', 1, DATE_SUB(NOW(), INTERVAL 12 DAY)),
(3, 8, 'Evidence Uploaded: CR-2026-04918', 'Forensic team has logged physical evidence collected from your residence.', 'info', 'CR-2026-04918', 0, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 4, 'New Case Assignment', 'Supervisor Captain Arthur Hayes assigned CR-2026-08192 (Cybercrime) to your queue.', 'warning', 'CR-2026-08192', 0, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(5, 2, 'Unassigned Incident Submitted', 'Anonymous incident CR-2026-07442 requires station triage.', 'urgent', 'CR-2026-07442', 0, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(6, 1, 'System Security Alert', 'Database integrity check completed successfully. 12 tables synced.', 'info', NULL, 1, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- -------------------------------------------------------------
-- 12. AUDIT LOGS
-- -------------------------------------------------------------
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `entity_type`, `entity_id`, `details`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, 1, 'SYSTEM_INIT', 'system', '0', 'Initial database schema and seeds populated', '127.0.0.1', 'CrimeGuard-CLI', DATE_SUB(NOW(), INTERVAL 20 DAY)),
(2, 7, 'REPORT_SUBMITTED', 'crime_reports', '1', 'Citizen John Doe filed report CR-2026-08192', '192.168.1.104', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(3, 2, 'CASE_ASSIGNED', 'case_assignments', '1', 'Supervisor Hayes assigned CR-2026-08192 to Officer Sharma (ID 4)', '10.0.1.15', 'CrimeGuard-Internal/1.0', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(4, 4, 'STATUS_UPDATE', 'crime_reports', '1', 'Officer Sharma updated CR-2026-08192 status to under_investigation', '10.0.1.22', 'CrimeGuard-Officer/1.0', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 8, 'REPORT_SUBMITTED', 'crime_reports', '2', 'Citizen Jane Miller filed report CR-2026-04918', '192.168.1.140', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(6, 2, 'CASE_ASSIGNED', 'case_assignments', '2', 'Supervisor Hayes assigned CR-2026-04918 to Officer Patel (ID 5)', '10.0.1.15', 'CrimeGuard-Internal/1.0', DATE_SUB(NOW(), INTERVAL 4 DAY));

