/* 홈 소개 문구 (서버의 템플릿 캐시와 관계없이 바로 반영) */
document.addEventListener('DOMContentLoaded', function () {
  var intro = document.querySelector('.sd-intro');
  if (!intro) return;
  intro.querySelectorAll('.sd-hint').forEach(function (x) { x.remove(); });
  if (intro.querySelector('.sd-desc')) return;
  var ps = intro.querySelectorAll('h1 ~ p:not(.sd-hint)');
  if (!ps.length) return;
  var p = document.createElement('p'); p.className = 'sd-desc';
  p.textContent = '이곳에서 서원등록에 기록된 청원 관련 내용을 살펴볼 수 있습니다. 서원을 설립하거나 사액과 추가배향을 요청하는 청원에 대하여 조선 조정의 승인 과정과 결과를 탐색해 볼 수 있습니다. 서원등록이 기록된 100년간 각 지역에 설립된 서원에서 어떤 인물을 배향하고자 청원했는지 그래프와 지도로 찾아볼 수 있습니다.';
  ps[0].parentNode.insertBefore(p, ps[0]);
  ps.forEach(function (x) { x.remove(); });
});
/* 홈 지도: 한지 벽에 건 괘도(掛圖)처럼 감싼다 (지도를 만들기 전에) */
document.addEventListener('DOMContentLoaded', function () {
  var el = document.getElementById('sd-map');
  if (!el || el.closest('.gwaedo')) return;
  var home = el.parentNode;
  var g = document.createElement('div');
  g.className = 'gwaedo';
  g.innerHTML =
    '<svg class="gd-cord" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M40 40 L300 6 L560 40" fill="none" stroke="#7A5A3A" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>' +
    '<span class="gd-nail" aria-hidden="true"></span>' +
    '<div class="gd-rod gd-top" aria-hidden="true"></div>' +
    '<div class="gd-sheet"><div class="gd-title" aria-hidden="true"><b>서원등록 청원도</b><small>書院謄錄請願圖 · 1642–1742</small></div></div>' +
    '<div class="gd-rod gd-bottom" aria-hidden="true"><i></i><i></i></div>';
  home.insertBefore(g, el);
  g.querySelector('.gd-sheet').insertBefore(el, g.querySelector('.gd-title'));
  home.classList.add('on-wall');
});
/* 홈 소개: 족자처럼 걸려 있다가 누르면 아래로 펼쳐진다 */
document.addEventListener('DOMContentLoaded', function () {
  var intro = document.querySelector('.sd-intro');
  if (!intro || intro.querySelector('.jokja')) return;
  var h1 = intro.querySelector('h1');
  if (!h1) return;
  var rest = Array.prototype.slice.call(intro.children).filter(function (x) { return x !== h1; });
  var jk = document.createElement('div');
  jk.className = 'jokja';
  jk.innerHTML =
    '<svg class="jk-cord" viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M18 54 L150 8 L282 54" fill="none" stroke="#7A5A3A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="150" cy="7" r="5" fill="#4A3424"/><circle cx="150" cy="6" r="2" fill="#9C8466"/></svg>' +
    '<div class="jk-rod jk-top" aria-hidden="true"></div>' +
    '<div class="jk-silk"><div class="jk-paper">' +
      '<button type="button" class="jk-head" aria-expanded="false" aria-controls="jk-body"></button>' +
      '<div class="jk-body" id="jk-body"><div class="jk-inner"></div></div>' +
    '</div></div>' +
    '<div class="jk-rod jk-bottom" aria-hidden="true"><i></i><i></i></div>' +
    '<p class="jk-hint" aria-hidden="true">눌러서 펼치기</p>';
  var head = jk.querySelector('.jk-head'), body = jk.querySelector('.jk-body'), inner = jk.querySelector('.jk-inner');
  head.appendChild(h1);
  rest.forEach(function (x) { inner.appendChild(x); });
  intro.appendChild(jk);
  intro.classList.add('has-jokja');
  function set(open) {
    jk.classList.toggle('open', open);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.style.maxHeight = open ? inner.scrollHeight + 'px' : '0px';
    jk.querySelector('.jk-hint').textContent = open ? '눌러서 말아 올리기' : '눌러서 펼치기';
  }
  head.addEventListener('click', function () { set(!jk.classList.contains('open')); });
  jk.querySelector('.jk-bottom').addEventListener('click', function () { set(!jk.classList.contains('open')); });
  jk.querySelector('.jk-hint').addEventListener('click', function () { set(!jk.classList.contains('open')); });
  /* 통계가 늦게 채워지면 펼친 높이를 다시 맞춘다 */
  new MutationObserver(function () { if (jk.classList.contains('open')) body.style.maxHeight = inner.scrollHeight + 'px'; })
    .observe(inner, { childList: true, subtree: true });
  window.addEventListener('resize', function () { if (jk.classList.contains('open')) body.style.maxHeight = inner.scrollHeight + 'px'; });
  set(false);
});
/* 홈 지도: 8도 바탕 위에 청원이 기록된 서원을 점으로 */
document.addEventListener('DOMContentLoaded', function () {
  var el = document.getElementById('sd-map');
  if (!el || !window.L) return;
  var DO_FILL = { '함경도': '#cdb78e', '평안도': '#d5c098', '황해도': '#dbc7a0', '강원도': '#d2bd95',
    '경기도': '#e2cfa8', '충청도': '#dfcaa3', '경상도': '#d7c29b', '전라도': '#e5d1ac' };
  var STRETCH = 1.2, K = 0.5 / (Math.PI * 6378137);
  var CRS_WIDE = L.extend({}, L.CRS.EPSG3857, { transformation: new L.Transformation(K * STRETCH, 0.5, -K, 0.5) });
  var map = L.map(el, { crs: CRS_WIDE, zoomSnap: 0.05, zoomDelta: 0.25, attributionControl: false, minZoom: 5.5, maxZoom: 11 });
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  Promise.all([fetch(el.dataset.shape).then(function (r) { return r.json(); }), fetch(el.dataset.list).then(function (r) { return r.json(); })])
    .then(function (res) {
      var gj = res[0], list = res[1];
      var land = L.geoJSON(gj, { interactive: false, style: function (f) {
        return { fillColor: DO_FILL[f.properties.name] || '#e6dcc8', fillOpacity: 1, color: '#fff', weight: 1.4 };
      } }).addTo(map);
      gj.features.forEach(function (f) {
        var c = L.geoJSON(f).getBounds().getCenter();
        L.marker(c, { interactive: false, icon: L.divIcon({ className: 'sd-do', html: esc(f.properties.name), iconSize: [60, 16], iconAnchor: [30, 8] }) }).addTo(map);
      });
      map.fitBounds([[32.95, 124.4], [43.0, 130.7]], { padding: [12, 12] });
      map.setMaxBounds(land.getBounds().pad(0.3));
      if (window.ResizeObserver) new ResizeObserver(function () { map.invalidateSize(); }).observe(el);
      var pts = list.filter(function (s) { return s.lat != null; }).sort(function (a, b) { return b.n - a.n; });
      pts.forEach(function (s) {
        var r = 4 + Math.min(10, Math.sqrt(s.n) * 2.4);
        var m = L.circleMarker([s.lat, s.lon], { radius: r, color: '#fff', weight: 1.4, fillColor: '#B0362A', fillOpacity: s.approx ? 0.78 : 0.95 }).addTo(map);
        m.bindTooltip('<b>' + esc(s.name) + '</b><br>청원 ' + s.n + '건 · ' + esc(s.y0 === s.y1 ? s.y0 : s.y0 + '–' + s.y1), { direction: 'top', offset: [0, -r], className: 'sd-tip' });
        m.on('click', function () { location.href = el.dataset.graph + '?id=' + encodeURIComponent(s.id); });
      });
      var acts = list.reduce(function (t, s) { return t + s.n; }, 0);
      document.getElementById('sd-stats').innerHTML =
        '<div><dt>서원·사우</dt><dd>' + list.length + '</dd></div><div><dt>청원</dt><dd>' + acts + '</dd></div><div><dt>기간</dt><dd>1642–1742</dd></div>';
    });
});
