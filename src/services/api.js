import axios from 'axios';

// Create base Axios client targeting PHP backend
const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 8000,
});

// CSRF token storage
let csrfToken = null;
export const setCsrfToken = (token) => {
  csrfToken = token;
  if (token) {
    apiClient.defaults.headers.common['X-CSRF-Token'] = token;
  } else {
    delete apiClient.defaults.headers.common['X-CSRF-Token'];
  }
};

// =========================================================================
// MOCK / SEED DATA ENGINE (Graceful Fallback when PHP backend is offline)
// =========================================================================

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Cybercrime & Online Fraud', code: 'CYB', description: 'Phishing scams, unauthorized fund transfers, identity theft', severity_level: 'high', icon: 'ShieldAlert' },
  { id: 2, name: 'Theft & Burglary', code: 'THF', description: 'Residential break-ins, vehicle theft, shoplifting', severity_level: 'medium', icon: 'Lock' },
  { id: 3, name: 'Financial Fraud & Scam', code: 'FIN', description: 'Investment fraud, check schemes, credit card cloning', severity_level: 'high', icon: 'CircleDollarSign' },
  { id: 4, name: 'Physical Assault & Battery', code: 'ASL', description: 'Physical attacks, street violence, armed intimidation', severity_level: 'critical', icon: 'Flame' },
  { id: 5, name: 'Vandalism & Property Damage', code: 'VAN', description: 'Defacement of public or private property, broken fixtures', severity_level: 'low', icon: 'Wrench' },
  { id: 6, name: 'Harassment & Stalking', code: 'HAR', description: 'Persistent stalking, cyber-bullying, threatening communications', severity_level: 'high', icon: 'EyeOff' },
  { id: 7, name: 'Missing Persons', code: 'MIS', description: 'Unexplained disappearance of minors or vulnerable individuals', severity_level: 'critical', icon: 'UserX' },
  { id: 8, name: 'Narcotics & Illicit Trade', code: 'NAR', description: 'Suspicious drug trafficking or illegal substance distribution', severity_level: 'high', icon: 'AlertOctagon' },
];

const INITIAL_STATIONS = [
  { id: 1, station_code: 'CPS-01', name: 'Central Metropolitan Station', address: '100 Government Plaza, Downtown', city: 'Metropolis', contact_phone: '+1 (555) 019-4001', contact_email: 'central@crimeguard.org' },
  { id: 2, station_code: 'MND-02', name: 'Metro North Division Precinct', address: '452 Elmridge Parkway, North Sector', city: 'Metropolis', contact_phone: '+1 (555) 019-4002', contact_email: 'north@crimeguard.org' },
  { id: 3, station_code: 'CCC-03', name: 'Cyber Crime & Special Cells', address: '88 Innovation Blvd, Tech Park', city: 'Metropolis', contact_phone: '+1 (555) 019-4003', contact_email: 'cyber@crimeguard.org' },
  { id: 4, station_code: 'SHP-04', name: 'South Harbour Precinct', address: '12 Dockside Way, Maritime Quarter', city: 'Metropolis', contact_phone: '+1 (555) 019-4004', contact_email: 'harbour@crimeguard.org' },
];

