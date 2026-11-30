<?php
/**
 * CrimeGuard API: Get Crime Categories
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';

$db = Database::getConnection();
$stmt = $db->query('
    SELECT id, name, code, description, severity_level, icon, is_active 
    FROM crime_categories 
    WHERE is_active = 1 
    ORDER BY id ASC
');
$categories = $stmt->fetchAll();

jsonResponse(true, 'Categories fetched successfully.', $categories);

