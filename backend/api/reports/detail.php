<?php
/**
 * CrimeGuard API: Get Crime Report Details (Strictly Authorized & Sanitized)
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/permissions.php';
require_once __DIR__ . '/../../utils/response.php';

$currentUser = requireAuth();
$role = $currentUser['role'];
$userId = (int)$currentUser['id'];

$reportId = (int)($_GET['id'] ?? 0);
$ref = trim($_GET['ref'] ?? '');

if ($reportId <= 0 && empty($ref)) {
    jsonResponse(false, 'Report ID or reference number is required.', null, 400);
}

$db = Database::getConnection();

// Fetch report
$query = '
    SELECT r.*,
           c.name AS category_name, c.code AS category_code, c.icon AS category_icon, c.severity_level,
           ps.name AS station_name, ps.station_code, ps.contact_phone AS station_phone, ps.contact_email AS station_email,
           u.full_name AS citizen_name, u.email AS citizen_email, u.phone AS citizen_phone,
           ca.id AS active_assignment_id, ca.officer_id AS assigned_officer_id, ca.deadline_date, ca.assignment_notes,
           u_off.full_name AS assigned_officer_name, op.badge_number AS assigned_officer_badge, op.rank AS assigned_officer_rank
    FROM crime_reports r
    JOIN crime_categories c ON c.id = r.category_id
    LEFT JOIN police_stations ps ON ps.id = r.station_id
    LEFT JOIN users u ON u.id = r.citizen_id
    LEFT JOIN case_assignments ca ON ca.report_id = r.id AND ca.status = "active"
    LEFT JOIN users u_off ON u_off.id = ca.officer_id
    LEFT JOIN officer_profiles op ON op.user_id = u_off.id
    WHERE ' . ($reportId > 0 ? 'r.id = ?' : 'r.reference_number = ?') . '
    LIMIT 1
';

$stmt = $db->prepare($query);
$stmt->execute([$reportId > 0 ? $reportId : $ref]);
$report = $stmt->fetch();

if (!$report) {
    jsonResponse(false, 'Crime report not found.', null, 404);
}

// Check permission
if (!verifyReportAccess($currentUser, $report)) {
    jsonResponse(false, 'Access denied. You are not authorized to view this investigation record.', null, 403);
}

$realReportId = (int)$report['id'];

// Fetch Case Status History
$historyStmt = $db->prepare('
    SELECT h.id, h.old_status, h.new_status, h.public_comment, h.internal_comment, h.created_at,
           u.full_name AS changed_by_name, u.role AS changed_by_role
    FROM case_status_history h
    JOIN users u ON u.id = h.changed_by_user_id
    WHERE h.report_id = ?
    ORDER BY h.created_at ASC
');
$historyStmt->execute([$realReportId]);
$history = $historyStmt->fetchAll();

// If citizen, sanitize internal comments and anonymous details
if ($role === 'citizen') {
    foreach ($history as &$h) {
        unset($h['internal_comment']);
    }
    unset($report['rejection_reason']); // If sensitive
}

// Fetch Evidence Files
$evidenceStmt = $db->prepare('
    SELECT id, original_file_name, file_size_bytes, mime_type, file_type, description, is_sensitive, created_at
    FROM evidence_files
    WHERE report_id = ? ' . ($role === 'citizen' ? 'AND is_sensitive = 0' : '') . '
    ORDER BY created_at DESC
');
$evidenceStmt->execute([$realReportId]);
$evidence = $evidenceStmt->fetchAll();

// Fetch Internal Investigation Notes (ONLY for officer, supervisor, admin)
$notes = [];
if (in_array($role, ['officer', 'supervisor', 'admin'], true)) {
    $notesStmt = $db->prepare('
        SELECT n.id, n.note_type, n.note_text, n.is_internal_only, n.created_at,
               u.full_name AS officer_name, op.badge_number
        FROM investigation_notes n
        JOIN users u ON u.id = n.officer_id
        LEFT JOIN officer_profiles op ON op.user_id = u.id
        WHERE n.report_id = ?
        ORDER BY n.created_at DESC
    ');
    $notesStmt->execute([$realReportId]);
    $notes = $notesStmt->fetchAll();
}

// Fetch Investigation Tasks (officer, supervisor, admin)
$tasks = [];
if (in_array($role, ['officer', 'supervisor', 'admin'], true)) {
    $tasksStmt = $db->prepare('
        SELECT t.id, t.title, t.description, t.due_date, t.status, t.completed_at, t.created_at,
               u.full_name AS officer_name
        FROM investigation_tasks t
        JOIN users u ON u.id = t.officer_id
        WHERE t.report_id = ?
        ORDER BY t.created_at DESC
    ');
    $tasksStmt->execute([$realReportId]);
    $tasks = $tasksStmt->fetchAll();
}

// Protect Anonymous reporter identities from non-admin if marked anonymous
if ($report['is_anonymous'] && $role !== 'admin') {
    $report['citizen_name'] = 'Confidential Anonymous Reporter';
    $report['citizen_email'] = null;
    $report['citizen_phone'] = null;
    $report['contact_email'] = null;
    $report['contact_phone'] = null;
}

jsonResponse(true, 'Report details retrieved.', [
    'report' => $report,
    'status_history' => $history,
    'evidence' => $evidence,
    'notes' => $notes,
    'tasks' => $tasks
]);

