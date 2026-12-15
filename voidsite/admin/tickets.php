<?php
require_once __DIR__ . '/../includes/functions.php';
$user = require_admin();
$db = void_db();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string)($_POST['action'] ?? '');
    $ticketId = (int)($_POST['ticket_id'] ?? 0);

    try {
        if ($action === 'set_status' && $ticketId > 0) {
            $status = (string)($_POST['status'] ?? '');
            if (!in_array($status, ['open', 'answered', 'pending', 'closed'], true)) {
                throw new RuntimeException('وضعیت انتخاب‌شده معتبر نیست.');
            }
            $stmt = $db->prepare('UPDATE tickets SET status = :s, updated_at = CURRENT_TIMESTAMP WHERE id = :id');
            $stmt->execute([':s' => $status, ':id' => $ticketId]);
            set_flash('success', 'وضعیت تیکت به‌روز شد: ' . ticket_status_fa($status));
        } elseif ($action === 'reply') {
            $body = trim((string)($_POST['body'] ?? ''));
            if ($body === '' && empty($_FILES['attachment']['name'])) {
                throw new RuntimeException('متن پاسخ یا پیوست را وارد کنید.');
            }
            if (mb_strlen($body) > 2000) {
                throw new RuntimeException('متن پاسخ حداکثر ۲۰۰۰ کاراکتر است.');
            }
            $stmt = $db->prepare("SELECT id, status FROM tickets WHERE id = :id LIMIT 1");
            $stmt->execute([':id' => $ticketId]);
            $ticket = $stmt->fetch();
            if (!$ticket) {
                throw new RuntimeException('تیکت یافت نشد.');
            }
            if (($ticket['status'] ?? '') === 'closed') {
                throw new RuntimeException('این تیکت بسته است. ابتدا آن را باز کنید.');
            }
            $attachment = handle_ticket_upload($_FILES['attachment'] ?? null);
            $stmt = $db->prepare('INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, body, attachment_path, attachment_name, attachment_mime) VALUES (:tid, :sid, \'admin\', :b, :ap, :an, :am)');
            $stmt->execute([
                ':tid' => $ticketId, ':sid' => $user['id'], ':b' => $body !== '' ? $body : null,
                ':ap' => $attachment['path'] ?? null, ':an' => $attachment['name'] ?? null, ':am' => $attachment['mime'] ?? null,
            ]);
            $stmt = $db->prepare("UPDATE tickets SET status = 'answered', updated_at = CURRENT_TIMESTAMP WHERE id = :id");
            $stmt->execute([':id' => $ticketId]);
            set_flash('success', 'پاسخ پشتیبانی ارسال شد.');
        }
    } catch (Throwable $ex) {
        set_flash('error', $ex->getMessage());
    }
    redirect('/admin/tickets.php?ticket_id=' . $ticketId);
}

$statusFilter = (string)($_GET['status'] ?? '');
$q = trim((string)($_GET['q'] ?? ''));
$ticketId = (int)($_GET['ticket_id'] ?? 0);
$ticket = null;
$messages = [];

if ($ticketId > 0) {
    $stmt = $db->prepare('SELECT t.*, u.username FROM tickets t JOIN users u ON u.id = t.user_id WHERE t.id = :id LIMIT 1');
    $stmt->execute([':id' => $ticketId]);
    $ticket = $stmt->fetch() ?: null;
    if ($ticket) {
        $stmt = $db->prepare('SELECT m.*, u.username AS sender_username FROM ticket_messages m JOIN users u ON u.id = m.sender_id WHERE m.ticket_id = :tid ORDER BY m.id ASC');
        $stmt->execute([':tid' => $ticketId]);
        $messages = $stmt->fetchAll();
    }
}

$where = [];
$params = [];
if (in_array($statusFilter, ['open', 'answered', 'pending', 'closed'], true)) {
    $where[] = 't.status = :status';
    $params[':status'] = $statusFilter;
}
if ($q !== '') {
    $where[] = '(t.subject LIKE :q OR u.username LIKE :q)';
    $params[':q'] = '%' . $q . '%';
}
$sql = 'SELECT t.*, u.username FROM tickets t JOIN users u ON u.id = t.user_id';
if ($where) {
    $sql .= ' WHERE ' . implode(' AND ', $where);
}
$sql .= ' ORDER BY t.updated_at DESC, t.id DESC LIMIT 100';
$stmt = $db->prepare($sql);
$stmt->execute($params);
$tickets = $stmt->fetchAll();

