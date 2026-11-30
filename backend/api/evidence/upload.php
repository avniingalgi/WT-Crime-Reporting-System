<?php
/**
 * CrimeGuard API: Secure Evidence Upload
 */

require_once __DIR__ . '/../../config/cors.php';
handleCorsAndHeaders();

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../middleware/csrf.php';
require_once __DIR__ . '/../../utils/response.php';
require_once __DIR__ . '/../../utils/logger.php';

$currentUser = getOptionalAuth();

if (!isset($_FILES['file'])) {
    jsonResponse(false, 'No file uploaded.', null, 400);
}

$reportId = (int)($_POST['report_id'] ?? 0);
$description = trim($_POST['description'] ?? '');
$isSensitive = !empty($_POST['is_sensitive']) ? 1 : 0;

if ($reportId <= 0) {
    jsonResponse(false, 'Valid report ID is required for evidence attachment.', null, 422);
}

$file = $_FILES['file'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(false, 'File upload error code: ' . $file['error'], null, 400);
}

// 20MB Max size
$maxBytes = 20 * 1024 * 1024;
if ($file['size'] > $maxBytes) {
    jsonResponse(false, 'File size exceeds maximum permitted limit of 20MB.', null, 413);
}

// Extension and MIME verification
$allowedTypes = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'application/pdf' => 'pdf',
    'video/mp4'  => 'mp4',
    'application/msword' => 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
    'application/zip' => 'zip'
];

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file['tmp_name']);

if (!array_key_exists($mimeType, $allowedTypes)) {
    jsonResponse(false, 'Unsupported file format. Permitted types: PDF, JPG, PNG, WEBP, MP4, DOCX, ZIP.', null, 415);
}

$extension = $allowedTypes[$mimeType];
$safeFileName = 'ev_' . date('Ymd_His') . '_' . bin2hex(random_bytes(6)) . '.' . $extension;

$uploadDir = __DIR__ . '/../../uploads/evidence/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
    // Prevent script execution inside upload folder
    file_put_contents($uploadDir . '.htaccess', "Options -Indexes\n<FilesMatch \"\\.(php|phtml|php3|php4|php5|phps)\">\nDeny from all\n</FilesMatch>");
}

$targetPath = $uploadDir . $safeFileName;
if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    jsonResponse(false, 'Failed to save evidence file to secure storage.', null, 500);
}

$fileCategory = 'document';
if (str_starts_with($mimeType, 'image/')) $fileCategory = 'image';
elseif (str_starts_with($mimeType, 'video/')) $fileCategory = 'video';
elseif (str_starts_with($mimeType, 'audio/')) $fileCategory = 'audio';

$db = Database::getConnection();
$stmt = $db->prepare('
    INSERT INTO evidence_files (
        report_id, uploaded_by_user_id, original_file_name, stored_file_name, 
        file_path, file_size_bytes, mime_type, file_type, description, is_sensitive, created_at
    ) VALUES (
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, NOW()
    )
');

$relativePath = 'uploads/evidence/' . $safeFileName;
$stmt->execute([
    $reportId,
    $currentUser ? $currentUser['id'] : null,
    basename($file['name']),
    $safeFileName,
    $relativePath,
    $file['size'],
    $mimeType,
    $fileCategory,
    $description ?: null,
    $isSensitive
]);

$evidenceId = (int)$db->lastInsertId();

logAudit(
    $currentUser ? $currentUser['id'] : null,
    'EVIDENCE_UPLOADED',
    'evidence_files',
    (string)$evidenceId,
    "Uploaded {$fileCategory} evidence ({$file['name']}) for report ID {$reportId}."
);

jsonResponse(true, 'Evidence file uploaded securely.', [
    'id' => $evidenceId,
    'original_file_name' => basename($file['name']),
    'file_type' => $fileCategory,
    'file_size_bytes' => $file['size'],
    'file_path' => $relativePath,
    'created_at' => date('Y-m-d H:i:s')
], 201);

