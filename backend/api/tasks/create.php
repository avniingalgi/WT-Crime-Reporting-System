<?php
/**
 * CrimeGuard API: Create Investigation Task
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
$title = trim($input['title'] ?? '');
$description = trim($input['description'] ?? '');
$dueDate = !empty($input['due_date']) ? trim($input['due_date']) : null;

if ($reportId <= 0 || empty($title)) {
    jsonResponse(false, 'Report ID and task title are required.', null, 422);
}

$db = Database::getConnection();

$stmt = $db->prepare('
    INSERT INTO investigation_tasks (report_id, officer_id, title, description, due_date, status, created_at)
    VALUES (?, ?, ?, ?, ?, "pending", NOW())
');
$stmt->execute([$reportId, $currentUser['id'], $title, $description ?: null, $dueDate]);
$taskId = (int)$db->lastInsertId();

logAudit($currentUser['id'], 'TASK_CREATED', 'investigation_tasks', (string)$taskId, "Created task: {$title}");

jsonResponse(true, 'Investigation task added.', [
    'id' => $taskId,
    'report_id' => $reportId,
    'title' => $title,
    'status' => 'pending',
    'due_date' => $dueDate,
    'created_at' => date('Y-m-d H:i:s')
], 201);

