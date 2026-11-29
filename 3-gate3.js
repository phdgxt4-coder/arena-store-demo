(function () {
  var KEY = 'arena-demo-consent.v1';
  var LEAVE = 'https://www.google.com/';
  function rulesSaved() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(v && v.rules === true); } catch (e) { return false; }
  }
  function saveRules() {
    try { localStorage.setItem(KEY, JSON.stringify({ rules: true, at: new Date().toISOString() })); } catch (e) {}
  }
  function leave() { try { window.location.replace(LEAVE); } catch (e) { window.location.href = LEAVE; } }

  var hide = document.createElement('style');
  hide.id = 'gate-hide';
  hide.textContent = '#root{display:none !important}body{overflow:hidden}';
  document.head.appendChild(hide);

  var css = document.createElement('style');
  css.textContent =
    '#gate{position:fixed;inset:0;z-index:2147483647;background:#070a12;color:#f2f5ff;font-family:Cairo,system-ui,sans-serif;direction:rtl;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.g-in{max-width:460px;margin:0 auto;padding:28px 20px 40px}' +
    '.g-badge{display:inline-block;background:#f5b942;color:#1b1300;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;margin-bottom:12px}' +
    '#gate h1,#rcpt h1{font-size:24px;line-height:1.4;margin:0 0 14px}' +
    '#gate ul{padding:0 18px 0 0;margin:0 0 16px;font-size:15px;line-height:1.9;color:#cfd6ee}' +
    '.g-cam{background:#111729;border:1px solid #27304d;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.8;color:#e4e9fb;margin-bottom:18px}' +
    '.g-msg{background:#2a1218;border:1px solid #6b2433;color:#ffd5db;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.8;margin-bottom:16px}' +
    '#gate button,#rcpt button{display:block;width:100%;font:inherit;font-weight:700;font-size:16px;border:0;border-radius:14px;padding:14px;margin-top:10px;cursor:pointer}' +
    '.g-yes{background:linear-gradient(90deg,#34e0f0,#7b61ff);color:#06101c}' +
    '.g-no{background:#161d33;color:#f2f5ff;border:1px solid #2c3658}' +
    '#gate button[disabled]{opacity:.6;cursor:default}' +
    '#rcpt-fab{position:fixed;left:14px;bottom:14px;z-index:2147483000;font:inherit;font-weight:700;font-size:14px;border:0;border-radius:99px;padding:12px 16px;background:linear-gradient(90deg,#34e0f0,#7b61ff);color:#06101c;box-shadow:0 6px 20px rgba(0,0,0,.45);cursor:pointer}' +
    '#rcpt{position:fixed;inset:0;z-index:2147483600;background:#070a12;color:#f2f5ff;font-family:Cairo,system-ui,sans-serif;direction:rtl;overflow:auto}' +
    '#rcpt img{width:100%;border-radius:14px;margin-bottom:12px;border:1px solid #27304d}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'gate';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  var inner = document.createElement('div');
  inner.className = 'g-in';
  box.appendChild(inner);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function clear() { while (inner.firstChild) inner.removeChild(inner.firstChild); }

  var CAM_TEXT = 'الكاميرا بنستخدمها لتصوير إيصالات الدفع بس، وبيراجعها أصحاب الموقع بنفسهم. بنقفلها فوراً بعد التأكد من الإذن، ومفيش أي صورة بتتخزن أو بتتبعت غير لما إنت بنفسك تصور إيصال وتبعته.';

  function enter() {
    saveRules();
    if (box.parentNode) box.parentNode.removeChild(box);
    var h = document.getElementById('gate-hide');
    if (h && h.parentNode) h.parentNode.removeChild(h);
    document.body.style.overflow = '';
    addReceiptButton();
  }

  function leaveScreen(text) {
    clear();
    inner.appendChild(el('span', 'g-badge', 'تجريبي'));
    inner.appendChild(el('h1', '', 'مقدرش تدخل الموقع'));
    inner.appendChild(el('div', 'g-msg', text + ' هتخرج من الموقع دلوقتي. لو عايز تدخل ارجع للموقع ووافق.'));
    setTimeout(leave, 2500);
  }

  function showRules() {
    clear();
    inner.appendChild(el('span', 'g-badge', 'تجريبي'));
    inner.appendChild(el('h1', '', 'هل توافق على جميع القواعد؟'));
    var ul = el('ul');
    ['ده موقع تجريبي للعرض بس: مفيش دفع حقيقي ولا شحن حقيقي.',
     'الأكواد المجانية تجريبية، وكل آيدي ياخد كود واحد بس.',
     'لازم توافق على القواعد وعلى إذن الكاميرا عشان تدخل، والكاميرا بتتطلب في كل دخول.'
    ].forEach(function (t) { ul.appendChild(el('li', '', t)); });
    inner.appendChild(ul);
    inner.appendChild(el('div', 'g-cam', CAM_TEXT + ' بعد ما توافق، المتصفح هيسألك عن إذن الكاميرا.'));
    inner.appendChild(btn('g-yes', 'موافق', function () { saveRules(); checkCamera(); }));
    inner.appendChild(btn('g-no', 'لا أوافق', function () { leaveScreen('لازم توافق على القواعد عشان تدخل.'); }));
  }

  function showCameraStep(retryNote) {
    clear();
    inner.appendChild(el('span', 'g-badge', 'تجريبي'));
    inner.appendChild(el('h1', '', 'إذن الكاميرا'));
    inner.appendChild(el('div', 'g-cam', CAM_TEXT));
    if (retryNote) inner.appendChild(el('div', 'g-msg', retryNote));
    inner.appendChild(btn('g-yes', 'السماح بالكاميرا', checkCamera));
    inner.appendChild(btn('g-no', 'لا أسمح', function () { leaveScreen('من غير إذن الكاميرا مينفعش تدخل.'); }));
  }

  function checkCamera() {
    var yes = inner.querySelector('.g-yes');
    if (yes) { yes.disabled = true; yes.textContent = 'وافق على إذن الكاميرا من المتصفح...'; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      leaveScreen('المتصفح ده مش بيدعم الكاميرا (أو الصفحة مش مفتوحة بـ https).');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (stream) {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      enter();
    }).catch(function (err) {
      var n = err && err.name;
      if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') {
        leaveScreen('مفيش كاميرا على الجهاز ده.');
      } else {
        leaveScreen('إذن الكاميرا اترفض.');
      }
    });
  }

  function addReceiptButton() {
    if (document.getElementById('rcpt-fab')) return;
    var fab = el('button', '', 'صوّر إيصال الدفع');
    fab.id = 'rcpt-fab';
    fab.type = 'button';
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.style.display = 'none';
    fab.addEventListener('click', function () { input.value = ''; input.click(); });
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (f) showReceipt(f);
    });
    document.body.appendChild(input);
    document.body.appendChild(fab);
  }

  function showReceipt(file) {
    var url = URL.createObjectURL(file);
    var p = el('div'); p.id = 'rcpt';
    var in2 = el('div', 'g-in'); p.appendChild(in2);
    in2.appendChild(el('span', 'g-badge', 'تجريبي'));
    in2.appendChild(el('h1', '', 'إرسال الإيصال للمراجعة'));
    var img = document.createElement('img'); img.src = url; img.alt = 'الإيصال'; in2.appendChild(img);
    in2.appendChild(el('div', 'g-cam', 'الإيصال بيتراجع بشرياً من أصحاب الموقع. الصورة مش بتتخزن في الموقع؛ بتتبعت بس لما تدوس إرسال وتختار الشخص من قايمة المشاركة.'));
    var selfie = null;
    var sNote = el('div', 'g-cam', 'اختياري: سيلفي واحدة بالكاميرا الأمامية. الصورة دي بتروح لأصحاب الموقع للمراجعة بس، وبتتبعت فقط لما تدوس إرسال.');
    in2.appendChild(sNote);
    var sInput = document.createElement('input');
    sInput.type = 'file'; sInput.accept = 'image/*'; sInput.setAttribute('capture', 'user'); sInput.style.display = 'none';
    in2.appendChild(sInput);
    var sBtn = el('button', 'g-no', 'إضافة سيلفي (اختياري)');
    sBtn.type = 'button';
    sBtn.addEventListener('click', function () { sInput.value = ''; sInput.click(); });
    sInput.addEventListener('change', function () {
      var f2 = sInput.files && sInput.files[0];
      if (f2) { selfie = f2; sBtn.textContent = 'تم إضافة السيلفي (اضغط لتغييرها)'; }
    });
    in2.appendChild(sBtn);
    var msg = el('div', 'g-msg'); msg.style.display = 'none'; in2.appendChild(msg);
    var send = el('button', 'g-yes', 'إرسال (مشاركة)');
    send.type = 'button';
    send.addEventListener('click', function () {
      var data = { files: selfie ? [file, selfie] : [file], title: 'إيصال دفع', text: 'إيصال دفع للمراجعة' };
      if (navigator.canShare && navigator.canShare(data) && navigator.share) {
        navigator.share(data).catch(function () {});
      } else {
        msg.style.display = 'block';
        msg.textContent = 'المتصفح ده مش بيدعم المشاركة المباشرة للصور. احفظ الصورة وابعتها لأصحاب الموقع بنفسك.';
        var a = document.createElement('a'); a.href = url; a.download = 'receipt.jpg'; document.body.appendChild(a); a.click(); a.remove();
      }
    });
    in2.appendChild(send);
    var close = el('button', 'g-no', 'إلغاء');
    close.type = 'button';
    close.addEventListener('click', function () { URL.revokeObjectURL(url); p.remove(); });
    in2.appendChild(close);
    document.body.appendChild(p);
  }

  function mount() {
    document.body.appendChild(box);
    if (rulesSaved()) showCameraStep(); else showRules();
    if (rulesSaved()) checkCamera();
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