require_once __DIR__ . '/../includes/header.php';
?>
<section class="admin-layout">
  <?php require __DIR__ . '/../includes/admin_nav.php'; ?>
  <div>
    <h2 style="margin-top:0">مدیریت تیکت‌های پشتیبانی</h2>

    <?php if ($ticket): ?>
      <div class="card">
        <div class="toolbar" style="justify-content:space-between;margin-top:0">
          <h3 style="margin:0"><?= e($ticket['subject']) ?> — <?= e($ticket['username']) ?></h3>
          <span class="status status-<?= e($ticket['status']) ?>"><?= e(ticket_status_fa($ticket['status'])) ?></span>
        </div>

        <div id="chat-box" class="chat-box" data-ticket-id="<?= (int)$ticket['id'] ?>" data-my-id="<?= (int)$user['id'] ?>" style="height:420px">
          <?php foreach ($messages as $m): ?>
            <div class="msg <?= (int)$m['sender_id'] === (int)$user['id'] ? 'mine' : 'other' ?>" id="msg-<?= (int)$m['id'] ?>">
              <div class="meta"><?= e($m['sender_username']) ?> • <?= e($m['created_at']) ?><?php if (($m['sender_role'] ?? '') === 'admin'): ?> • پشتیبانی<?php endif; ?></div>
              <?php if (($m['body'] ?? '') !== ''): ?><p><?= e((string)$m['body']) ?></p><?php endif; ?>
              <?php if (!empty($m['attachment_path'])): ?>
                <div>
                  <?php if (str_starts_with((string)($m['attachment_mime'] ?? ''), 'image/')): ?>
                    <img class="att" src="/<?= e($m['attachment_path']) ?>" alt="پیوست">
                  <?php else: ?>
                    📎 <a href="/<?= e($m['attachment_path']) ?>" target="_blank" rel="noopener"><?= e((string)($m['attachment_name'] ?? 'پیوست')) ?></a>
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
            <textarea name="body" maxlength="2000" placeholder="پاسخ پشتیبانی را بنویسید..."></textarea>
            <input type="file" name="attachment" accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.zip">
            <button class="btn" type="submit">ارسال پاسخ</button>
          </form>
          <p class="hint">حداکثر حجم پیوست: ۱۰ مگابایت</p>
        <?php endif; ?>

        <form method="post" action="/admin/tickets.php" class="toolbar">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="set_status">
          <input type="hidden" name="ticket_id" value="<?= (int)$ticket['id'] ?>">
          <label style="margin:0">تغییر وضعیت:</label>
          <select name="status" style="width:auto">
            <?php foreach (['open' => 'باز', 'answered' => 'پاسخ داده شده', 'pending' => 'در انتظار پاسخ', 'closed' => 'بسته'] as $value => $label): ?>
              <option value="<?= e($value) ?>" <?= $ticket['status'] === $value ? 'selected' : '' ?>><?= e($label) ?></option>
            <?php endforeach; ?>
          </select>
          <button class="btn" type="submit">اعمال وضعیت</button>
        </form>
        <p><a href="/admin/tickets.php">بازگشت به فهرست تیکت‌ها</a></p>
      </div>
    <?php else: ?>
      <div class="toolbar">
        <form method="get" action="/admin/tickets.php">
          <select name="status">
            <option value="">همه وضعیت‌ها</option>
            <?php foreach (['open', 'answered', 'pending', 'closed'] as $s): ?>
              <option value="<?= e($s) ?>" <?= $statusFilter === $s ? 'selected' : '' ?>><?= e(ticket_status_fa($s)) ?></option>
            <?php endforeach; ?>
          </select>
          <input type="search" name="q" value="<?= e($q) ?>" placeholder="جست‌وجو در عنوان یا نام کاربری...">
          <button class="btn" type="submit">جست‌وجو</button>
        </form>
      </div>

      <div class="card">
      <?php if ($tickets): ?>
        <table>
          <thead><tr><th>عنوان</th><th>کاربر</th><th>وضعیت</th><th>آخرین بروزرسانی</th><th></th></tr></thead>
          <tbody>
          <?php foreach ($tickets as $t): ?>
            <tr>
              <td><?= e($t['subject']) ?></td>
              <td><?= e($t['username']) ?></td>
              <td><span class="status status-<?= e($t['status']) ?>"><?= e(ticket_status_fa($t['status'])) ?></span></td>
              <td><?= e($t['updated_at']) ?></td>
              <td><a class="btn btn-small" href="/admin/tickets.php?ticket_id=<?= (int)$t['id'] ?>">مشاهده و پاسخ</a></td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table>
      <?php else: ?>
        <p class="empty">تیکتی مطابق فیلتر انتخاب‌شده یافت نشد.</p>
      <?php endif; ?>
      </div>
    <?php endif; ?>
  </div>
</section>
<?php require_once __DIR__ . '/../includes/footer.php'; ?>
