<?php
require_once __DIR__ . '/includes/functions.php';
$user = require_login();
$db = void_db();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string)($_POST['action'] ?? '');

    if ($action === 'create_ticket') {
        $subject = trim((string)($_POST['subject'] ?? ''));
        $body = trim((string)($_POST['body'] ?? ''));
        try {
            if (mb_strlen($subject) < 3 || mb_strlen($subject) > 200) {
                throw new RuntimeException('عنوان تیکت باید بین ۳ تا ۲۰۰ کاراکتر باشد.');
            }
            if ($body === '' && empty($_FILES['attachment']['name'])) {
                throw new RuntimeException('متن پیام یا فایل پیوست را وارد کنید.');
            }
            if (mb_strlen($body) > 2000) {
                throw new RuntimeException('متن پیام حداکثر ۲۰۰۰ کاراکتر است.');
            }
            $stmt = $db->prepare("SELECT COUNT(*) AS c FROM tickets WHERE user_id = :uid AND status != 'closed'");
            $stmt->execute([':uid' => $user['id']]);
            if ((int)$stmt->fetch()['c'] >= 3) {
                throw new RuntimeException('شما حداکثر می‌توانید ۳ تیکت فعال داشته باشید. یکی از تیکت‌های قبلی را ببندید.');
            }
            $attachment = handle_ticket_upload($_FILES['attachment'] ?? null);

            $db->beginTransaction();
            $stmt = $db->prepare('INSERT INTO tickets (user_id, subject, status) VALUES (:uid, :s, \'open\')');
            $stmt->execute([':uid' => $user['id'], ':s' => $subject]);
            $ticketId = (int)$db->lastInsertId();
            $stmt = $db->prepare('INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, body, attachment_path, attachment_name, attachment_mime) VALUES (:tid, :sid, \'user\', :b, :ap, :an, :am)');
            $stmt->execute([
                ':tid' => $ticketId, ':sid' => $user['id'], ':b' => $body !== '' ? $body : null,
                ':ap' => $attachment['path'] ?? null, ':an' => $attachment['name'] ?? null, ':am' => $attachment['mime'] ?? null,
            ]);
            $db->commit();
            set_flash('success', 'تیکت پشتیبانی شما با موفقیت ثبت شد.');
            redirect('/panel.php?ticket_id=' . $ticketId);
        } catch (Throwable $ex) {
            if ($db->inTransaction()) $db->rollBack();
            set_flash('error', $ex->getMessage());
            redirect('/panel.php');
        }
    }

    if ($action === 'close_ticket') {
        $ticketId = (int)($_POST['ticket_id'] ?? 0);
        $stmt = $db->prepare("UPDATE tickets SET status = 'closed', updated_at = CURRENT_TIMESTAMP WHERE id = :id AND user_id = :uid AND status != 'closed'");
        $stmt->execute([':id' => $ticketId, ':uid' => $user['id']]);
        set_flash('success', 'تیکت بسته شد.');
        redirect('/panel.php?ticket_id=' . $ticketId);
    }
}

$ticketId = (int)($_GET['ticket_id'] ?? 0);
$ticket = null;
$messages = [];
if ($ticketId > 0) {
    $stmt = $db->prepare('SELECT * FROM tickets WHERE id = :id AND user_id = :uid LIMIT 1');
    $stmt->execute([':id' => $ticketId, ':uid' => $user['id']]);
    $ticket = $stmt->fetch() ?: null;
    if ($ticket) {
        $stmt = $db->prepare('SELECT m.*, u.username AS sender_username FROM ticket_messages m JOIN users u ON u.id = m.sender_id WHERE m.ticket_id = :tid ORDER BY m.id ASC');
        $stmt->execute([':tid' => $ticketId]);
        $messages = $stmt->fetchAll();
    }
}

$stmt = $db->prepare('SELECT * FROM tickets WHERE user_id = :uid ORDER BY updated_at DESC, id DESC');
$stmt->execute([':uid' => $user['id']]);
$myTickets = $stmt->fetchAll();
$activeCount = 0;
foreach ($myTickets as $t) { if (($t['status'] ?? '') !== 'closed') $activeCount++; }