export const DEMO_USERS = {
  citizen: {
    id: 7,
    full_name: 'Johnathan Doe',
    email: 'citizen.john@example.com',
    role: 'citizen',
    status: 'active',
    phone: '+1 (555) 019-3001',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
  },
  officer: {
    id: 4,
    full_name: 'Inspector Rajesh Sharma',
    email: 'officer.sharma@crimeguard.org',
    role: 'officer',
    status: 'active',
    phone: '+1 (555) 019-2004',
    station_id: 1,
    station_name: 'Central Metropolitan Station',
    badge_number: 'CP-4401',
    rank: 'Senior Inspector',
    specialization: 'Cyber Fraud & Economic Offenses',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
  },
  supervisor: {
    id: 2,
    full_name: 'Captain Arthur Hayes',
    email: 'supervisor.central@crimeguard.org',
    role: 'supervisor',
    status: 'active',
    phone: '+1 (555) 019-2002',
    station_id: 1,
    station_name: 'Central Metropolitan Station',
    badge_number: 'CP-SUP-101',
    rank: 'Police Captain',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
};

let mockReports = [
  {
    id: 1,
    reference_number: 'CR-2026-08192',
    citizen_id: 7,
    citizen_name: 'Johnathan Doe',
    citizen_email: 'citizen.john@example.com',
    category_id: 1,
    category_name: 'Cybercrime & Online Fraud',
    category_code: 'CYB',
    category_icon: 'ShieldAlert',
    station_id: 1,
    station_name: 'Central Metropolitan Station',
    incident_date: '2026-10-10',
    incident_time: '14:30',
    incident_location: 'Online Banking / 14th Ave Residence',
    landmark: 'Near City Center Bank branch',
    description: 'Received an official-looking notification purportedly from my bank alerting to an urgent security review. Clicked the verification portal which spoofed the authentic portal, resulting in an unauthorized wire transfer of $3,450 to an offshore account.',
    witness_details: 'Bank branch officer contacted: Officer Miller (Account verification ref #B-8819)',
    is_anonymous: 0,
    status: 'under_investigation',
    priority: 'high',
    assigned_officer_id: 4,
    assigned_officer_name: 'Inspector Rajesh Sharma',
    created_at: '2026-10-10 14:45:00',
    updated_at: '2026-10-12 11:20:00',
  },
  {
    id: 2,
    reference_number: 'CR-2026-04918',
    citizen_id: 8,
    citizen_name: 'Jane Miller',
    citizen_email: 'citizen.jane@example.com',
    category_id: 2,
    category_name: 'Theft & Burglary',
    category_code: 'THF',
    category_icon: 'Lock',
    station_id: 1,
    station_name: 'Central Metropolitan Station',
    incident_date: '2026-10-12',
    incident_time: '21:15',
    incident_location: '742 Evergreen Terrace, North Ridge',
    landmark: 'Opposite North Ridge Library',
    description: 'Returned home from work to discover the rear sliding patio door forced open. Master bedroom was ransacked; stolen items include two laptops, a Nikon DSLR camera, and family heirloom jewelry estimated at $5,200.',
    witness_details: 'Neighbor across street (Mrs. Higgins) noted an unfamiliar gray compact sedan idling near driveway around 20:45.',
    is_anonymous: 0,
    status: 'evidence_collected',
    priority: 'medium',
    assigned_officer_id: 5,
    assigned_officer_name: 'Sub-Inspector Priya Patel',
    created_at: '2026-10-12 21:50:00',
    updated_at: '2026-10-14 09:15:00',
  },
  {
    id: 3,
    reference_number: 'CR-2026-01204',
    citizen_id: 7,
    citizen_name: 'Johnathan Doe',
    citizen_email: 'citizen.john@example.com',
    category_id: 3,
    category_name: 'Financial Fraud & Scam',
    category_code: 'FIN',
    category_icon: 'CircleDollarSign',
    station_id: 3,
    station_name: 'Cyber Crime & Special Cells',
    incident_date: '2026-09-28',
    incident_time: '11:00',
    incident_location: 'Tech Park Suites, Suite 402',
    landmark: 'Building 4 Innovation Hub',
    description: 'Vendor invoice email address spoofed by one character. Wire of $8,900 sent to fraudulent routing number before discrepancy was flagged by supplier controller.',
    witness_details: 'Company accountant provided audit mail headers and authentic contract invoice.',
    is_anonymous: 0,
    status: 'resolved',
    priority: 'high',
    assigned_officer_id: 4,
    assigned_officer_name: 'Inspector Rajesh Sharma',
    resolution_summary: 'Bank intercepted transaction in coordination with Cyber Crime Cell. $8,900 frozen and restored to victim account. Source IP traced to compromised VPS provider.',
    created_at: '2026-09-28 11:30:00',
    updated_at: '2026-10-05 16:00:00',
  },
  {
    id: 4,
    reference_number: 'CR-2026-09331',
    citizen_id: 9,
    citizen_name: 'Alex Rivera',
    citizen_email: 'citizen.alex@example.com',
    category_id: 4,
    category_name: 'Physical Assault & Battery',
    category_code: 'ASL',
    category_icon: 'Flame',
    station_id: 2,
    station_name: 'Metro North Division Precinct',
    incident_date: '2026-10-14',
    incident_time: '23:45',
    incident_location: 'Metro North Subway Station Exit B',
    landmark: 'Near Oakwood pedestrian underpass',
    description: 'Two unidentified males approached while exiting the subway station, demanded wallet and phone, and struck complainant on left shoulder with a blunt instrument when resisting before fleeing toward 8th Street.',
    witness_details: 'Underpass transit worker assisted and contacted local ambulance dispatch.',
    is_anonymous: 0,
    status: 'in_court',
    priority: 'critical',
    assigned_officer_id: 6,
    assigned_officer_name: 'Detective David Chen',
    resolution_summary: 'Suspect apprehended with victim personal belongings. Indictment filed with District Attorney.',
    created_at: '2026-10-14 23:55:00',
    updated_at: '2026-10-16 14:10:00',
  },
  {
    id: 5,
    reference_number: 'CR-2026-07442',
    citizen_id: null,
    citizen_name: 'Anonymous Citizen',
    category_id: 8,
    category_name: 'Narcotics & Illicit Trade',
    category_code: 'NAR',
    category_icon: 'AlertOctagon',
    station_id: 1,
    station_name: 'Central Metropolitan Station',
    incident_date: '2026-10-15',
    incident_time: '02:00',
    incident_location: 'Abandoned Cold Storage Warehouse, Pier 19',
    landmark: 'Dockside Industrial Strip',
    description: 'Repetitive late-night vehicle exchanges observed between 01:30 and 03:30 AM involving unmarked cargo vans and concealed packages. Activity occurs every Tuesday and Friday.',
    witness_details: 'Security camera footage available at neighbouring marine supply warehouse.',
    is_anonymous: 1,
    status: 'under_review',
    priority: 'urgent',
    assigned_officer_id: null,
    created_at: '2026-10-15 02:40:00',
    updated_at: '2026-10-15 08:30:00',
  },
  {
    id: 6,
    reference_number: 'CR-2026-03119',
    citizen_id: 8,
    citizen_name: 'Jane Miller',
    category_id: 5,
    category_name: 'Vandalism & Property Damage',
    category_code: 'VAN',
    category_icon: 'Wrench',
    station_id: 2,
    station_name: 'Metro North Division Precinct',
    incident_date: '2026-10-16',
    incident_time: '16:00',
    incident_location: 'Highgate Community Park Pavilion',
    landmark: 'Children playground east wing',
    description: 'Extensive spray-painted offensive graffiti across public restroom exterior walls and broken solar walkway lighting fixtures.',
    witness_details: 'Park maintenance staff noticed damage during morning inspection at 07:00.',
    is_anonymous: 0,
    status: 'submitted',
    priority: 'low',
    assigned_officer_id: null,
    created_at: '2026-10-16 16:30:00',
    updated_at: '2026-10-16 16:30:00',
  }
];

let mockTimeline = {
  1: [
    { new_status: 'submitted', public_comment: 'Report received and registered in CrimeGuard central repository.', created_at: '2026-10-10 14:45:00' },
    { new_status: 'under_review', public_comment: 'Triage team reviewed digital fraud complaint and initiated financial verification.', created_at: '2026-10-11 09:30:00' },
    { new_status: 'assigned', public_comment: 'Assigned to Inspector Rajesh Sharma, Cyber Crime Specialist.', created_at: '2026-10-11 11:00:00' },
    { new_status: 'under_investigation', public_comment: 'Formal inquiry opened with clearinghouse and fraud division. Preservation order issued.', created_at: '2026-10-12 11:20:00' },
  ],
  2: [
    { new_status: 'submitted', public_comment: 'Report received and logged.', created_at: '2026-10-12 21:50:00' },
    { new_status: 'assigned', public_comment: 'Assigned to Sub-Inspector Priya Patel.', created_at: '2026-10-13 08:30:00' },
    { new_status: 'evidence_collected', public_comment: 'Forensic fingerprints lifted from entry point; CCTV samples secured from neighborhood.', created_at: '2026-10-14 09:15:00' },
  ],
  3: [
    { new_status: 'submitted', public_comment: 'Report registered.', created_at: '2026-09-28 11:30:00' },
    { new_status: 'under_investigation', public_comment: 'Emergency wire recall request dispatched.', created_at: '2026-09-29 10:00:00' },
    { new_status: 'resolved', public_comment: 'Case resolved. Funds fully recovered and credited back to victim account.', created_at: '2026-10-05 16:00:00' },
  ],
  4: [
    { new_status: 'submitted', public_comment: 'Emergency report logged.', created_at: '2026-10-14 23:55:00' },
    { new_status: 'under_investigation', public_comment: 'Field patrol dispatched and subway CCTV pulled.', created_at: '2026-10-15 01:10:00' },
    { new_status: 'in_court', public_comment: 'Suspects detained and remanded into judicial custody. Hearing scheduled with District Attorney.', created_at: '2026-10-16 14:10:00' },
  ]
};

let mockNotes = {
  1: [
    { id: 1, note_type: 'action_taken', officer_name: 'Inspector Rajesh Sharma', note_text: 'Issued 2703(d) preservation letter to intermediary cloud hosting platform. Awaiting ISP logs.', created_at: '2026-10-12 11:30:00' },
    { id: 2, note_type: 'forensic_finding', officer_name: 'Inspector Rajesh Sharma', note_text: 'Domain was registered 48 hours before phishing campaign via privacy proxy. SSL cert issued via Let\'s Encrypt.', created_at: '2026-10-13 15:40:00' },
  ],
  2: [
    { id: 3, note_type: 'witness_interview', officer_name: 'Sub-Inspector Priya Patel', note_text: 'Interviewed neighbor Mrs. Higgins; vehicle was a 2018 Honda Civic with damaged right taillight.', created_at: '2026-10-13 14:10:00' },
    { id: 4, note_type: 'action_taken', officer_name: 'Sub-Inspector Priya Patel', note_text: 'Shared serial numbers of both stolen laptops with regional pawn trade network database.', created_at: '2026-10-14 09:20:00' },
  ]
};

let mockTasks = {
  1: [
    { id: 1, title: 'Subpoena Bank Wire Logs', description: 'Request SWIFT transfer trace from sending bank fraud unit.', due_date: '2026-10-22', status: 'in_progress', created_at: '2026-10-12 11:35:00' },
    { id: 2, title: 'Analyze Host IP DNS history', description: 'Run reverse whois and passive DNS queries on malicious domain.', due_date: '2026-10-24', status: 'pending', created_at: '2026-10-13 15:45:00' },
  ],
  2: [
    { id: 3, title: 'Check pawn database for camera serial', description: 'Nikon serial #4902181 flagged in county electronics exchange.', due_date: '2026-10-15', status: 'completed', completed_at: '2026-10-15 16:00:00', created_at: '2026-10-13 14:15:00' },
    { id: 4, title: 'Verify doorbell camera at 748 Evergreen', description: 'Request additional footage from residence two doors down.', due_date: '2026-10-23', status: 'pending', created_at: '2026-10-14 09:25:00' },
  ]
};

let mockEvidence = {
  1: [
    { id: 1, original_file_name: 'phishing_email_headers.pdf', file_size_bytes: 384000, mime_type: 'application/pdf', file_type: 'document', description: 'Original fraudulent email notification and full headers', is_sensitive: 0, created_at: '2026-10-10 14:48:00' },
    { id: 2, original_file_name: 'bank_statement_deduction.png', file_size_bytes: 720000, mime_type: 'image/png', file_type: 'image', description: 'Screenshot of transaction ledger indicating unauthorized $3,450 outbound transfer', is_sensitive: 0, created_at: '2026-10-10 14:49:00' }
  ],
  2: [
    { id: 3, original_file_name: 'broken_patio_latch.jpg', file_size_bytes: 1450000, mime_type: 'image/jpeg', file_type: 'image', description: 'Photograph of forced sliding door frame showing crowbar pry marks', is_sensitive: 0, created_at: '2026-10-12 21:55:00' }
  ]
};

let mockNotifications = [
  { id: 1, user_id: 7, title: 'Case Update: CR-2026-08192', message: 'Your report has been assigned to Inspector Rajesh Sharma and is currently under active investigation.', type: 'info', report_reference: 'CR-2026-08192', is_read: 0, created_at: '2026-10-11 11:05:00' },
  { id: 2, user_id: 7, title: 'Case Resolved: CR-2026-01204', message: 'Investigation concluded. Funds have been successfully recovered and restored to your account.', type: 'success', report_reference: 'CR-2026-01204', is_read: 1, created_at: '2026-10-05 16:05:00' },
  { id: 3, user_id: 4, title: 'New Case Assignment', message: 'Supervisor Captain Arthur Hayes assigned CR-2026-08192 (Cybercrime) to your queue.', type: 'warning', report_reference: 'CR-2026-08192', is_read: 0, created_at: '2026-10-11 11:00:00' },
  { id: 4, user_id: 2, title: 'Unassigned Incident Submitted', message: 'Anonymous incident CR-2026-07442 requires station triage.', type: 'urgent', report_reference: 'CR-2026-07442', is_read: 0, created_at: '2026-10-15 02:45:00' },
  { id: 5, user_id: 1, title: 'System Security Sync', message: 'Database integrity verified. All tables and foreign keys healthy.', type: 'info', report_reference: null, is_read: 1, created_at: '2026-10-16 00:00:00' },
];

let mockUsersList = [
  { id: 1, full_name: 'System Administrator', email: 'admin@crimeguard.org', role: 'admin', status: 'active', phone: '+1 (555) 019-2001', created_at: '2026-09-01 10:00:00' },
  { id: 2, full_name: 'Captain Arthur Hayes', email: 'supervisor.central@crimeguard.org', role: 'supervisor', status: 'active', phone: '+1 (555) 019-2002', station_name: 'Central Metropolitan Station', badge_number: 'CP-SUP-101', rank: 'Police Captain', created_at: '2026-09-01 10:00:00' },
  { id: 3, full_name: 'Commander Elena Rostova', email: 'supervisor.north@crimeguard.org', role: 'supervisor', status: 'active', phone: '+1 (555) 019-2003', station_name: 'Metro North Division Precinct', badge_number: 'MN-SUP-202', rank: 'Commander', created_at: '2026-09-01 10:00:00' },
  { id: 4, full_name: 'Inspector Rajesh Sharma', email: 'officer.sharma@crimeguard.org', role: 'officer', status: 'active', phone: '+1 (555) 019-2004', station_name: 'Central Metropolitan Station', badge_number: 'CP-4401', rank: 'Senior Inspector', specialization: 'Cyber Fraud & Economic Offenses', active_cases_count: 2, created_at: '2026-09-05 11:30:00' },
  { id: 5, full_name: 'Sub-Inspector Priya Patel', email: 'officer.patel@crimeguard.org', role: 'officer', status: 'active', phone: '+1 (555) 019-2005', station_name: 'Central Metropolitan Station', badge_number: 'CP-4402', rank: 'Sub-Inspector', specialization: 'Property Crime & Burglary', active_cases_count: 1, created_at: '2026-09-06 09:15:00' },
  { id: 6, full_name: 'Detective David Chen', email: 'officer.chen@crimeguard.org', role: 'officer', status: 'active', phone: '+1 (555) 019-2006', station_name: 'Metro North Division Precinct', badge_number: 'MN-5501', rank: 'Detective Inspector', specialization: 'Violent Offenses & Forensics', active_cases_count: 1, created_at: '2026-09-08 14:00:00' },
  { id: 7, full_name: 'Johnathan Doe', email: 'citizen.john@example.com', role: 'citizen', status: 'active', phone: '+1 (555) 019-3001', created_at: '2026-09-12 16:45:00' },
  { id: 8, full_name: 'Jane Miller', email: 'citizen.jane@example.com', role: 'citizen', status: 'active', phone: '+1 (555) 019-3002', created_at: '2026-09-15 12:20:00' },
  { id: 9, full_name: 'Alex Rivera', email: 'citizen.alex@example.com', role: 'citizen', status: 'active', phone: '+1 (555) 019-3003', created_at: '2026-10-01 10:10:00' },
];

const REGISTERED_MOCK_USERS_KEY = 'crimeguard_registered_mock_users';
const getStoredMockUsers = () => {
  try {
    const stored = localStorage.getItem(REGISTERED_MOCK_USERS_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((user) => (
      user
      && typeof user.email === 'string'
      && typeof user.password_hash === 'string'
      && typeof user.password_salt === 'string'
    )) : [];
  } catch (err) {
    return [];
  }
};

let registeredMockUsers = getStoredMockUsers();
mockUsersList.push(...registeredMockUsers.map(({ password_hash, password_salt, ...user }) => user));

const bytesToHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const hexToBytes = (hex) => new Uint8Array(hex.match(/.{2}/g).map((byte) => parseInt(byte, 16)));

const hashMockPassword = async (password, salt) => {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure password storage is unavailable in this browser. Use the PHP backend to register.');
  }

  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const hash = await globalThis.crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: hexToBytes(salt),
    iterations: 100000,
    hash: 'SHA-256',
  }, key, 256);

  return bytesToHex(new Uint8Array(hash));
};

