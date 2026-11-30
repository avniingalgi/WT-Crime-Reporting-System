<?php
/**
 * CrimeGuard API: Submit Crime Report
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/csrf.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

// Only authenticated citizens are allowed to submit reports
$currentUser = requireAuth(['citizen']);

// Validate CSRF if session is active
validateCsrfToken();

$input = getJsonInput();

// Handle both JSON payload or multipart form data
$categoryId = (int)($input['category_id'] ?? 0);
$stationId = !empty($input['station_id']) ? (int)$input['station_id'] : 1; // Default to Central
$incidentDate = trim($input['incident_date'] ?? '');
$incidentTime = !empty($input['incident_time']) ? trim($input['incident_time']) : null;
$incidentLocation = trim($input['incident_location'] ?? '');
$landmark = trim($input['landmark'] ?? '');
$description = trim($input['description'] ?? '');
$witnessDetails = trim($input['witness_details'] ?? '');
$isAnonymous = !empty($input['is_anonymous']) ? 1 : 0;
$contactEmail = trim($input['contact_email'] ?? '');
$contactPhone = trim($input['contact_phone'] ?? '');
$priority = in_array($input['priority'] ?? '', ['low', 'medium', 'high', 'urgent']) ? $input['priority'] : 'medium';

$errors = [];
if ($categoryId <= 0) {
    $errors['category_id'] = 'Please select a valid crime category.';
}
if (empty($incidentDate)) {
    $errors['incident_date'] = 'Incident date is required.';
}
if (empty($incidentLocation) || strlen($incidentLocation) < 5) {
    $errors['incident_location'] = 'Please provide a specific incident location (at least 5 characters).';
}
if (empty($description) || strlen($description) < 20) {
    $errors['description'] = 'Please provide a detailed incident narrative (minimum 20 characters).';
}

if (!empty($errors)) {
    jsonResponse(false, 'Validation failed. Please complete all required fields.', null, 422, $errors);
}

$db = Database::getConnection();

// Generate unique, unpredictable reference number: CR-2026-XXXXX
do {
    $randomPart = strtoupper(substr(bin2hex(random_bytes(4)), 0, 5));
    $referenceNumber = 'CR-' . date('Y') . '-' . $randomPart;
    $chk = $db->prepare('SELECT id FROM crime_reports WHERE reference_number = ? LIMIT 1');
    $chk->execute([$referenceNumber]);
} while ($chk->fetch());

$citizenId = null;
if (!$isAnonymous && $currentUser) {
    $citizenId = $currentUser['id'];
    if (empty($contactEmail)) $contactEmail = $currentUser['email'];
    if (empty($contactPhone)) $contactPhone = $currentUser['phone'];
}

$stmt = $db->prepare('
    INSERT INTO crime_reports (
        reference_number, citizen_id, category_id, station_id,
        incident_date, incident_time, incident_location, landmark,
        description, witness_details, is_anonymous,
        contact_email, contact_phone, status, priority, created_at
    ) VALUES (
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, "submitted", ?, NOW()
    )
');

$stmt->execute([
    $referenceNumber,
    $citizenId,
    $categoryId,
    $stationId,
    $incidentDate,
    $incidentTime,
    $incidentLocation,
    $landmark ?: null,
    $description,
    $witnessDetails ?: null,
    $isAnonymous,
    $contactEmail ?: null,
    $contactPhone ?: null,
    $priority
]);

$reportId = (int)$db->lastInsertId();

// Create initial status history entry
$historyStmt = $db->prepare('
    INSERT INTO case_status_history (report_id, old_status, new_status, changed_by_user_id, public_comment, created_at)
    VALUES (?, NULL, "submitted", ?, "Report successfully lodged and verified. Awaiting supervisor review.", NOW())
');
$actorId = $currentUser ? $currentUser['id'] : 1; // Fallback to system admin if anonymous
$historyStmt->execute([$reportId, $actorId]);

// Dispatch notifications
if ($citizenId) {
    createNotification(
        $citizenId,
        'Report Registered: ' . $referenceNumber,
        "Your report has been successfully recorded. You can track progress transparently using reference number {$referenceNumber}.",
        'info',
        $referenceNumber
    );
}

// Log audit
logAudit($currentUser ? $currentUser['id'] : null, 'REPORT_CREATED', 'crime_reports', (string)$reportId, "Crime report {$referenceNumber} submitted.");

jsonResponse(true, 'Report submitted successfully.', [
    'id' => $reportId,
    'reference_number' => $referenceNumber,
    'status' => 'submitted',
    'created_at' => date('Y-m-d H:i:s')
], 201);