require_once __DIR__ . '/includes/header.php';
?>
<section class="section">
  <h2 style="text-align:right">پنل کاربری <?= e($user['username']) ?></h2>
  <p style="color:var(--muted)">مدیریت حساب، تیکت‌های پشتیبانی و دسترسی سریع به فروشگاه</p>

  <div class="stats">
    <div class="card"><div class="stat-num"><?= fa_num(count($myTickets)) ?></div><p>کل تیکت‌های من</p></div>
    <div class="card"><div class="stat-num"><?= fa_num($activeCount) ?> / <?= fa_num(3) ?></div><p>تیکت فعال (حداکثر ۳)</p></div>
    <div class="card"><p style="margin-top:0">ورود سریع به فروشگاه</p><a class="btn" href="/shop.php">رفتن به فروشگاه</a></div>
    <div class="card"><p style="margin-top:0">آی‌پی سرور</p>
      <?php if (get_setting('server_ip', '') !== ''): ?>
        <button type="button" class="ip-chip" data-copy-ip="<?= e(get_setting('server_ip', '')) ?>"><span dir="ltr"><?= e(get_setting('server_ip', '')) ?></span> ⧉ کپی</button>
      <?php else: ?><span>به‌زودی اعلام می‌شود</span><?php endif; ?>
    </div>
  </div>

  <?php if ($ticket): ?>
    <div class="chat">
      <div class="toolbar" style="justify-content:space-between">
        <h3 style="margin:0">تیکت: <?= e($ticket['subject']) ?> <span class="status status-<?= e($ticket['status']) ?>"><?= e(ticket_status_fa($ticket['status'])) ?></span></h3>
        <a class="btn btn-secondary btn-small" href="/panel.php">بازگشت به فهرست تیکت‌ها</a>
      </div>

      <div id="chat-box" class="chat-box" data-ticket-id="<?= (int)$ticket['id'] ?>" data-my-id="<?= (int)$user['id'] ?>">
        <?php foreach ($messages as $m): ?>
          <div class="msg <?= (int)$m['sender_id'] === (int)$user['id'] ? 'mine' : 'other' ?>" id="msg-<?= (int)$m['id'] ?>">
            <div class="meta"><?= e($m['sender_username']) ?> • <?= e($m['created_at']) ?> <?php if (($m['sender_role'] ?? '') === 'admin'): ?>• پشتیبانی<?php endif; ?></div>
            <?php if (($m['body'] ?? '') !== ''): ?><p><?= e((string)$m['body']) ?></p><?php endif; ?>
            <?php if (!empty($m['attachment_path'])): ?>
              <div>
                <?php if (str_starts_with((string)($m['attachment_mime'] ?? ''), 'image/')): ?>
                  <img class="att" src="/<?= e($m['attachment_path']) ?>" alt="پیوست تیکت">
                <?php else: ?>
                  📎 <a href="/<?= e($m['attachment_path']) ?>" target="_blank" rel="noopener"><?= e((string)($m['attachment_name'] ?? 'مشاهده پیوست')) ?></a>
                <?php endif; ?>
              </div>
            <?php endif; ?>
          </div>
        <?php endforeach; ?>
      </div>

      <?php if ($ticket['status'] !== 'closed'): ?>
        <form id="chat-form" class="chat-form" method="post" action="/api/ticket_send.php" enctype="multipart/form-data">
          <?= csrf_field() ?>
          <input type="hidden" name="ticket_id" value="<?= (int)$ticket['id'] ?>">
          <textarea name="body" maxlength="2000" placeholder="پیام خود را بنویسید..."></textarea>
          <input type="file" name="attachment" accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.zip">
          <button class="btn" type="submit">ارسال</button>
        </form>
        <p class="hint">حداکثر حجم فایل پیوست: ۱۰ مگابایت (تصویر، PDF، TXT یا ZIP)</p>
        <form method="post" action="/panel.php" onsubmit="return confirm('این تیکت بسته شود؟');">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="close_ticket">
          <input type="hidden" name="ticket_id" value="<?= (int)$ticket['id'] ?>">
          <button class="btn btn-danger" type="submit">بستن تیکت</button>
        </form>
      <?php else: ?>
        <div class="alert alert-success">این تیکت بسته شده است. برای موضوع جدید تیکت تازه ثبت کنید.</div>
      <?php endif; ?>
    </div>
  <?php else: ?>
    <div class="grid" style="grid-template-columns:1fr 1fr;align-items:start">
      <div class="card">
        <h3>ثبت تیکت پشتیبانی جدید</h3>
        <?php if ($activeCount >= 3): ?>
          <div class="alert alert-error">شما ۳ تیکت فعال دارید و امکان ثبت تیکت جدید وجود ندارد. یکی از تیکت‌های فعال را ببندید.</div>
        <?php else: ?>
        <form method="post" action="/panel.php" enctype="multipart/form-data">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="create_ticket">
          <label for="subject">عنوان تیکت *</label>
          <input id="subject" name="subject" type="text" required maxlength="200">
          <label for="body">متن پیام *</label>
          <textarea id="body" name="body" maxlength="2000" required placeholder="مشکل یا سؤال خود را بنویسید..."></textarea>
          <label for="attachment">پیوست (اختیاری، حداکثر ۱۰ مگابایت)</label>
          <input id="attachment" type="file" name="attachment" accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.zip">
          <p><button class="btn" type="submit">ثبت تیکت</button></p>
        </form>
        <?php endif; ?>
      </div>

      <div class="card">
        <h3>تیکت‌های من</h3>
        <?php if ($myTickets): ?>
          <table>
            <thead><tr><th>عنوان</th><th>وضعیت</th><th></th></tr></thead>
            <tbody>
            <?php foreach ($myTickets as $t): ?>
              <tr>
                <td><?= e($t['subject']) ?><br><small style="color:var(--muted)"><?= e($t['updated_at']) ?></small></td>
                <td><span class="status status-<?= e($t['status']) ?>"><?= e(ticket_status_fa($t['status'])) ?></span></td>
                <td><a class="btn btn-small" href="/panel.php?ticket_id=<?= (int)$t['id'] ?>">مشاهده و گفت‌وگو</a></td>
              </tr>
            <?php endforeach; ?>
            </tbody>
          </table>
        <?php else: ?>
          <p class="empty">هنوز تیکتی ثبت نکرده‌اید.</p>
        <?php endif; ?>
      </div>
    </div>
  <?php endif; ?>
</section>
<?php require_once __DIR__ . '/includes/footer.php'; ?>