const createMockPasswordRecord = async (password) => {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure password storage is unavailable in this browser. Use the PHP backend to register.');
  }
  const salt = bytesToHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
  return { password_salt: salt, password_hash: await hashMockPassword(password, salt) };
};

const verifyMockPassword = async (password, user) => {
  const candidate = await hashMockPassword(password, user.password_salt);
  return candidate === user.password_hash;
};

let mockAuditLogs = [
  { id: 1, user_name: 'System Administrator', user_role: 'admin', action: 'SYSTEM_INIT', entity_type: 'system', entity_id: '0', details: 'Database schema and seed initialized', ip_address: '127.0.0.1', created_at: '2026-09-01 10:00:00' },
  { id: 2, user_name: 'Johnathan Doe', user_role: 'citizen', action: 'REPORT_SUBMITTED', entity_type: 'crime_reports', entity_id: '1', details: 'Filed complaint CR-2026-08192 (Cybercrime)', ip_address: '192.168.1.104', created_at: '2026-10-10 14:45:00' },
  { id: 3, user_name: 'Captain Arthur Hayes', user_role: 'supervisor', action: 'CASE_ASSIGNED', entity_type: 'case_assignments', entity_id: '1', details: 'Assigned CR-2026-08192 to Inspector Rajesh Sharma', ip_address: '10.0.1.15', created_at: '2026-10-11 11:00:00' },
  { id: 4, user_name: 'Inspector Rajesh Sharma', user_role: 'officer', action: 'STATUS_UPDATE', entity_type: 'crime_reports', entity_id: '1', details: 'Updated status to under_investigation', ip_address: '10.0.1.22', created_at: '2026-10-12 11:20:00' },
  { id: 5, user_name: 'Jane Miller', user_role: 'citizen', action: 'REPORT_SUBMITTED', entity_type: 'crime_reports', entity_id: '2', details: 'Filed complaint CR-2026-04918 (Burglary)', ip_address: '192.168.1.140', created_at: '2026-10-12 21:50:00' },
  { id: 6, user_name: 'Captain Arthur Hayes', user_role: 'supervisor', action: 'CASE_ASSIGNED', entity_type: 'case_assignments', entity_id: '2', details: 'Assigned CR-2026-04918 to Sub-Inspector Priya Patel', ip_address: '10.0.1.15', created_at: '2026-10-13 08:30:00' },
];

