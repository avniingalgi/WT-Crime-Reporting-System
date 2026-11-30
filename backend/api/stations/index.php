<?php
/**
 * CrimeGuard API: Get Police Stations List
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../utils/response.php';

$db = Database::getConnection();
$stmt = $db->query('
    SELECT id, station_code, name, address, city, state, jurisdiction_area, contact_phone, contact_email, is_active
    FROM police_stations 
    WHERE is_active = 1 
    ORDER BY id ASC
');
$stations = $stmt->fetchAll();

jsonResponse(true, 'Police stations fetched successfully.', $stations);

