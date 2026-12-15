<?php
declare(strict_types=1);

function void_setting_defaults(): array
{
    return [
        'site_title' => 'VoidStarMc | وید استار ام‌سی',
        'server_ip' => '',
        'server_port' => '',
        'player_count_value' => '',
        'hero_title' => 'وید استار ام‌سی',
        'hero_subtitle' => 'سرور ماینکرفت VoidStarMc — دنیایی برای بازی، ساخت‌وساز و ماجراجویی',
        'hero_text' => 'به سرور وید استار ام‌سی خوش آمدید. برای ورود کافی است آی‌پی سرور را کپی کنید و در بخش چندنفره ماینکرفت وارد کنید.',
        'featured_title' => 'بخش‌های منتخب سرور',
        'featured_text' => 'این بخش از پنل مدیریت و به‌صورت زنده از دیتابیس به‌روزرسانی می‌شود.',
        'shop_note' => 'پرداخت و تحویل از طریق لینک خرید ثبت‌شده برای هر محصول انجام می‌شود.',
        'footer_text' => 'تمامی حقوق این وب‌سایت برای VoidStarMc محفوظ است.',
    ];
}

function void_schema_statements(string $driver): array
{
    if ($driver === 'sqlite') {
        return [
            "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username VARCHAR(16) NOT NULL UNIQUE, email VARCHAR(255) NULL UNIQUE, password_hash VARCHAR(255) NOT NULL, role VARCHAR(20) NOT NULL DEFAULT 'user', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS settings (setting_key VARCHAR(100) PRIMARY KEY, setting_value TEXT NULL, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS features (id INTEGER PRIMARY KEY AUTOINCREMENT, icon VARCHAR(20) NOT NULL DEFAULT '★', title VARCHAR(150) NOT NULL, body TEXT NULL, sort_order INTEGER NOT NULL DEFAULT 0, is_active INTEGER NOT NULL DEFAULT 1, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, title VARCHAR(200) NOT NULL, description TEXT NULL, image_url VARCHAR(2048) NOT NULL DEFAULT '', price_toman INTEGER NOT NULL DEFAULT 0, purchase_url VARCHAR(2048) NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, is_active INTEGER NOT NULL DEFAULT 1, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject VARCHAR(200) NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'open', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS ticket_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE, sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, sender_role VARCHAR(20) NOT NULL DEFAULT 'user', body TEXT NULL, attachment_path VARCHAR(500) NULL, attachment_name VARCHAR(255) NULL, attachment_mime VARCHAR(100) NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, identifier VARCHAR(255) NOT NULL, ip_address VARCHAR(64) NOT NULL DEFAULT '', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE INDEX IF NOT EXISTS idx_tickets_user_status ON tickets(user_id, status)",
            "CREATE INDEX IF NOT EXISTS idx_tickets_status_updated ON tickets(status, updated_at)",
            "CREATE INDEX IF NOT EXISTS idx_messages_ticket_created ON ticket_messages(ticket_id, created_at)",
            "CREATE INDEX IF NOT EXISTS idx_login_attempts_identifier_time ON login_attempts(identifier, created_at)",
            "CREATE INDEX IF NOT EXISTS idx_features_active_sort ON features(is_active, sort_order)",
            "CREATE INDEX IF NOT EXISTS idx_products_active_sort ON products(is_active, sort_order)",
        ];
    }

    $file = __DIR__ . '/../config/schema.sql';
    $sql = is_file($file) ? (string)file_get_contents($file) : '';
    $statements = [];
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
        if (stripos($statement, 'CREATE DATABASE') === 0 || stripos($statement, 'USE ') === 0) {
            continue;
        }
        $statements[] = $statement;
    }
    return $statements;
}

function void_table_exists(PDO $pdo, string $table): bool
{
    $driver = (string)$pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'sqlite') {
        $stmt = $pdo->prepare("SELECT COUNT(*) AS c FROM sqlite_master WHERE type = 'table' AND name = :t");
        $stmt->execute([':t' => $table]);
        return (int)$stmt->fetch()['c'] > 0;
    }
    $stmt = $pdo->prepare('SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = :t');
    $stmt->execute([':t' => $table]);
    return (int)$stmt->fetch()['c'] > 0;
}

function void_ensure_schema(PDO $pdo): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $done = true;

    try {
        if (void_table_exists($pdo, 'users') && void_table_exists($pdo, 'settings')) {
            return;
        }

        $driver = (string)$pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
        foreach (void_schema_statements($driver) as $statement) {
            $pdo->exec($statement);
        }

        $insertSetting = $driver === 'sqlite'
            ? $pdo->prepare('INSERT OR IGNORE INTO settings (setting_key, setting_value) VALUES (:k, :v)')
            : $pdo->prepare('INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (:k, :v)');
        foreach (void_setting_defaults() as $key => $value) {
            $insertSetting->execute([':k' => $key, ':v' => $value]);
        }

        $adminPassword = (string)(getenv('ADMIN_PASSWORD') ?: '');
        if ($adminPassword !== '') {
            $adminUsername = (string)(getenv('ADMIN_USERNAME') ?: 'voidadmin');
            if (preg_match('/^[A-Za-z0-9_]{3,16}$/', $adminUsername)) {
                $check = $pdo->prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'");
                $check->execute();
                if ((int)$check->fetch()['c'] === 0) {
                    $stmt = $pdo->prepare("INSERT INTO users (username, email, password_hash, role) VALUES (:u, NULL, :h, 'admin')");
                    $stmt->execute([':u' => $adminUsername, ':h' => password_hash($adminPassword, PASSWORD_DEFAULT)]);
                }
            }
        }
    } catch (Throwable) {
    }
}
