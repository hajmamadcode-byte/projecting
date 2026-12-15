<?php
require_once __DIR__ . '/includes/header.php';

$q = trim((string)($_GET['q'] ?? ''));
$products = [];
try {
    if ($q !== '') {
        $stmt = void_db()->prepare('SELECT id, title, description, image_url, price_toman, purchase_url FROM products WHERE is_active = 1 AND (title LIKE :q OR description LIKE :q) ORDER BY sort_order ASC, id DESC');
        $like = '%' . $q . '%';
        $stmt->execute([':q' => $like]);
    } else {
        $stmt = void_db()->prepare('SELECT id, title, description, image_url, price_toman, purchase_url FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id DESC');
        $stmt->execute();
    }
    $products = $stmt->fetchAll();
} catch (Throwable) {
    $products = [];
}
?>
<section class="section">
  <h2>فروشگاه وید استار ام‌سی</h2>
  <p style="text-align:center;color:var(--muted)"><?= e(get_setting('shop_note', '')) ?></p>
  <div class="toolbar" style="justify-content:center">
    <form method="get" action="/shop.php">
      <input type="search" name="q" value="<?= e($q) ?>" placeholder="جست‌وجوی محصول...">
      <button class="btn" type="submit">جست‌وجو</button>
      <?php if ($q !== ''): ?><a class="btn btn-secondary" href="/shop.php">حذف فیلتر</a><?php endif; ?>
    </form>
  </div>
  <?php if ($products): ?>
    <div class="grid">
      <?php foreach ($products as $product): ?>
        <article class="card product-card">
          <?php if (($product['image_url'] ?? '') !== ''): ?>
            <img src="<?= e($product['image_url']) ?>" alt="<?= e($product['title']) ?>" loading="lazy" onerror="this.style.display='none'">
          <?php endif; ?>
          <h3><?= e($product['title']) ?></h3>
          <p><?= e((string)($product['description'] ?? '')) ?></p>
          <p class="price"><?= fa_num((int)$product['price_toman']) ?> تومان</p>
          <?php if (($product['purchase_url'] ?? '') !== ''): ?>
            <a class="btn" href="<?= e($product['purchase_url']) ?>" target="_blank" rel="noopener noreferrer">خرید و پرداخت</a>
          <?php else: ?>
            <span class="btn btn-secondary">لینک خرید ثبت نشده است</span>
          <?php endif; ?>
        </article>
      <?php endforeach; ?>
    </div>
  <?php else: ?>
    <div class="card empty">در حال حاضر محصولی در فروشگاه ثبت نشده است.</div>
  <?php endif; ?>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
