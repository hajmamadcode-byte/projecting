<?php
require_once __DIR__ . '/includes/header.php';

$serverIp = get_setting('server_ip', '');
$playerCount = trim(get_setting('player_count_value', ''));
$features = [];
$products = [];
try {
    $stmt = void_db()->prepare('SELECT icon, title, body FROM features WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    $stmt->execute();
    $features = $stmt->fetchAll();

    $stmt = void_db()->prepare('SELECT id, title, description, image_url, price_toman, purchase_url FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id DESC LIMIT 3');
    $stmt->execute();
    $products = $stmt->fetchAll();
} catch (Throwable) {
    $features = [];
    $products = [];
}
?>
<section class="hero">
  <span class="badge">سرور ماینکرفت وید استار ام‌سی</span>
  <h1><?= e(get_setting('hero_title', 'وید استار ام‌سی')) ?></h1>
  <p class="hero-subtitle"><?= e(get_setting('hero_subtitle', '')) ?></p>
  <p class="hero-text"><?= e(get_setting('hero_text', '')) ?></p>

  <div class="ip-box">
    <p style="margin-top:0;color:var(--muted)">آی‌پی ورود به سرور</p>
    <?php if ($serverIp !== ''): ?>
      <div class="ip-value" dir="ltr"><?= e($serverIp) ?></div>
      <p><button type="button" class="btn" data-copy-ip="<?= e($serverIp) ?>">⧉ کپی آی‌پی سرور</button></p>
    <?php else: ?>
      <p>آی‌پی سرور به‌زودی توسط مدیریت اعلام می‌شود.</p>
    <?php endif; ?>
    <?php if ($playerCount !== ''): ?>
      <p class="player-count">تعداد بازیکنان آنلاین: <?= e($playerCount) ?></p>
    <?php endif; ?>
    <p class="hint">پس از کپی، ماینکرفت را باز کنید، وارد «چندنفره» شوید و آی‌پی را اضافه کنید.</p>
  </div>

  <p>
    <a class="btn" href="/shop.php">رفتن به فروشگاه</a>
    <a class="btn btn-secondary" href="/panel.php">ورود به پنل کاربری</a>
  </p>
</section>

<section class="section">
  <h2><?= e(get_setting('featured_title', 'بخش‌های منتخب سرور')) ?></h2>
  <p style="text-align:center;color:var(--muted)"><?= e(get_setting('featured_text', '')) ?></p>
  <?php if ($features): ?>
    <div class="grid">
      <?php foreach ($features as $feature): ?>
        <article class="card">
          <div class="feature-icon"><?= e($feature['icon'] !== '' ? $feature['icon'] : '★') ?></div>
          <h3><?= e($feature['title']) ?></h3>
          <p><?= e((string)($feature['body'] ?? '')) ?></p>
        </article>
      <?php endforeach; ?>
    </div>
  <?php else: ?>
    <div class="card empty">هنوز محتوای برجسته‌ای توسط مدیریت ثبت نشده است.</div>
  <?php endif; ?>
</section>

<?php if ($products): ?>
<section class="section">
  <h2>محصولات منتخب فروشگاه</h2>
  <div class="grid">
    <?php foreach ($products as $product): ?>
      <article class="card product-card">
        <?php if (($product['image_url'] ?? '') !== ''): ?><img src="<?= e($product['image_url']) ?>" alt="<?= e($product['title']) ?>" loading="lazy"><?php endif; ?>
        <h3><?= e($product['title']) ?></h3>
        <p><?= e((string)($product['description'] ?? '')) ?></p>
        <p class="price"><?= fa_num((int)$product['price_toman']) ?> تومان</p>
        <?php if (($product['purchase_url'] ?? '') !== ''): ?>
          <a class="btn" href="<?= e($product['purchase_url']) ?>" target="_blank" rel="noopener noreferrer">خرید محصول</a>
        <?php else: ?>
          <span class="btn btn-secondary">لینک خرید به‌زودی</span>
        <?php endif; ?>
      </article>
    <?php endforeach; ?>
  </div>
  <p style="text-align:center"><a class="btn btn-secondary" href="/shop.php">مشاهده همه محصولات</a></p>
</section>
<?php endif; ?>

<section class="section">
  <div class="card" style="text-align:center">
    <h2 style="margin-top:0">پشتیبانی و ارتباط با ما</h2>
    <p>اگر سؤالی دارید یا به کمک نیاز دارید، پس از ورود به حساب کاربری می‌توانید از بخش پنل کاربری تیکت پشتیبانی ثبت کنید.</p>
    <a class="btn" href="<?= $user ? '/panel.php' : '/register.php' ?>"><?= $user ? 'رفتن به پنل کاربری' : 'ساخت حساب کاربری' ?></a>
  </div>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
