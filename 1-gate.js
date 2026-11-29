(function () {
  var KEY = 'arena-demo-consent.v1';
  function saved() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(v && v.rules === true && v.camera === true); } catch (e) { return false; }
  }
  if (saved()) return;

  var hide = document.createElement('style');
  hide.id = 'gate-hide';
  hide.textContent = '#root{display:none !important}body{overflow:hidden}';
  document.head.appendChild(hide);

  var css = document.createElement('style');
  css.textContent =
    '#gate{position:fixed;inset:0;z-index:2147483647;background:#070a12;color:#f2f5ff;font-family:Cairo,system-ui,sans-serif;direction:rtl;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '#gate .g-in{max-width:460px;margin:0 auto;padding:28px 20px 40px}' +
    '#gate .g-badge{display:inline-block;background:#f5b942;color:#1b1300;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;margin-bottom:12px}' +
    '#gate h1{font-size:26px;line-height:1.4;margin:0 0 14px}' +
    '#gate ul{padding:0 18px 0 0;margin:0 0 16px;font-size:15px;line-height:1.9;color:#cfd6ee}' +
    '#gate .g-cam{background:#111729;border:1px solid #27304d;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.8;color:#e4e9fb;margin-bottom:18px}' +
    '#gate .g-msg{background:#2a1218;border:1px solid #6b2433;color:#ffd5db;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.8;margin-bottom:16px}' +
    '#gate button{display:block;width:100%;font:inherit;font-weight:700;font-size:16px;border:0;border-radius:14px;padding:14px;margin-top:10px;cursor:pointer}' +
    '#gate .g-yes{background:linear-gradient(90deg,#34e0f0,#7b61ff);color:#06101c}' +
    '#gate .g-no{background:#161d33;color:#f2f5ff;border:1px solid #2c3658}' +
    '#gate button[disabled]{opacity:.6;cursor:default}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'gate';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  var inner = document.createElement('div');
  inner.className = 'g-in';
  box.appendChild(inner);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function btn(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function clear() { while (inner.firstChild) inner.removeChild(inner.firstChild); }

  function enter() {
    try { localStorage.setItem(KEY, JSON.stringify({ rules: true, camera: true, at: new Date().toISOString() })); } catch (e) {}
    if (box.parentNode) box.parentNode.removeChild(box);
    var h = document.getElementById('gate-hide');
    if (h && h.parentNode) h.parentNode.removeChild(h);
    document.body.style.overflow = '';
  }

  function showRules(message) {
    clear();
    inner.appendChild(el('span', 'g-badge', 'تجريبي'));
    inner.appendChild(el('h1', '', 'هل توافق على جميع القواعد؟'));
    var ul = el('ul');
    [
      'ده موقع تجريبي للعرض بس: مفيش دفع حقيقي ولا شحن حقيقي.',
      'الأكواد المجانية تجريبية، وكل آيدي ياخد كود واحد بس.',
      'لازم توافق على القواعد وعلى إذن الكاميرا عشان تدخل الموقع.'
    ].forEach(function (t) { ul.appendChild(el('li', '', t)); });
    inner.appendChild(ul);
    inner.appendChild(el('div', 'g-cam', 'الكاميرا بنستخدمها لتصوير إيصالات الدفع بس. بعد ما توافق، المتصفح هيسألك عن إذن الكاميرا. بنقفلها فوراً بعد التأكد من الإذن، ومفيش أي صورة بتتخزن أو بتتبعت غير لما إنت بنفسك تصور إيصال.'));
    if (message) inner.appendChild(el('div', 'g-msg', message));
    inner.appendChild(btn('g-yes', 'موافق', agree));
    inner.appendChild(btn('g-no', 'لا أوافق', decline));
  }

  function decline() {
    clear();
    inner.appendChild(el('span', 'g-badge', 'تجريبي'));
    inner.appendChild(el('h1', '', 'مقدرش تدخل الموقع'));
    inner.appendChild(el('div', 'g-msg', 'لازم توافق على القواعد عشان تدخل. لو غيرت رأيك اضغط الزرار تحت.'));
    inner.appendChild(btn('g-yes', 'رجوع للقواعد', function () { showRules(); }));
  }

  function denied(text) {
    showRules(text);
    var y = inner.querySelector('.g-yes');
    if (y) y.textContent = 'إعادة المحاولة';
  }

  function agree() {
    var yes = inner.querySelector('.g-yes');
    if (yes) { yes.disabled = true; yes.textContent = 'استنى... وافق على إذن الكاميرا من المتصفح'; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      denied('المتصفح ده مش بيدعم الكاميرا (أو الصفحة مش مفتوحة بـ https). افتح الموقع من متصفح موبايل حديث عشان تدخل.');
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (stream) {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      enter();
    }).catch(function (err) {
      var n = err && err.name;
      if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') {
        denied('إذن الكاميرا اترفض. من غيره مش هتقدر تدخل. اضغط إعادة المحاولة ووافق. لو المتصفح مش بيسأل تاني، فعّل الكاميرا للموقع من إعدادات المتصفح (القفل جنب العنوان) وجرب تاني.');
      } else if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'DevicesNotFoundError') {
        denied('مفيش كاميرا على الجهاز ده. محتاجين كاميرا لتصوير إيصالات الدفع، افتح الموقع من موبايل.');
      } else {
        denied('حصلت مشكلة وإحنا بنفتح الكاميرا. اضغط إعادة المحاولة.');
      }
    });
  }

  function mount() { document.body.appendChild(box); showRules(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
