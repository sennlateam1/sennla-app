// Sennla alerts: pop-up banners, page-title badge, and browser notifications
(function () {
  var style = document.createElement('style');
  style.textContent =
    '.toast-wrap{position:fixed;left:0;right:0;bottom:18px;display:flex;justify-content:center;z-index:50;pointer-events:none;padding:0 14px}' +
    '.toast{pointer-events:auto;background:#2a1148;color:#fff;padding:13px 16px;border-radius:14px;box-shadow:0 8px 24px rgba(42,17,72,.35);max-width:420px;width:100%;font-size:.95rem;cursor:pointer;border-left:4px solid #c2a27a}';
  document.head.appendChild(style);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  window.Notify = {
    permission: function () {
      return ('Notification' in window) ? Notification.permission : 'unsupported';
    },
    ask: async function () {
      if (!('Notification' in window)) return 'unsupported';
      try { return await Notification.requestPermission(); } catch (e) { return 'denied'; }
    },
    show: async function (title, body, tag) {
      if (this.permission() !== 'granted') return;
      var opts = { body: body, icon: 'logo.jpg', tag: tag || 'sennla' };
      try {
        var reg = null;
        if ('serviceWorker' in navigator) {
          reg = await Promise.race([
            navigator.serviceWorker.ready,
            new Promise(function (r) { setTimeout(function () { r(null); }, 1500); })
          ]);
        }
        if (reg && reg.showNotification) { await reg.showNotification(title, opts); return; }
        new Notification(title, opts);
      } catch (e) {}
    },
    badge: function (n, base) {
      document.title = (n > 0 ? '(' + n + ') ' : '') + base;
    }
  };

  window.toast = function (text, onclick) {
    var wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    wrap.textContent = '';
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    t.addEventListener('click', function () { if (onclick) onclick(); t.remove(); });
    wrap.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 8000);
  };
})();
