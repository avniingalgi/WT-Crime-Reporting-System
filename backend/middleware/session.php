<?php
/**
 * CrimeGuard — Secure Session Configuration
 */

function startSecureSession() {
    if (session_status() === PHP_SESSION_NONE) {
        $lifetime = 86400; // 24 hours
        
        // Security cookie params
        session_set_cookie_params([
            'lifetime' => $lifetime,
            'path'     => '/',
            'domain'   => '',
            'secure'   => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on',
            'httponly' => true,
            'samesite' => 'Lax'
        ]);

        session_name('CRIMEGUARD_SESSID');
        session_start();
    }
}

