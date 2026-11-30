<?php
/**
 * CrimeGuard API: User Notifications
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../utils/response.php';

$currentUser = requireAuth();
$userId = (int)$currentUser['id'];

$db = Database::getConnection();

$stmt = $db->prepare('
    SELECT id, title, message, type, report_reference, is_read, created_at
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 30
');
$stmt->execute([$userId]);
$notifications = $stmt->fetchAll();

$unreadStmt = $db->prepare('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0');
$unreadStmt->execute([$userId]);
$unreadCount = (int)$unreadStmt->fetchColumn();

jsonResponse(true, 'Notifications fetched.', [
    'notifications' => $notifications,
    'unread_count' => $unreadCount
]);

