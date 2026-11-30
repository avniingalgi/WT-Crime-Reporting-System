<?php
/**
 * CrimeGuard — PHP Built-in Server Router
 * Usage: php -S localhost:8000 backend/router.php
 */

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Serve static evidence uploads safely
if (preg_match('#^/uploads/(.+)#', $uri, $matches)) {
    $filePath = __DIR__ . '/uploads/' . $matches[1];
    if (file_exists($filePath) && is_file($filePath)) {
        $mime = mime_content_type($filePath);
        header("Content-Type: {$mime}");
        readfile($filePath);
        exit;
    }
    http_response_code(404);
    echo "File not found.";
    exit;
}

// Serve setup wizard
if ($uri === '/setup.php' || $uri === '/setup') {
    require __DIR__ . '/setup.php';
    exit;
}

// Route API endpoints
if (preg_match('#^/api/(.+)#', $uri, $matches)) {
    $path = $matches[1];
    
    // Direct php file lookup
    $candidate = __DIR__ . '/api/' . $path;
    if (is_file($candidate . '.php')) {
        require $candidate . '.php';
        exit;
    }
    if (is_file($candidate . '/index.php')) {
        require $candidate . '/index.php';
        exit;
    }
    if (is_file($candidate)) {
        require $candidate;
        exit;
    }

    // Default API 404
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'API endpoint not found: ' . htmlspecialchars($uri),
        'endpoint' => $uri
    ]);
    exit;
}

// Default root index check
if ($uri === '/' || $uri === '/index.php') {
    header('Content-Type: application/json');
    echo json_encode([
        'service' => 'CrimeGuard PHP REST API',
        'status' => 'online',
        'version' => '1.0.0',
        'health' => 'ok',
        'endpoints' => [
            'auth' => '/api/auth/login, /api/auth/register, /api/auth/me',
            'reports' => '/api/reports, /api/reports/detail, /api/reports/track',
            'setup' => '/setup.php'
        ]
    ]);
    exit;
}

return false;

