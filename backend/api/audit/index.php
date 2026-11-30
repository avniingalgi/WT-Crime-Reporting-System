<?php
/**
 * CrimeGuard API: System Audit Logs (Admin Only)
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/permissions.php';
require_once __DIR__ . '/../../utils/response.php';

$currentUser = requireAuth();
requireRole($currentUser, ['admin']);

$search = trim($_GET['search'] ?? '');
$action = trim($_GET['action'] ?? '');
$page = max(1, (int)($_GET['page'] ?? 1));
$limit = min(100, max(10, (int)($_GET['limit'] ?? 20)));
$offset = ($page - 1) * $limit;

$db = Database::getConnection();

$where = ['1=1'];
$params = [];

if (!empty($action) && $action !== 'all') {
    $where[] = 'a.action = ?';
    $params[] = $action;
}

if (!empty($search)) {
    $where[] = '(a.details LIKE ? OR u.full_name LIKE ? OR a.entity_id LIKE ?)';
    $s = "%{$search}%";
    $params[] = $s;
    $params[] = $s;
    $params[] = $s;
}

$whereSql = implode(' AND ', $where);

// Count total
$countStmt = $db->prepare("SELECT COUNT(*) FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id WHERE {$whereSql}");
$countStmt->execute($params);
$total = (int)$countStmt->fetchColumn();

$sql = "
    SELECT a.id, a.user_id, a.action, a.entity_type, a.entity_id, a.details, a.ip_address, a.created_at,
           u.full_name AS user_name, u.role AS user_role
    FROM audit_logs a
    LEFT JOIN users u ON u.id = a.user_id
    WHERE {$whereSql}
    ORDER BY a.created_at DESC
    LIMIT {$limit} OFFSET {$offset}
";

$stmt = $db->prepare($sql);
$stmt->execute($params);
$logs = $stmt->fetchAll();

jsonResponse(true, 'Audit logs retrieved.', [
    'logs' => $logs,
    'pagination' => [
        'current_page' => $page,
        'limit' => $limit,
        'total_records' => $total,
        'total_pages' => ceil($total / $limit)
    ]
]);

