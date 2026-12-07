/* Jeddah Tow Truck - request builder, location sharing, click tracking.
   CITIES, ROUTES_KM, WA and LANG are injected by the page before this file. */
(function () {
  var L = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  var T = {
    en: {
      pick: 'Choose…', dist: 'Approx. road distance', truck: 'Recommended truck',
      confirm: 'Price and arrival time are confirmed on the call.',
      nodist: 'Distance and arrival time are confirmed on the call.',
      same: 'Tow inside', hello: 'Hello, I need a tow truck.',
      from: 'From', to: 'To', veh: 'Vehicle', cond: 'Condition', tr: 'Truck', loc: 'My location',
      locing: 'Getting your location…', locok: 'Location added to your message.',
      locno: 'Location not available. You can send it in WhatsApp instead.',
      trucks: { 'non-hydraulic': 'Non-hydraulic tow truck', hydraulic: 'Hydraulic tow truck', flatbed: 'Flatbed tow truck', covered: 'Covered tow truck' }
    },
    ar: {
      pick: 'اختر…', dist: 'المسافة التقريبية', truck: 'السطحة المناسبة',
      confirm: 'السعر ووقت الوصول نؤكدها لك في المكالمة.',
      nodist: 'المسافة ووقت الوصول نؤكدها لك في المكالمة.',
      same: 'داخل', hello: 'السلام عليكم، أحتاج سطحة.',
      from: 'من', to: 'إلى', veh: 'السيارة', cond: 'الحالة', tr: 'نوع السطحة', loc: 'موقعي',
      locing: 'جاري تحديد موقعك…', locok: 'تمت إضافة موقعك إلى الرسالة.',
      locno: 'تعذر تحديد الموقع. يمكنك إرساله من الواتساب مباشرة.',
      trucks: { 'non-hydraulic': 'سطحة عادية', hydraulic: 'سطحة هيدروليك', flatbed: 'سطحة مسطحة', covered: 'سطحة مغلقة' }
    }
  }[L];

  function track(name, el) {
    var d = { event: name, page_type: document.body.dataset.page || '', lang: L, position: el && el.dataset.pos || '' };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(d);
    if (typeof window.gtag === 'function') window.gtag('event', name, d);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cta]');
    if (a) track(a.dataset.cta === 'wa' ? 'click_whatsapp' : 'click_call', a);
  });

  function initBuilder() {
  var form = document.getElementById('rb');
  if (!form || !window.CITIES) return;
  var sel = function (id) { return document.getElementById(id); };
  var fromS = sel('rb-from'), toS = sel('rb-to'), vehS = sel('rb-veh'), condS = sel('rb-cond'), truckS = sel('rb-truck');
  var out = sel('rb-out'), waBtn = sel('rb-wa'), locBtn = sel('rb-loc'), locSt = sel('rb-loc-st');
  var locLink = '';

  function fill(s, def) {
    var o = document.createElement('option'); o.value = ''; o.textContent = T.pick; s.appendChild(o);
    window.CITIES.forEach(function (c) {
      var op = document.createElement('option'); op.value = c[0]; op.textContent = L === 'ar' ? c[2] : c[1];
      if (c[0] === def) op.selected = true; s.appendChild(op);
    });
  }
  fill(fromS, form.dataset.from || 'jeddah'); fill(toS, form.dataset.to || '');

  function name(k) { var c = window.CITIES.filter(function (x) { return x[0] === k; })[0]; return c ? (L === 'ar' ? c[2] : c[1]) : ''; }
  function km(a, b) { return window.ROUTES_KM[a + '|' + b] || window.ROUTES_KM[b + '|' + a] || null; }
  function recommend() {
    if (truckS.value) return truckS.value;
    var v = vehS.value, c = condS.value;
    if (v === 'luxury') return 'covered';
    if (v === 'sports' || c === 'accident' || c === 'noroll') return 'hydraulic';
    if ((fromS.value && toS.value && fromS.value !== toS.value) || v === 'suv' || v === 'pickup') return 'flatbed';
    return 'non-hydraulic';
  }
  function txt(s) { return s.value ? s.options[s.selectedIndex].text : ''; }
  function update() {
    var a = fromS.value, b = toS.value, r = recommend(), html = '';
    var d = a && b && a !== b ? km(a, b) : null;
    if (d) html += T.dist + ': <strong>' + d.toLocaleString(L === 'ar' ? 'ar-SA' : 'en') + (L === 'ar' ? ' كم' : ' km') + '</strong><br>';
    html += T.truck + ': <strong>' + T.trucks[r] + '</strong><br>';
    html += (d || (a && a === b) ? T.confirm : T.nodist);
    out.innerHTML = html;
    var lines = [T.hello];
    if (a) lines.push(T.from + ': ' + name(a));
    if (b) lines.push(T.to + ': ' + name(b));
    if (vehS.value) lines.push(T.veh + ': ' + txt(vehS));
    if (condS.value) lines.push(T.cond + ': ' + txt(condS));
    lines.push(T.tr + ': ' + T.trucks[r]);
    if (locLink) lines.push(T.loc + ': ' + locLink);
    waBtn.href = 'https://wa.me/' + window.WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }
  [fromS, toS, vehS, condS, truckS].forEach(function (s) { s.addEventListener('change', update); });
  if (locBtn) locBtn.addEventListener('click', function () {
    if (!navigator.geolocation) { locSt.textContent = T.locno; return; }
    locSt.textContent = T.locing;
    navigator.geolocation.getCurrentPosition(function (p) {
      locLink = 'https://maps.google.com/?q=' + p.coords.latitude.toFixed(5) + ',' + p.coords.longitude.toFixed(5);
      locSt.textContent = T.locok; update();
    }, function () { locSt.textContent = T.locno; }, { enableHighAccuracy: true, timeout: 10000 });
  });
  update();
  }
  window.initBuilder = initBuilder;
  initBuilder();
})();
