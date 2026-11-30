<?php
/**
 * CrimeGuard API: Case Assignment / Reassignment (Supervisor & Admin Only)
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/permissions.php';
require_once __DIR__ . '/../../middleware/csrf.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

$currentUser = requireAuth();
requireRole($currentUser, ['supervisor', 'admin']);
validateCsrfToken();

$input = getJsonInput();
$reportId = (int)($input['report_id'] ?? 0);
$officerId = (int)($input['officer_id'] ?? 0);
$deadlineDate = !empty($input['deadline_date']) ? trim($input['deadline_date']) : null;
$assignmentNotes = trim($input['notes'] ?? '');

if ($reportId <= 0 || $officerId <= 0) {
    jsonResponse(false, 'Valid report ID and officer ID are required.', null, 422);
}

$db = Database::getConnection();

// Verify report exists
$repStmt = $db->prepare('SELECT id, reference_number, citizen_id, station_id, status FROM crime_reports WHERE id = ? LIMIT 1');
$repStmt->execute([$reportId]);
$report = $repStmt->fetch();

if (!$report) {
    jsonResponse(false, 'Crime report not found.', null, 404);
}

// Check supervisor station matching
if ($currentUser['role'] === 'supervisor' && !empty($currentUser['station_id'])) {
    if (!empty($report['station_id']) && (int)$report['station_id'] !== (int)$currentUser['station_id']) {
        jsonResponse(false, 'Unauthorized. Supervisors may only assign cases within their assigned station.', null, 403);
    }
}

// Verify officer exists and is active officer
$offStmt = $db->prepare('
    SELECT u.id, u.full_name, op.station_id, op.rank, op.badge_number
    FROM users u
    JOIN officer_profiles op ON op.user_id = u.id
    WHERE u.id = ? AND u.role = "officer" AND u.status = "active"
    LIMIT 1
');
$offStmt->execute([$officerId]);
$officer = $offStmt->fetch();

if (!$officer) {
    jsonResponse(false, 'Selected officer is not an active eligible investigator.', null, 404);
}

// Deactivate previous active assignment
$deactStmt = $db->prepare('UPDATE case_assignments SET status = "reassigned" WHERE report_id = ? AND status = "active"');
$deactStmt->execute([$reportId]);

// Insert new assignment
$assignStmt = $db->prepare('
    INSERT INTO case_assignments (report_id, officer_id, assigned_by_supervisor_id, status, assignment_notes, deadline_date, assigned_at)
    VALUES (?, ?, ?, "active", ?, ?, NOW())
');
$assignStmt->execute([$reportId, $officerId, $currentUser['id'], $assignmentNotes ?: null, $deadlineDate]);

// Update report status to 'assigned' if it was submitted or under_review
$oldStatus = $report['status'];
$newStatus = in_array($oldStatus, ['submitted', 'under_review']) ? 'assigned' : $oldStatus;

$updReport = $db->prepare('UPDATE crime_reports SET status = ?, station_id = COALESCE(station_id, ?), updated_at = NOW() WHERE id = ?');
$updReport->execute([$newStatus, $officer['station_id'], $reportId]);

// Record in status history
$histStmt = $db->prepare('
    INSERT INTO case_status_history (report_id, old_status, new_status, changed_by_user_id, public_comment, internal_comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
');
$publicMsg = "Case assigned to {$officer['rank']} {$officer['full_name']} (Badge #{$officer['badge_number']}) for official inquiry.";
$internalMsg = "Supervisor assigned case to {$officer['full_name']}. Deadline: " . ($deadlineDate ?: 'Standard 14 days') . ". Notes: {$assignmentNotes}";
$histStmt->execute([$reportId, $oldStatus, $newStatus, $currentUser['id'], $publicMsg, $internalMsg]);

// Notify officer
createNotification(
    $officerId,
    "New Case Assigned: {$report['reference_number']}",
    "You have been assigned case {$report['reference_number']}. Deadline: " . ($deadlineDate ?: 'Not specified'),
    'warning',
    $report['reference_number']
);

// Notify citizen
if (!empty($report['citizen_id'])) {
    createNotification(
        (int)$report['citizen_id'],
        "Investigator Assigned: {$report['reference_number']}",
        $publicMsg,
        'info',
        $report['reference_number']
    );
}

// Log audit
logAudit(
    $currentUser['id'],
    'CASE_ASSIGNED',
    'case_assignments',
    (string)$reportId,
    "Assigned report {$report['reference_number']} to officer {$officer['full_name']} (ID {$officerId})."
);

jsonResponse(true, 'Case assigned successfully.', [
    'report_id' => $reportId,
    'officer_name' => $officer['full_name'],
    'status' => $newStatus
]);

