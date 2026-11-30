<?php
/**
 * CrimeGuard API: Mark Notifications as Read
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../utils/response.php';

$currentUser = requireAuth();
$userId = (int)$currentUser['id'];

$input = getJsonInput();
$notificationId = (int)($input['notification_id'] ?? 0);
$markAll = !empty($input['mark_all']);

$db = Database::getConnection();

if ($markAll) {
    $stmt = $db->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?');
    $stmt->execute([$userId]);
} elseif ($notificationId > 0) {
    $stmt = $db->prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?');
    $stmt->execute([$notificationId, $userId]);
}

jsonResponse(true, 'Notifications updated.');

