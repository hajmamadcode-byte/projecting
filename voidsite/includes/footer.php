<?php
$serverIpFooter = get_setting('server_ip', '');
$footerText = get_setting('footer_text', 'تمامی حقوق این وب‌سایت برای VoidStarMc محفوظ است.');
?>
</main>
<footer class="site-footer">
  <div class="container footer-inner">
    <div>
      <strong>وید استار ام‌سی</strong>
      <p><?= e($footerText) ?></p>
    </div>
    <div>
      <p>آی‌پی سرور</p>
      <?php if ($serverIpFooter !== ''): ?>
        <button type="button" class="ip-chip" data-copy-ip="<?= e($serverIpFooter) ?>" title="کپی آی‌پی"><span dir="ltr"><?= e($serverIpFooter) ?></span> ⧉</button>
      <?php else: ?>
        <span>به‌زودی اعلام می‌شود</span>
      <?php endif; ?>
    </div>
    <nav>
      <a href="/index.php">خانه</a>
      <a href="/shop.php">فروشگاه</a>
      <a href="/panel.php">پنل کاربری</a>
    </nav>
  </div>
</footer>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script src="/assets/js/app.js" defer></script>
</body>
</html>
