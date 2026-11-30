<?php
/**
 * CrimeGuard API: Update Case Status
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
requireRole($currentUser, ['officer', 'supervisor', 'admin']);
validateCsrfToken();

$input = getJsonInput();
$reportId = (int)($input['report_id'] ?? 0);
$newStatus = trim($input['status'] ?? '');
$publicComment = trim($input['public_comment'] ?? '');
$internalComment = trim($input['internal_comment'] ?? '');
$resolutionSummary = trim($input['resolution_summary'] ?? '');

$validStatuses = [
    'submitted',
    'under_review',
    'assigned',
    'under_investigation',
    'evidence_collected',
    'in_court',
    'resolved',
    'dismissed'
];

if (!in_array($newStatus, $validStatuses, true)) {
    jsonResponse(false, 'Invalid case status requested.', null, 422);
}

$db = Database::getConnection();

// Fetch existing report
$stmt = $db->prepare('
    SELECT r.*, ca.officer_id AS assigned_officer_id 
    FROM crime_reports r 
    LEFT JOIN case_assignments ca ON ca.report_id = r.id AND ca.status = "active"
    WHERE r.id = ? LIMIT 1
');
$stmt->execute([$reportId]);
$report = $stmt->fetch();

if (!$report) {
    jsonResponse(false, 'Report not found.', null, 404);
}

// Check authorization
if (!verifyReportAccess($currentUser, $report)) {
    jsonResponse(false, 'Unauthorized. You do not have permission to modify this case.', null, 403);
}

$oldStatus = $report['status'];

// Update crime_reports
$updateSql = '
    UPDATE crime_reports 
    SET status = ?, 
        updated_at = NOW()' . 
        ($newStatus === 'resolved' ? ', closed_at = NOW(), resolution_summary = ?' : '') .
        ($newStatus === 'dismissed' ? ', closed_at = NOW(), rejection_reason = ?' : '') . '
    WHERE id = ?
';

$params = [$newStatus];
if ($newStatus === 'resolved') {
    $params[] = $resolutionSummary ?: 'Case successfully investigated and resolved.';
} elseif ($newStatus === 'dismissed') {
    $params[] = $resolutionSummary ?: 'Case dismissed after preliminary review.';
}
$params[] = $reportId;

$updateStmt = $db->prepare($updateSql);
$updateStmt->execute($params);

// Insert into case_status_history
$historyStmt = $db->prepare('
    INSERT INTO case_status_history (report_id, old_status, new_status, changed_by_user_id, public_comment, internal_comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
');
$historyStmt->execute([
    $reportId,
    $oldStatus,
    $newStatus,
    $currentUser['id'],
    $publicComment ?: ("Case status transitioned from {$oldStatus} to {$newStatus}."),
    $internalComment ?: null
]);

// If report has citizen, notify citizen
if (!empty($report['citizen_id'])) {
    createNotification(
        (int)$report['citizen_id'],
        "Case Status Update: {$report['reference_number']}",
        "Your report status has been updated to \"" . ucwords(str_replace('_', ' ', $newStatus)) . "\". " . ($publicComment ? "Note: {$publicComment}" : ""),
        $newStatus === 'resolved' ? 'success' : 'info',
        $report['reference_number']
    );
}

// Log audit
logAudit(
    $currentUser['id'],
    'STATUS_CHANGE',
    'crime_reports',
    (string)$reportId,
    "Status changed from {$oldStatus} to {$newStatus} for case {$report['reference_number']}."
);

jsonResponse(true, 'Case status updated successfully.', [
    'report_id' => $reportId,
    'old_status' => $oldStatus,
    'new_status' => $newStatus,
    'updated_at' => date('Y-m-d H:i:s')
]);

