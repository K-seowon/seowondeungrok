/* 서원·인물 검색: 서원을 고르면 그 서원의 청원 이야기로, 인물을 고르면 그 인물의 청원 그래프로 */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.querySelector('.sd-search');
  if (!form) return;
  var input = form.querySelector('input'), dl = form.querySelector('datalist'), list = [];
  input.placeholder = '서원·인물 이름으로 찾기';
  input.setAttribute('aria-label', '서원 또는 인물 이름으로 찾기');
  var norm = function (s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); };
  var base = function (s) { return String(s || '').replace(/\s*\(.*$/, ''); };
  var hanja = function (s) { var m = String(s || '').match(/\(([^,)]+)/); return m ? m[1] : ''; };
  var personList = form.dataset.people || form.dataset.list.replace(/seowon-list\.json/, 'person-list.json');
  function load(u) { return fetch(u,{cache:'no-cache'}).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); }
  Promise.all([load(form.dataset.list), load(personList)]).then(function (res) {
    var sw = res[0].map(function (s) { return { id: s.id, kind: 'seowon', name: s.name, sub: s.loc || '', loc: s.loc || '' }; });
    var pp = res[1].map(function (p) { return { id: p.id, kind: 'person', name: p.name, sub: '인물 · 서원 ' + p.s + '곳 · 청원 ' + p.n + '건', loc: '' }; });
    list = sw.concat(pp);
    dl.innerHTML = list.map(function (s) {
      var o = document.createElement('option'); o.value = s.name; o.label = s.sub; return o.outerHTML;
    }).join('');
  });
  function find(q) {
    q = norm(q); if (!q) return null;
    var tests = [
      function (s) { return norm(s.name) === q; },
      function (s) { return norm(base(s.name)) === q || norm(hanja(s.name)) === q; },
      function (s) { return s.kind === 'seowon' && (norm(s.name).indexOf(q) >= 0 || norm(s.loc).indexOf(q) >= 0); },
      function (s) { return s.kind === 'person' && norm(s.name).indexOf(q) >= 0; }
    ];
    for (var i = 0; i < tests.length; i++) { var hit = list.filter(tests[i]); if (hit.length) return hit[0]; }
    return null;
  }
  function go(s) { location.href = form.dataset.graph + '?id=' + encodeURIComponent(s.id); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var s = find(input.value);
    if (s) go(s); else { input.setCustomValidity('찾는 서원이나 인물이 없습니다'); input.reportValidity(); setTimeout(function () { input.setCustomValidity(''); }, 1500); }
  });
  input.addEventListener('change', function () {
    var s = list.filter(function (x) { return x.name === input.value; })[0];
    if (s) go(s);
  });
});
