<?php
/**
 * CrimeGuard API: Add Confidential Investigation Note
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
$noteType = trim($input['note_type'] ?? 'general');
$noteText = trim($input['note_text'] ?? '');

if ($reportId <= 0 || empty($noteText)) {
    jsonResponse(false, 'Report ID and investigation note content are required.', null, 422);
}

$db = Database::getConnection();

// Verify report exists
$repStmt = $db->prepare('SELECT id, reference_number FROM crime_reports WHERE id = ? LIMIT 1');
$repStmt->execute([$reportId]);
$report = $repStmt->fetch();

if (!$report) {
    jsonResponse(false, 'Crime report not found.', null, 404);
}

$stmt = $db->prepare('
    INSERT INTO investigation_notes (report_id, officer_id, note_type, note_text, is_internal_only, created_at)
    VALUES (?, ?, ?, ?, 1, NOW())
');
$stmt->execute([$reportId, $currentUser['id'], $noteType, $noteText]);
$noteId = (int)$db->lastInsertId();

logAudit($currentUser['id'], 'NOTE_ADDED', 'investigation_notes', (string)$noteId, "Added {$noteType} note to report {$report['reference_number']}.");

jsonResponse(true, 'Confidential note logged successfully.', [
    'id' => $noteId,
    'report_id' => $reportId,
    'note_type' => $noteType,
    'officer_name' => $currentUser['full_name'],
    'created_at' => date('Y-m-d H:i:s')
], 201);