// Helper: check if real backend is responding
let isBackendLive = false;
const isBackendUnavailable = (err) => (
  !err.response || [502, 503, 504].includes(err.response.status)
);

export const checkBackendHealth = async () => {
  try {
    const res = await apiClient.get('/index.php', { timeout: 2000 });
    isBackendLive = !!(res.data && res.data.status === 'online');
    return isBackendLive;
  } catch (err) {
    isBackendLive = false;
    return false;
  }
};

// =========================================================================
// UNIFIED API SERVICE (Live PHP with Mock Fallback)
// =========================================================================

export const api = {
  get isLive() {
    return isBackendLive;
  },

  // 1. Authentication
  auth: {
    login: async (email, password) => {
      try {
        const res = await apiClient.post('/auth/login.php', { email, password });
        if (res.data && res.data.data && res.data.data.csrf_token) {
          setCsrfToken(res.data.data.csrf_token);
        }
        isBackendLive = true;
        return res.data;
      } catch (err) {
        // Honor server-side validation/authentication failures. Use the local fallback
        // only for accounts registered while the PHP backend was unavailable.
        if (err.response && ![401, 404].includes(err.response.status) && !isBackendUnavailable(err)) {
          throw new Error(err.response.data?.message || 'Unable to sign in.');
        }

        const normalizedEmail = (email || '').trim().toLowerCase();
        const registeredUser = registeredMockUsers.find(
          (user) => user.email.trim().toLowerCase() === normalizedEmail,
        );

        if (registeredUser) {
          if (!password || !(await verifyMockPassword(password, registeredUser))) {
            throw new Error('Invalid email or password.');
          }
          const { password_hash, password_salt, ...user } = registeredUser;
          return {
            success: true,
            message: 'Signed in successfully (Demo Mode).',
            data: { user, csrf_token: 'mock-csrf-token-xyz' },
          };
        }

        const emailMap = {
          'john.citizen@email.com': 'citizen',
          'citizen.john@example.com': 'citizen',
          'officer.sharma@police.gov': 'officer',
          'officer.sharma@crimeguard.org': 'officer',
          'supervisor.raj@police.gov': 'supervisor',
          'supervisor.central@crimeguard.org': 'supervisor',
          'admin@crimeguard.gov': 'admin',
        };
        const matchedRole = emailMap[normalizedEmail] || Object.keys(DEMO_USERS).find(
          (k) => DEMO_USERS[k].email.toLowerCase() === normalizedEmail
        );
        if (matchedRole && DEMO_USERS[matchedRole]) {
          if (!password || password.trim().length === 0) {
            throw new Error('Please enter your password.');
          }
          const user = DEMO_USERS[matchedRole];
          return {
            success: true,
            message: 'Signed in successfully.',
            data: { user, csrf_token: 'mock-csrf-token-xyz' },
          };
        }
        throw new Error(err.response?.data?.message || 'Invalid email or password.');
      }
    },

    register: async (data) => {
      try {
        const res = await apiClient.post('/auth/register.php', data);
        if (res.data?.data?.csrf_token) {
          setCsrfToken(res.data.data.csrf_token);
        }
        isBackendLive = true;
        return res.data;
      } catch (err) {
        if (err.response && !isBackendUnavailable(err)) {
          throw new Error(err.response.data?.message || 'Unable to register this account.');
        }

        const normalizedEmail = (data.email || '').trim().toLowerCase();
        if (mockUsersList.some((user) => user.email.trim().toLowerCase() === normalizedEmail)) {
          throw new Error('This email address is already registered. Please sign in or use a different email.');
        }

        const passwordRecord = await createMockPasswordRecord(data.password);
        const newId = Date.now();
        const newUser = {
          id: newId,
          full_name: data.full_name,
          email: data.email,
          phone: data.phone || null,
          role: 'citizen',
          status: 'active',
          avatar_url: null,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };
        const registeredUser = { ...newUser, ...passwordRecord };
        try {
          registeredMockUsers = [...registeredMockUsers, registeredUser];
          localStorage.setItem(REGISTERED_MOCK_USERS_KEY, JSON.stringify(registeredMockUsers));
        } catch (storageError) {
          registeredMockUsers = registeredMockUsers.filter((user) => user.id !== newId);
          throw new Error('Could not save this demo account in this browser. Check browser storage and try again.');
        }
        mockUsersList.unshift(newUser);
        return {
          success: true,
          message: 'Account registered successfully (Demo Mode).',
          data: { user: newUser, csrf_token: 'mock-csrf-token' },
        };
      }
    },

    me: async () => {
      try {
        const res = await apiClient.get('/auth/me.php');
        isBackendLive = true;
        return res.data;
      } catch (err) {
        return { success: false };
      }
    },

    logout: async () => {
      try {
        await apiClient.post('/auth/logout.php');
      } catch (e) {
        // Continue
      }
      setCsrfToken(null);
      return { success: true, message: 'Signed out.' };
    },

    getCsrfToken: async () => {
      try {
        const res = await apiClient.get('/auth/csrf.php');
        if (res.data?.data?.csrf_token) {
          setCsrfToken(res.data.data.csrf_token);
        }
        return res.data?.data?.csrf_token;
      } catch (e) {
        return 'mock-csrf-token';
      }
    },
  },

  // 2. Crime Reports
  reports: {
    getAll: async (params = {}) => {
      try {
        const res = await apiClient.get('/reports/index.php', { params });
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        // Mock filter logic
        let filtered = [...mockReports];
        const role = params.role || 'citizen';
        const userId = params.user_id ? Number(params.user_id) : 7;

        if (role === 'citizen') {
          filtered = filtered.filter((r) => r.citizen_id === userId);
        } else if (role === 'officer') {
          if (params.scope === 'available') {
            filtered = filtered.filter((r) => ['submitted', 'under_review'].includes(r.status));
          } else {
            filtered = filtered.filter((r) => r.assigned_officer_id === userId);
          }
        }

        if (params.status && params.status !== 'all') {
          filtered = filtered.filter((r) => r.status === params.status);
        }
        if (params.priority && params.priority !== 'all') {
          filtered = filtered.filter((r) => r.priority === params.priority);
        }
        if (params.category_id && params.category_id !== 'all') {
          filtered = filtered.filter((r) => r.category_id === Number(params.category_id));
        }
        if (params.search) {
          const s = params.search.toLowerCase();
          filtered = filtered.filter(
            (r) =>
              r.reference_number.toLowerCase().includes(s) ||
              r.incident_location.toLowerCase().includes(s) ||
              r.description.toLowerCase().includes(s)
          );
        }

        return {
          reports: filtered,
          pagination: {
            current_page: 1,
            limit: 10,
            total_records: filtered.length,
            total_pages: Math.max(1, Math.ceil(filtered.length / 10)),
          },
        };
      }
    },

    getById: async (id, ref = '') => {
      try {
        const res = await apiClient.get('/reports/detail.php', { params: { id, ref } });
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        const rpt = mockReports.find(
          (r) => (id && r.id === Number(id)) || (ref && r.reference_number.toUpperCase() === ref.toUpperCase())
        );
        if (!rpt) throw new Error('Report not found');

        return {
          report: rpt,
          status_history: mockTimeline[rpt.id] || [],
          evidence: mockEvidence[rpt.id] || [],
          notes: mockNotes[rpt.id] || [],
          tasks: mockTasks[rpt.id] || [],
        };
      }
    },

    track: async (ref) => {
      try {
        const res = await apiClient.get('/reports/track.php', { params: { ref } });
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        const rpt = mockReports.find(
          (r) => r.reference_number.toUpperCase() === ref.trim().toUpperCase()
        );
        if (!rpt) throw new Error(`No case found matching reference "${ref}".`);

        return {
          reference_number: rpt.reference_number,
          category: rpt.category_name,
          category_code: rpt.category_code,
          category_icon: rpt.category_icon,
          incident_date: rpt.incident_date,
          station_name: rpt.station_name || 'Central Metropolitan Division',
          station_phone: '+1 (555) 019-4001',
          current_status: rpt.status,
          priority: rpt.priority,
          created_at: rpt.created_at,
          updated_at: rpt.updated_at,
          timeline: mockTimeline[rpt.id] || [],
        };
      }
    },

    create: async (data) => {
      try {
        const res = await apiClient.post('/reports/create.php', data);
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        const cat = INITIAL_CATEGORIES.find((c) => c.id === Number(data.category_id)) || INITIAL_CATEGORIES[0];
        const newRef = 'CR-' + new Date().getFullYear() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        const newId = mockReports.length + 1;
        const newReport = {
          id: newId,
          reference_number: newRef,
          citizen_id: data.is_anonymous ? null : (data.citizen_id || 7),
          citizen_name: data.is_anonymous ? 'Anonymous Citizen' : 'Johnathan Doe',
          citizen_email: data.is_anonymous ? null : 'citizen.john@example.com',
          category_id: cat.id,
          category_name: cat.name,
          category_code: cat.code,
          category_icon: cat.icon,
          station_id: Number(data.station_id) || 1,
          station_name: 'Central Metropolitan Station',
          incident_date: data.incident_date,
          incident_time: data.incident_time || '12:00',
          incident_location: data.incident_location,
          landmark: data.landmark || null,
          description: data.description,
          witness_details: data.witness_details || null,
          is_anonymous: data.is_anonymous ? 1 : 0,
          status: 'submitted',
          priority: data.priority || 'medium',
          assigned_officer_id: null,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
          updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };

        mockReports.unshift(newReport);
        mockTimeline[newId] = [
          {
            new_status: 'submitted',
            public_comment: 'Report received and registered in CrimeGuard central registry.',
            created_at: newReport.created_at,
          },
        ];

        return {
          id: newId,
          reference_number: newRef,
          status: 'submitted',
          created_at: newReport.created_at,
        };
      }
    },

    updateStatus: async (data) => {
      try {
        const res = await apiClient.post('/reports/update-status.php', data);
        isBackendLive = true;
        return res.data;
      } catch (err) {
        const rpt = mockReports.find((r) => r.id === Number(data.report_id));
        if (rpt) {
          rpt.status = data.status;
          rpt.updated_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
          if (!mockTimeline[rpt.id]) mockTimeline[rpt.id] = [];
          mockTimeline[rpt.id].push({
            new_status: data.status,
            public_comment: data.public_comment || `Status updated to ${data.status}.`,
            created_at: rpt.updated_at,
          });
        }
        return { success: true, message: 'Status updated successfully (Demo Mode).' };
      }
    },
  },

  // 3. Assignments
  assignments: {
    assign: async (data) => {
      try {
        const res = await apiClient.post('/assignments/assign.php', data);
        isBackendLive = true;
        return res.data;
      } catch (err) {
        const rpt = mockReports.find((r) => r.id === Number(data.report_id));
        const off = mockUsersList.find((u) => u.id === Number(data.officer_id));
        if (rpt && off) {
          rpt.assigned_officer_id = off.id;
          rpt.assigned_officer_name = off.full_name;
          rpt.status = 'assigned';
          if (!mockTimeline[rpt.id]) mockTimeline[rpt.id] = [];
          mockTimeline[rpt.id].push({
            new_status: 'assigned',
            public_comment: `Assigned to ${off.rank || 'Officer'} ${off.full_name}.`,
            created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
          });
        }
        return { success: true, message: 'Case assigned successfully (Demo Mode).' };
      }
    },
  },

  // 4. Investigation Notes
  notes: {
    create: async (data) => {
      try {
        const res = await apiClient.post('/notes/create.php', data);
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        const reportId = Number(data.report_id);
        if (!mockNotes[reportId]) mockNotes[reportId] = [];
        const newNote = {
          id: Date.now(),
          note_type: data.note_type || 'general',
          officer_name: 'Inspector Rajesh Sharma',
          note_text: data.note_text,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };
        mockNotes[reportId].unshift(newNote);
        return newNote;
      }
    },
  },

  // 5. Investigation Tasks
  tasks: {
    create: async (data) => {
      try {
        const res = await apiClient.post('/tasks/create.php', data);
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        const reportId = Number(data.report_id);
        if (!mockTasks[reportId]) mockTasks[reportId] = [];
        const newTask = {
          id: Date.now(),
          title: data.title,
          description: data.description || '',
          due_date: data.due_date || null,
          status: 'pending',
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };
        mockTasks[reportId].unshift(newTask);
        return newTask;
      }
    },

    update: async (data) => {
      try {
        const res = await apiClient.post('/tasks/update.php', data);
        isBackendLive = true;
        return res.data;
      } catch (err) {
        Object.values(mockTasks).forEach((taskList) => {
          const t = taskList.find((item) => item.id === Number(data.task_id));
          if (t) {
            t.status = data.status;
            if (data.status === 'completed') {
              t.completed_at = new Date().toISOString().replace('T', ' ').substring(0, 19);
            }
          }
        });
        return { success: true, message: 'Task updated.' };
      }
    },
  },

  // 6. Evidence
  evidence: {
    upload: async (formData) => {
      try {
        const res = await apiClient.post('/evidence/upload.php', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        const reportId = Number(formData.get('report_id') || 1);
        const file = formData.get('file');
        const desc = formData.get('description') || 'Attached evidence';
        if (!mockEvidence[reportId]) mockEvidence[reportId] = [];
        const newEv = {
          id: Date.now(),
          original_file_name: file ? file.name : 'evidence_sample.pdf',
          file_size_bytes: file ? file.size : 524000,
          mime_type: file ? file.type : 'application/pdf',
          file_type: file && file.type.startsWith('image/') ? 'image' : 'document',
          description: desc,
          is_sensitive: 0,
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };
        mockEvidence[reportId].unshift(newEv);
        return newEv;
      }
    },
  },

  // 7. Notifications
  notifications: {
    getAll: async () => {
      try {
        const res = await apiClient.get('/notifications/index.php');
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        return {
          notifications: mockNotifications,
          unread_count: mockNotifications.filter((n) => !n.is_read).length,
        };
      }
    },

    markRead: async (notificationId = null, markAll = false) => {
      try {
        await apiClient.post('/notifications/read.php', { notification_id: notificationId, mark_all: markAll });
      } catch (err) {
        if (markAll) {
          mockNotifications.forEach((n) => (n.is_read = 1));
        } else if (notificationId) {
          const notif = mockNotifications.find((n) => n.id === notificationId);
          if (notif) notif.is_read = 1;
        }
      }
      return { success: true };
    },
  },

  // 8. Analytics & Overview
  analytics: {
    getOverview: async (role = 'citizen', userId = null) => {
      try {
        const res = await apiClient.get('/analytics/overview.php');
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        // Fallback realistic metrics tailored to role
        if (role === 'citizen') {
          return {
            role: 'citizen',
            stats: {
              total_reports: 3,
              submitted: 0,
              under_review: 0,
              under_investigation: 2,
              resolved: 1,
            },
            recent_activity: mockReports.filter((r) => r.citizen_id === 7),
          };
        } else if (role === 'officer') {
          return {
            role: 'officer',
            stats: {
              assigned_cases: 2,
              new_assignments: 0,
              in_progress: 2,
              resolved: 1,
              overdue_tasks: 0,
            },
            charts: {
              status_distribution: [
                { status: 'under_investigation', count: 1 },
                { status: 'resolved', count: 1 },
              ],
            },
          };
        } else if (role === 'supervisor') {
          return {
            role: 'supervisor',
            stats: {
              total_cases: 6,
              unassigned_reports: 2,
              active_officers: 3,
              resolution_rate: '33.3%',
            },
            charts: {
              monthly_trend: [
                { month_label: 'May 2026', total_reports: 18, resolved_count: 14 },
                { month_label: 'Jun 2026', total_reports: 24, resolved_count: 19 },
                { month_label: 'Jul 2026', total_reports: 31, resolved_count: 25 },
                { month_label: 'Aug 2026', total_reports: 28, resolved_count: 22 },
                { month_label: 'Sep 2026', total_reports: 35, resolved_count: 29 },
                { month_label: 'Oct 2026', total_reports: 42, resolved_count: 33 },
              ],
              category_distribution: [
                { category: 'Cybercrime', count: 12, code: 'CYB' },
                { category: 'Theft / Burglary', count: 10, code: 'THF' },
                { category: 'Financial Fraud', count: 8, code: 'FIN' },
                { category: 'Assault', count: 5, code: 'ASL' },
                { category: 'Vandalism', count: 4, code: 'VAN' },
              ],
              officer_workload: [
                { officer_name: 'Rajesh Sharma', badge_number: 'CP-4401', active_cases: 2 },
                { officer_name: 'Priya Patel', badge_number: 'CP-4402', active_cases: 1 },
                { officer_name: 'David Chen', badge_number: 'MN-5501', active_cases: 1 },
              ],
            },
          };
        } else {
          // Admin
          return {
            role: 'admin',
            stats: {
              registered_citizens: 3,
              active_officers: 3,
              police_stations: 4,
              total_reports: 6,
              pending_reports: 4,
              resolved_reports: 2,
            },
            charts: {
              monthly_trend: [
                { month_label: 'May 2026', total_reports: 18, resolved_count: 14 },
                { month_label: 'Jun 2026', total_reports: 24, resolved_count: 19 },
                { month_label: 'Jul 2026', total_reports: 31, resolved_count: 25 },
                { month_label: 'Aug 2026', total_reports: 28, resolved_count: 22 },
                { month_label: 'Sep 2026', total_reports: 35, resolved_count: 29 },
                { month_label: 'Oct 2026', total_reports: 42, resolved_count: 33 },
              ],
              category_distribution: [
                { category: 'Cybercrime', count: 12, code: 'CYB' },
                { category: 'Theft / Burglary', count: 10, code: 'THF' },
                { category: 'Financial Fraud', count: 8, code: 'FIN' },
                { category: 'Assault', count: 5, code: 'ASL' },
                { category: 'Vandalism', count: 4, code: 'VAN' },
              ],
              status_distribution: [
                { status: 'submitted', count: 1 },
                { status: 'under_review', count: 1 },
                { status: 'under_investigation', count: 1 },
                { status: 'evidence_collected', count: 1 },
                { status: 'in_court', count: 1 },
                { status: 'resolved', count: 1 },
              ],
            },
          };
        }
      }
    },
  },

  // 9. Users (Admin / Supervisor)
  users: {
    getAll: async (params = {}) => {
      try {
        const res = await apiClient.get('/users/index.php', { params });
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        let list = [...mockUsersList];
        if (params.role && params.role !== 'all') {
          list = list.filter((u) => u.role === params.role);
        }
        if (params.search) {
          const s = params.search.toLowerCase();
          list = list.filter((u) => u.full_name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
        }
        return list;
      }
    },

    create: async (data) => {
      try {
        const res = await apiClient.post('/users/create.php', data);
        isBackendLive = true;
        return res.data;
      } catch (err) {
        const newUser = {
          id: Date.now(),
          full_name: data.full_name,
          email: data.email,
          phone: data.phone || null,
          role: data.role || 'officer',
          status: 'active',
          badge_number: data.badge_number || 'BADGE-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
          rank: data.rank || 'Officer',
          specialization: data.specialization || 'General',
          station_name: 'Central Metropolitan Station',
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };
        mockUsersList.unshift(newUser);
        return { success: true, message: 'User created (Demo Mode).', data: newUser };
      }
    },

    toggleStatus: async (userId, newStatus) => {
      try {
        const res = await apiClient.post('/users/toggle-status.php', { user_id: userId, status: newStatus });
        isBackendLive = true;
        return res.data;
      } catch (err) {
        const u = mockUsersList.find((item) => item.id === Number(userId));
        if (u) u.status = newStatus;
        return { success: true, message: `Status updated to ${newStatus}.` };
      }
    },
  },

  // 10. Police Stations & Categories
  stations: {
    getAll: async () => {
      try {
        const res = await apiClient.get('/stations/index.php');
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        return INITIAL_STATIONS;
      }
    },
  },

  categories: {
    getAll: async () => {
      try {
        const res = await apiClient.get('/categories/index.php');
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        return INITIAL_CATEGORIES;
      }
    },
  },

  // 11. Audit Logs (Admin)
  audit: {
    getAll: async (params = {}) => {
      try {
        const res = await apiClient.get('/audit/index.php', { params });
        isBackendLive = true;
        return res.data.data;
      } catch (err) {
        return {
          logs: mockAuditLogs,
          pagination: {
            current_page: 1,
            limit: 20,
            total_records: mockAuditLogs.length,
            total_pages: 1,
          },
        };
      }
    },
  },
};

export default apiClient;

