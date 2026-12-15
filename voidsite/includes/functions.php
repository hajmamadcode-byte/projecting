<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function void_is_https(): bool
{
    if (isset($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    $proto = $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '';
    return strtolower((string)$proto) === 'https';
}

function void_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => void_is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}

function void_security_headers(): void
{
    if (headers_sent()) {
        return;
    }
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    header("Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
}

void_start_session();
void_security_headers();

function e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function fa_num(int|float|string $value): string
{
    $formatted = number_format((float)$value, 0, '.', ',');
    return strtr($formatted, ['0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹', ',' => '٬']);
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf_token'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

function verify_csrf(?string $token = null): void
{
    $token = $token ?? (string)($_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''));
    if ($token === '' || !hash_equals(csrf_token(), $token)) {
        http_response_code(419);
        $isApi = str_contains((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json')
            || str_contains((string)($_SERVER['REQUEST_URI'] ?? ''), '/api/');
        if ($isApi) {
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['ok' => false, 'message' => 'نشست منقضی شده است. صفحه را تازه‌سازی کنید.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        set_flash('error', 'نشست منقضی شده است. لطفاً دوباره تلاش کنید.');
        redirect_back();
    }
}

function redirect(string $url): never
{
    header('Location: ' . $url, true, 302);
    exit;
}

function redirect_back(string $fallback = '/'): never
{
    $referer = (string)($_SERVER['HTTP_REFERER'] ?? '');
    $host = (string)($_SERVER['HTTP_HOST'] ?? '');
    if ($referer !== '' && $host !== '' && parse_url($referer, PHP_URL_HOST) === parse_url('http://' . $host, PHP_URL_HOST)) {
        redirect($referer);
    }
    redirect($fallback);
}

function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function get_flash(): ?array
{
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return is_array($flash) ? $flash : null;
}

function current_user(): ?array
{
    $id = $_SESSION['user_id'] ?? null;
    if (!$id) {
        return null;
    }
    static $cache = [];
    $id = (int)$id;
    if (isset($cache[$id])) {
        return $cache[$id];
    }
    $stmt = void_db()->prepare('SELECT id, username, email, role, created_at FROM users WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $user = $stmt->fetch();
    $cache[$id] = $user ?: null;
    if (!$user) {
        unset($_SESSION['user_id']);
    }
    return $cache[$id];
}

function require_login(): array
{
    $user = current_user();
    if (!$user) {
        set_flash('error', 'برای دسترسی به این بخش وارد حساب خود شوید.');
        redirect('/login.php');
    }
    return $user;
}

function require_admin(): array
{
    $user = current_user();
    if (!$user || ($user['role'] ?? '') !== 'admin') {
        if ($user) {
            http_response_code(403);
        }
        set_flash('error', 'دسترسی به پنل مدیریت فقط برای مدیران مجاز است.');
        redirect('/admin/login.php');
    }
    return $user;
}

function is_admin(?array $user = null): bool
{
    $user = $user ?? current_user();
    return (bool)$user && ($user['role'] ?? '') === 'admin';
}

function login_user(array $user): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

function logout_user(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'] ?? '/', $params['domain'] ?? '', (bool)($params['secure'] ?? false), true);
    }
    session_destroy();
}

function get_setting(string $key, string $default = ''): string
{
    static $cache = null;
    if ($cache === null) {
        $cache = [];
        try {
            $rows = void_db()->query('SELECT setting_key, setting_value FROM settings')->fetchAll();
            foreach ($rows as $row) {
                $cache[(string)$row['setting_key']] = (string)($row['setting_value'] ?? '');
            }
        } catch (Throwable) {
            $cache = [];
        }
    }
    return $cache[$key] ?? $default;
}

function set_setting(string $key, string $value): void
{
    $allowed = ['server_ip', 'server_port', 'player_count_value', 'site_title', 'hero_title', 'hero_subtitle', 'hero_text', 'featured_title', 'featured_text', 'shop_note', 'footer_text'];
    if (!in_array($key, $allowed, true)) {
        return;
    }
    $driver = (string)(void_db()->getAttribute(PDO::ATTR_DRIVER_NAME));
    if ($driver === 'sqlite') {
        $sql = 'INSERT INTO settings (setting_key, setting_value) VALUES (:k, :v) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value';
    } else {
        $sql = 'INSERT INTO settings (setting_key, setting_value) VALUES (:k, :v) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)';
    }
    $stmt = void_db()->prepare($sql);
    $stmt->execute([':k' => $key, ':v' => $value]);
}

function valid_minecraft_username(string $username): bool
{
    return (bool)preg_match('/^[A-Za-z0-9_]{3,16}$/', $username);
}

function client_ip(): string
{
    return (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

function rate_limit_exceeded(string $identifier): bool
{
    try {
        $stmt = void_db()->prepare('SELECT COUNT(*) AS c FROM login_attempts WHERE identifier = :id AND created_at >= datetime(\'now\', \'-15 minutes\')');
        $stmt->execute([':id' => $identifier]);
        $count = (int)$stmt->fetch()['c'];
    } catch (Throwable) {
        try {
            $stmt = void_db()->prepare('SELECT COUNT(*) AS c FROM login_attempts WHERE identifier = :id AND created_at >= (NOW() - INTERVAL 15 MINUTE)');
            $stmt->execute([':id' => $identifier]);
            $count = (int)$stmt->fetch()['c'];
        } catch (Throwable) {
            return false;
        }
    }
    return $count >= 10;
}

function record_login_attempt(string $identifier): void
{
    try {
        $stmt = void_db()->prepare('INSERT INTO login_attempts (identifier, ip_address) VALUES (:id, :ip)');
        $stmt->execute([':id' => $identifier, ':ip' => client_ip()]);
    } catch (Throwable) {
    }
}

function clear_login_attempts(string $identifier): void
{
    try {
        $stmt = void_db()->prepare('DELETE FROM login_attempts WHERE identifier = :id');
        $stmt->execute([':id' => $identifier]);
    } catch (Throwable) {
    }
}

function validate_url_field(string $url, bool $allowLocal = true): bool
{
    $url = trim($url);
    if ($url === '') {
        return true;
    }
    if ($allowLocal && str_starts_with($url, '/') && !str_starts_with($url, '//')) {
        return true;
    }
    return filter_var($url, FILTER_VALIDATE_URL) !== false
        && in_array(strtolower((string)(parse_url($url, PHP_URL_SCHEME) ?? '')), ['http', 'https'], true);
}

function handle_ticket_upload(?array $file): ?array
{
    if (!$file || !isset($file['error']) || $file['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ((int)$file['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException('خطا در آپلود فایل رخ داد.');
    }
    $size = (int)($file['size'] ?? 0);
    if ($size <= 0 || $size > 10 * 1024 * 1024) {
        throw new RuntimeException('حجم فایل باید کمتر از ۱۰ مگابایت باشد.');
    }
    $tmp = (string)($file['tmp_name'] ?? '');
    if ($tmp === '' || !is_uploaded_file($tmp)) {
        throw new RuntimeException('فایل آپلودشده معتبر نیست.');
    }
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string)($finfo->file($tmp) ?: '');
    $allowed = [
        'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif',
        'application/pdf' => 'pdf', 'text/plain' => 'txt', 'application/zip' => 'zip',
    ];
    if (!isset($allowed[$mime])) {
        throw new RuntimeException('نوع فایل مجاز نیست. فقط تصویر، PDF، متن یا ZIP کمتر از ۱۰ مگابایت پذیرفته می‌شود.');
    }
    $ext = $allowed[$mime];
    $dir = __DIR__ . '/../uploads/tickets';
    if (!is_dir($dir)) {
        mkdir($dir, 0770, true);
    }
    $name = bin2hex(random_bytes(16)) . '.' . $ext;
    $dest = $dir . '/' . $name;
    if (!move_uploaded_file($tmp, $dest)) {
        throw new RuntimeException('ذخیره فایل انجام نشد.');
    }
    @chmod($dest, 0640);
    $original = basename((string)($file['name'] ?? $name));
    return ['path' => 'uploads/tickets/' . $name, 'name' => mb_substr($original, 0, 190), 'mime' => $mime];
}

function ticket_status_fa(string $status): string
{
    return ['open' => 'باز', 'answered' => 'پاسخ داده شده', 'pending' => 'در انتظار پاسخ', 'closed' => 'بسته'][(string)$status] ?? (string)$status;
}

function json_response(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
