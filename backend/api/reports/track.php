<?php
/**
 * CrimeGuard API: Public Case Tracking
 * Safe, sanitized tracking endpoint by reference number without exposing sensitive investigation records
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';

$ref = strtoupper(trim($_GET['ref'] ?? ''));

if (empty($ref)) {
    jsonResponse(false, 'Please provide a valid case reference number (e.g., CR-2026-08192).', null, 400);
}

$db = Database::getConnection();

$stmt = $db->prepare('
    SELECT r.id, r.reference_number, r.incident_date, r.incident_location,
           r.status, r.priority, r.created_at, r.updated_at,
           c.name AS category_name, c.code AS category_code, c.icon AS category_icon,
           ps.name AS station_name, ps.contact_phone AS station_phone
    FROM crime_reports r
    JOIN crime_categories c ON c.id = r.category_id
    LEFT JOIN police_stations ps ON ps.id = r.station_id
    WHERE r.reference_number = ?
    LIMIT 1
');
$stmt->execute([$ref]);
$report = $stmt->fetch();

if (!$report) {
    jsonResponse(false, 'No crime report found matching reference number "' . htmlspecialchars($ref) . '". Please verify your case ID.', null, 404);
}

// Fetch public-only status history
$historyStmt = $db->prepare('
    SELECT new_status, public_comment, created_at
    FROM case_status_history
    WHERE report_id = ?
    ORDER BY created_at ASC
');
$historyStmt->execute([(int)$report['id']]);
$timeline = $historyStmt->fetchAll();

jsonResponse(true, 'Case status retrieved successfully.', [
    'reference_number' => $report['reference_number'],
    'category' => $report['category_name'],
    'category_code' => $report['category_code'],
    'category_icon' => $report['category_icon'],
    'incident_date' => $report['incident_date'],
    'station_name' => $report['station_name'] ?: 'Central Jurisdictional Division',
    'station_phone' => $report['station_phone'] ?: '+1 (555) 019-4001',
    'current_status' => $report['status'],
    'priority' => $report['priority'],
    'created_at' => $report['created_at'],
    'updated_at' => $report['updated_at'],
    'timeline' => $timeline
]);

