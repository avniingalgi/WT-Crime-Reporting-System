<?php
/**
 * CrimeGuard API: Update Investigation Task Status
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
$taskId = (int)($input['task_id'] ?? 0);
$status = trim($input['status'] ?? '');

$validStatuses = ['pending', 'in_progress', 'completed', 'overdue'];
if ($taskId <= 0 || !in_array($status, $validStatuses, true)) {
    jsonResponse(false, 'Valid task ID and status are required.', null, 422);
}

$db = Database::getConnection();

$completedAt = ($status === 'completed') ? date('Y-m-d H:i:s') : null;

$stmt = $db->prepare('UPDATE investigation_tasks SET status = ?, completed_at = ? WHERE id = ?');
$stmt->execute([$status, $completedAt, $taskId]);

logAudit($currentUser['id'], 'TASK_UPDATED', 'investigation_tasks', (string)$taskId, "Task marked as {$status}");

jsonResponse(true, 'Task updated.', [
    'task_id' => $taskId,
    'status' => $status,
    'completed_at' => $completedAt
]);

