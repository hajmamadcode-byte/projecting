<?php
declare(strict_types=1);

$uri = urldecode((string)(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/'));

$map = [
    '/panel' => '/panel.php',
    '/shop' => '/shop.php',
    '/login' => '/login.php',
    '/register' => '/register.php',
    '/admin' => '/admin/index.php',
    '/admin/' => '/admin/index.php',
    '/admin/tickets' => '/admin/tickets.php',
    '/admin/products' => '/admin/products.php',
    '/admin/settings' => '/admin/settings.php',
    '/admin/login' => '/admin/login.php',
];

if (isset($map[$uri])) {
    require __DIR__ . $map[$uri];
    return true;
}

if ($uri !== '/' && is_file(__DIR__ . $uri)) {
    return false;
}

if ($uri === '/') {
    require __DIR__ . '/index.php';
    return true;
}

http_response_code(404);
require __DIR__ . '/includes/header.php';
echo '<div class="card empty" style="margin-top:2rem"><h2>صفحه یافت نشد</h2><p>نشانی درخواستی در سایت وید استار ام‌سی وجود ندارد.</p><a class="btn" href="/index.php">بازگشت به خانه</a></div>';
require __DIR__ . '/includes/footer.php';
return true;
