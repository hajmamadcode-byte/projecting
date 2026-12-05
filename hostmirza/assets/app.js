/* هاست میرزا — رابط کاربری مشترک */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var base = (document.body.dataset.base || '/');

  // ---------- بستن پیام‌ها ----------
  $$('.flash').forEach(function (el, i) {
    setTimeout(function () {
      el.style.transition = 'opacity .4s, transform .4s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(function () { el.remove(); }, 450);
    }, 5000 + i * 400);
  });

  // ---------- نمایش گذرواژه ----------
  $$('[data-toggle-password]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.togglePassword);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁' : '🙈';
    });
  });

  // ---------- کپی ----------
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = $(btn.dataset.copy);
      if (!el) return;
      var text = el.value !== undefined ? el.value : el.textContent;
      var done = function () {
        var old = btn.textContent;
        btn.textContent = '✓ کپی شد';
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        el.select && el.select();
        try { document.execCommand('copy'); done(); } catch (e) { }
      }
    });
  });

  // ---------- تأیید ----------
  $$('[data-confirm]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (!confirm(el.dataset.confirm)) e.preventDefault();
    });
  });

  // ---------- مودال‌ها ----------
  $$('[data-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = document.getElementById('modal-' + btn.dataset.modal);
      if (d && d.showModal) d.showModal();
    });
  });
  $$('dialog [data-close], dialog').forEach(function (el) {
    if (el.hasAttribute('data-close')) {
      el.addEventListener('click', function () { el.closest('dialog').close(); });
    }
  });
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d) d.close();
    });
  });

  // ---------- ثبت‌نام: شدت گذرواژه + پیش‌نمایش آدرس ----------
  var pw = $('#password');
  var strength = $('#strength');
  if (pw && strength) {
    pw.addEventListener('input', function () {
      var v = pw.value, score = 0;
      if (v.length >= 6) score++;
      if (v.length >= 10) score++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
      if (/\d/.test(v) || /[^\w\s]/.test(v)) score++;
      strength.dataset.score = String(score);
      strength.classList.toggle('visible', v.length > 0);
    });
  }

  var userInput = $('#username');
  var subPrev = $('#subPreview');
  if (userInput && subPrev) {
    var map = { 'آ': 'a', 'ا': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'gh', 'ک': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'v', 'ه': 'h', 'ی': 'y', 'ء': '', 'ئ': 'y', 'أ': 'a', 'إ': 'e', 'ؤ': 'o', 'ة': 'h' };
    userInput.addEventListener('input', function () {
      var out = '', v = userInput.value.trim().toLowerCase();
      for (var i = 0; i < v.length; i++) {
        var ch = v[i];
        if (map[ch] !== undefined) out += map[ch];
        else if (/[a-z0-9]/.test(ch)) out += ch;
        else if (/[_\-\.\s]/.test(ch)) out += '-';
      }
      out = out.replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
      subPrev.hidden = !out;
      var t = $('#subPreviewText');
      if (t) t.textContent = '/' + (out || '—') + '/';
    });
  }

  // ---------- پیشنهاد فرم آدرس سایت در میزکار ----------
  var newSub = $('#newSub');
  if (newSub && !newSub.value) {
    var seed = 'site-' + Math.random().toString(36).slice(2, 6);
    newSub.placeholder = seed;
  }

  // ================= پنل فایل =================
  var FILES = window.HM_FILES;
  if (FILES) {
    var csrf = FILES.csrf;

    function api(path, body) {
      return fetch(FILES.base + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf, 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify(body || {})
      }).then(function (r) { return r.json(); });
    }

    function toast(msg, kind) {
      var stack = $('.flash-stack');
      if (!stack) {
        stack = document.createElement('div');
        stack.className = 'flash-stack';
        document.body.appendChild(stack);
      }
      var el = document.createElement('div');
      el.className = 'flash flash-' + (kind || 'success');
      el.innerHTML = '<span class="flash-icon">' + (kind === 'error' ? '!' : '✓') + '</span><span></span>';
      el.lastChild.textContent = msg;
      stack.appendChild(el);
      setTimeout(function () { el.remove(); }, 4200);
    }

    function reload(msg) {
      if (msg) sessionStorage.setItem('hm_flash', msg);
      location.href = FILES.filesUrl;
    }
    var pending = sessionStorage.getItem('hm_flash');
    if (pending) {
      sessionStorage.removeItem('hm_flash');
      toast(pending);
    }

    // انتخاب همه
    var checkAll = $('#checkAll');
    var delBtn = $('#deleteSelected');
    function syncDelete() {
      var n = $$('.row-check:checked').length;
      if (delBtn) {
        delBtn.disabled = n === 0;
        delBtn.textContent = n ? '🗑 حذف انتخاب‌شده (' + n + ')' : '🗑 حذف انتخاب‌شده';
      }
    }
    if (checkAll) {
      checkAll.addEventListener('change', function () {
        $$('.row-check').forEach(function (c) { c.checked = checkAll.checked; });
        syncDelete();
      });
    }
    $$('.row-check').forEach(function (c) { c.addEventListener('change', syncDelete); });

    if (delBtn) {
      delBtn.addEventListener('click', function () {
        var paths = $$('.row-check:checked').map(function (c) { return c.value; });
        if (!paths.length) return;
        if (!confirm('حذف ' + paths.length + ' مورد به‌صورت قطعی؟')) return;
        api('api/delete?site=' + FILES.site, { paths: paths }).then(function (j) {
          if (j.ok) reload('حذف شد'); else toast(j.error || 'خطا', 'error');
        });
      });
    }

    // حذف تک
    $$('[data-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.dataset.delete;
        if (!confirm('«' + btn.dataset.name + '» حذف شود؟')) return;
        api('api/delete?site=' + FILES.site, { paths: [p] }).then(function (j) {
          if (j.ok) reload('حذف شد'); else toast(j.error || 'خطا', 'error');
        });
      });
    });

    // تغییر نام
    $$('[data-rename]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nn = prompt('نام جدید:', btn.dataset.name);
        if (!nn || nn === btn.dataset.name) return;
        api('api/rename?site=' + FILES.site, { path: btn.dataset.rename, name: nn }).then(function (j) {
          if (j.ok) reload('نام تغییر کرد'); else toast(j.error || 'خطا', 'error');
        });
      });
    });

    // آپلود: نمایش نام فایل‌ها
    var fileInput = $('#fileInput');
    var uploadForm = $('#uploadForm');
    if (fileInput && uploadForm) {
      fileInput.addEventListener('change', function () {
        if (!fileInput.files.length) return;
        var names = Array.prototype.map.call(fileInput.files, function (f) { return f.name; }).join('، ');
        toast('در حال آپلود: ' + names);
        uploadForm.submit();
      });
      uploadForm.addEventListener('dragover', function (e) { e.preventDefault(); uploadForm.classList.add('drag'); });
      uploadForm.addEventListener('dragleave', function () { uploadForm.classList.remove('drag'); });
      uploadForm.addEventListener('drop', function (e) {
        e.preventDefault();
        uploadForm.classList.remove('drag');
        if (e.dataTransfer.files.length) {
          fileInput.files = e.dataTransfer.files;
          uploadForm.submit();
        }
      });
    }

    // چیپ‌های پسوند فایل
    var newFileName = $('#newFileName');
    if (newFileName) {
      $$('#extChips .chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          var v = newFileName.value.trim();
          if (!v) v = 'page';
          v = v.replace(/\.[^.]+$/, '');
          newFileName.value = v + chip.dataset.ext;
          $$('#extChips .chip').forEach(function (c) { c.classList.remove('active'); });
          chip.classList.add('active');
        });
      });
    }

    var refreshBtn = $('#refreshBtn');
    if (refreshBtn) refreshBtn.addEventListener('click', function () { location.reload(); });
  }

  // ---------- پیش‌نمایش آدرس سایت ----------
  $$('.site-switcher').forEach(function (sel) {
    sel.addEventListener('click', function (e) { e.stopPropagation(); });
  });
})();
