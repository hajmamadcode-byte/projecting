(function () {
  'use strict';
  function toast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    window.setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  document.querySelectorAll('[data-copy-ip]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy-ip') || '';
      function done() { toast('آی‌پی کپی شد!'); }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, function () { fallback(); });
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { toast('کپی نشد؛ آی‌پی را دستی بردارید.'); }
        document.body.removeChild(ta);
      }
    });
  });

  var chatBox = document.getElementById('chat-box');
  var chatForm = document.getElementById('chat-form');
  if (chatBox) {
    var ticketId = chatBox.getAttribute('data-ticket-id');
    var myId = chatBox.getAttribute('data-my-id');
    function escapeHtml(s) {
      var d = document.createElement('div');
      d.textContent = s || '';
      return d.innerHTML;
    }
    function faDate(s) { return s || ''; }
    function appendMessage(m) {
      if (document.getElementById('msg-' + m.id)) return;
      var div = document.createElement('div');
      div.className = 'msg ' + (String(m.sender_id) === String(myId) ? 'mine' : 'other');
      div.id = 'msg-' + m.id;
      var att = '';
      if (m.attachment_path) {
        if ((m.attachment_mime || '').indexOf('image/') === 0) {
          att = '<div><img class="att" src="/' + m.attachment_path + '" alt="پیوست"></div>';
        } else {
          att = '<div>📎 <a href="/' + m.attachment_path + '" target="_blank" rel="noopener">مشاهده پیوست</a></div>';
        }
      }
      div.innerHTML = '<div class="meta">' + escapeHtml(m.sender_username) + ' • ' + escapeHtml(faDate(m.created_at)) + '</div><p>' + escapeHtml(m.body) + '</p>' + att;
      chatBox.appendChild(div);
      chatBox.scrollTop = chatBox.scrollHeight;
    }
    function lastId() {
      var max = 0;
      chatBox.querySelectorAll('[id^="msg-"]').forEach(function (el) {
        var n = parseInt(el.id.replace('msg-', ''), 10);
        if (n > max) max = n;
      });
      return max;
    }
    function poll() {
      fetch('/api/ticket_poll.php?ticket_id=' + encodeURIComponent(ticketId) + '&after_id=' + lastId(), { headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data && data.messages) data.messages.forEach(appendMessage);
          chatBox.scrollTop = chatBox.scrollHeight;
        })
        .catch(function () {});
    }
    chatBox.scrollTop = chatBox.scrollHeight;
    window.setInterval(poll, 3000);

    if (chatForm) {
      chatForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fileInput = chatForm.querySelector('input[type="file"]');
        if (fileInput && fileInput.files && fileInput.files[0] && fileInput.files[0].size > 10 * 1024 * 1024) {
          toast('حجم فایل نباید بیشتر از ۱۰ مگابایت باشد.');
          return;
        }
        var fd = new FormData(chatForm);
        fetch('/api/ticket_send.php', {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: fd
        }).then(function (r) { return r.json(); }).then(function (data) {
          if (data && data.ok && data.message) {
            appendMessage(data.message);
            chatForm.reset();
          } else {
            toast((data && data.message) || 'ارسال پیام ناموفق بود.');
          }
        }).catch(function () { toast('خطا در اتصال. دوباره تلاش کنید.'); });
      });
    }
  }
})();
