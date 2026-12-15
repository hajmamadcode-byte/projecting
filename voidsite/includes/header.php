<?php
require_once __DIR__ . '/functions.php';
$user = current_user();
$flash = get_flash();
$siteTitle = get_setting('site_title', 'VoidStarMc | وید استار ام‌سی');
$serverIp = get_setting('server_ip', '');
?><!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= e($siteTitle) ?></title>
<meta name="description" content="<?= e(get_setting('hero_subtitle', 'سرور ماینکرفت وید استار ام‌سی')) ?>">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>★</text></svg>">
<link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/index.php"><span class="brand-star">★</span><span>وید استار <bdi>VoidStarMc</bdi></span></a>
    <nav class="main-nav" aria-label="ناوبری اصلی">
      <a href="/index.php">خانه</a>
      <a href="/shop.php">فروشگاه</a>
      <?php if ($user): ?>
        <a href="/panel.php">پنل کاربری</a>
        <?php if (is_admin($user)): ?><a href="/admin/">پنل مدیریت</a><?php endif; ?>
        <span class="nav-user">سلام، <?= e($user['username']) ?></span>
        <a href="/logout.php">خروج</a>
      <?php else: ?>
        <a href="/login.php">ورود</a>
        <a class="btn btn-small" href="/register.php">ثبت‌نام</a>
      <?php endif; ?>
    </nav>
  </div>
</header>
<main class="container">
<?php if ($flash): ?>
  <div class="alert alert-<?= in_array($flash['type'], ['success', 'error'], true) ? e($flash['type']) : 'success' ?>" role="alert"><?= e($flash['message']) ?></div>
<?php endif; ?>
