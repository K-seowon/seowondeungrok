/* 서원·인물 검색 + 자연어 질문
 * 이름이면 그 서원의 청원 이야기·인물의 청원 그래프로 바로 가고,
 * 질문(띄어쓰기가 있는 문장이나 물음표로 끝나는 말)이면 AskArchive 모듈(POST {사이트}/ask-archive)에 물어
 * 오른쪽 패널에 답·결과 표·스파클을 보여 준다. 띄어쓰기 없는 짧은 말은 AI에 보내지 않고 이름 후보를 보여 준다. */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.querySelector('.sd-search');
  if (!form) return;
  var input = form.querySelector('input'), dl = form.querySelector('datalist'), list = [];
  var EXAMPLES = [
    '송시열을 추가배향해 달라는 청원은 언제 어느 서원에서 있었어?',
    '1694년에 올라온 사액 요청 사건은?',
    '사액 요청이 허가된 서원은?'
  ];
  input.placeholder = '서원·인물 이름이나 궁금한 것을 물어보세요';
  input.setAttribute('aria-label', '서원·인물 이름 또는 질문');
  input.removeAttribute('list');
  input.setAttribute('maxlength', '300');
  if (dl) dl.remove();
  var askUrl = form.dataset.ask || form.dataset.graph.replace(/\/page\/[^\/]*$/, '') + '/ask-archive';
  var norm = function (s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); };
  var base = function (s) { return String(s || '').replace(/\s*\(.*$/, ''); };
  var hanja = function (s) { var m = String(s || '').match(/\(([^,)]+)/); return m ? m[1] : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var personList = form.dataset.people || form.dataset.list.replace(/seowon-list\.json/, 'person-list.json');
  function load(u) { return fetch(u,{cache:'no-cache'}).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }); }
  Promise.all([load(form.dataset.list), load(personList)]).then(function (res) {
    var sw = res[0].map(function (s) { return { id: s.id, kind: 'seowon', name: s.name, sub: s.loc || '', loc: s.loc || '' }; });
    var pp = res[1].map(function (p) { return { id: p.id, kind: 'person', name: p.name, sub: '인물 · 서원 ' + p.s + '곳 · 청원 ' + p.n + '건', loc: '' }; });
    list = sw.concat(pp);
  });
  function exact(q) {
    q = norm(q); if (!q) return null;
    return list.filter(function (s) { return norm(s.name) === q || norm(base(s.name)) === q || norm(hanja(s.name)) === q; })[0] || null;
  }
  function suggest(q) {
    q = norm(q); if (!q) return [];
    return list.filter(function (s) { return norm(s.name).indexOf(q) >= 0 || norm(s.loc).indexOf(q) >= 0; }).slice(0, 6);
  }
  function isQuestion(v) { return /\s/.test(v) || /[?？]$/.test(v) || v.length > 12; }
  function go(s) { location.href = form.dataset.graph + '?id=' + encodeURIComponent(s.id); }

  /* 검색창 아래 목록: 비어 있으면 예시 질문, 입력 중이면 이름 후보 + 질문으로 물어보기 */
  var drop = document.createElement('div');
  drop.className = 'sd-drop'; drop.id = 'sd-drop'; drop.setAttribute('role', 'listbox');
  form.appendChild(drop);
  input.setAttribute('aria-controls', 'sd-drop');
  var acts = [], cur = -1;
  function render(title) {
    var v = input.value.trim(), h = '';
    acts = [];
    if (!v) {
      h += '<h4>이렇게 물어보세요</h4>';
      EXAMPLES.forEach(function (q) { acts.push(function () { input.value = q; ask(q); }); h += '<button type="button" role="option">' + esc(q) + '</button>'; });
    } else {
      var s = suggest(v);
      if (s.length) {
        h += '<h4>' + esc(title || '이름으로 바로 가기') + '</h4>';
        s.forEach(function (x) { acts.push(function () { go(x); }); h += '<button type="button" role="option">' + esc(x.name) + '<small>' + esc(x.kind === 'seowon' ? '서원 · ' + x.sub : x.sub) + '</small></button>'; });
      }
      acts.push(function () { ask(v); });
      h += '<h4>질문으로 물어보기</h4><button type="button" role="option" class="sd-ask-opt"><b>물어보기</b> “' + esc(v) + '”<small>Claude가 질문을 스파클로 바꿔 서원등록 데이터에서 찾습니다</small></button>';
    }
    drop.innerHTML = h; drop.classList.add('on'); cur = -1;
    Array.prototype.forEach.call(drop.querySelectorAll('button'), function (b, i) {
      b.addEventListener('mousedown', function (e) { e.preventDefault(); acts[i](); });
    });
  }
  function close() { drop.classList.remove('on'); }
  input.addEventListener('focus', function () { render(); });
  input.addEventListener('input', function () { render(); });
  input.addEventListener('blur', function () { setTimeout(close, 120); });
  input.addEventListener('keydown', function (e) {
    var bs = drop.querySelectorAll('button'); if (!drop.classList.contains('on') || !bs.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length;
      Array.prototype.forEach.call(bs, function (b, i) { b.classList.toggle('act', i === cur); });
    } else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); acts[cur](); }
    else if (e.key === 'Escape') close();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim(); if (!v) return;
    var s = exact(v); if (s) return go(s);
    if (!isQuestion(v)) {
      var c = suggest(v);
      if (c.length === 1) return go(c[0]);
      if (c.length > 1) return render('이름 후보가 여러 개입니다. 하나를 고르세요');
    }
    ask(v);
  });

  /* 오른쪽 결과 패널 */
  var panel = document.createElement('aside');
  panel.className = 'sd-ask'; panel.setAttribute('aria-label', '질문 결과'); panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = '<div class="sd-ask-hd"><h2><span>물어보기</span>질문 결과</h2><button type="button" aria-label="닫기">×</button></div><div class="sd-ask-bd" aria-live="polite"></div>';
  document.body.appendChild(panel);
  var bd = panel.querySelector('.sd-ask-bd');
  function hide() { panel.classList.remove('on'); panel.setAttribute('aria-hidden', 'true'); }
  panel.querySelector('.sd-ask-hd button').addEventListener('click', function () { hide(); input.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('on')) hide(); });

  var run = 0, timers = [];
  function ask(q) {
    close(); input.blur();
    var my = ++run;
    timers.forEach(clearTimeout); timers = [];
    var top = form.closest('.sd-top'); panel.style.top = (top ? top.getBoundingClientRect().bottom : 0) + 'px';
    panel.classList.add('on'); panel.setAttribute('aria-hidden', 'false');
    var steps = ['질문 이해하기', '스파클 질의문 만들기 (Claude)', '서원등록 데이터에서 찾기'];
    bd.innerHTML = '<p class="sd-ask-q">' + esc(q) + '</p><ul class="sd-ask-steps">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul><div class="sd-ask-res"></div>';
    var lis = bd.querySelectorAll('.sd-ask-steps li');
    function step(i) { Array.prototype.forEach.call(lis, function (l, j) { l.className = j < i ? 'done' : j === i ? 'run' : ''; }); }
    step(0);
    timers.push(setTimeout(function () { if (my === run) step(1); }, 1500));
    timers.push(setTimeout(function () { if (my === run) step(2); }, 9000));
    fetch(askUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ question: q }) })
      .then(function (r) { return r.json().catch(function () { return { status: 'error', error: '응답을 읽을 수 없습니다(HTTP ' + r.status + ').' }; }); })
      .catch(function () { return { status: 'error', error: '서버에 연결할 수 없습니다.' }; })
      .then(function (d) { if (my !== run) return; timers.forEach(clearTimeout); step(3); show(d); });
  }
  function cell(c, links) {
    if (!c) return '';
    if (c.type === 'uri') {
      var l = links && links[c.value];
      return l ? '<a href="' + esc(l.url) + '">' + esc(l.title) + '</a>' : '<span class="sd-ask-uri">' + esc(c.value.replace(/^.*\//, '#')) + '</span>';
    }
    return esc(c.value);
  }
  function show(d) {
    var res = bd.querySelector('.sd-ask-res');
    if (!d || d.status === 'error') {
      res.innerHTML = '<p class="sd-ask-err">' + esc((d && d.error) || '오류가 났습니다.') + '</p>';
      return;
    }
    var rows = d.rows || [], vars = d.vars || [], links = d.links || {}, N = 10;
    // 링크로 표제가 보이는 URI 열이 있으면 같은 내용의 표제 열(…Title)은 감춘다
    var hidden = {};
    vars.forEach(function (v) { var t = v + 'Title'; if (vars.indexOf(t) >= 0 && rows.some(function (r) { return r[v] && links[r[v].value]; })) hidden[t] = 1; });
    var cols = vars.filter(function (v) { return !hidden[v]; });
    var tr = function (r) { return '<tr>' + cols.map(function (v) { return '<td>' + cell(r[v], links) + '</td>'; }).join('') + '</tr>'; };
    var h = '<p class="sd-ask-ans">' + esc(d.answer) + '</p>';
    if (d.status === 'ok' && rows.length) {
      h += '<p class="sd-ask-meta">결과 ' + rows.length + '행' + (rows.length >= 50 ? ' (최대 50행까지 보여 줍니다)' : '') + '</p>'
        + '<div class="sd-ask-tw"><table><thead><tr>' + cols.map(function (v) { return '<th>' + esc(v) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.slice(0, N).map(tr).join('') + '</tbody></table></div>'
        + (rows.length > N ? '<button type="button" class="sd-ask-more">' + rows.length + '행 모두 보기</button>' : '');
    } else {
      h += '<div class="sd-ask-chips">' + EXAMPLES.map(function (q) { return '<button type="button">' + esc(q) + '</button>'; }).join('') + '</div>';
    }
    if (d.sparql) h += '<details class="sd-ask-sparql"><summary>스파클 보기 <small>Claude가 만들고 검사기를 통과한 질의문</small></summary><pre></pre><button type="button" class="sd-ask-copy">질의문 복사</button></details>';
    res.innerHTML = h;
    if (d.sparql) res.querySelector('pre').textContent = d.sparql;
    var more = res.querySelector('.sd-ask-more');
    if (more) more.addEventListener('click', function () { res.querySelector('tbody').innerHTML = rows.map(tr).join(''); more.remove(); });
    var copy = res.querySelector('.sd-ask-copy');
    if (copy) copy.addEventListener('click', function () {
      navigator.clipboard.writeText(d.sparql).then(function () { copy.textContent = '복사했습니다'; }, function () { copy.textContent = '복사가 막혀 있습니다'; });
    });
    var chips = res.querySelector('.sd-ask-chips');
    if (chips) chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { input.value = b.textContent; ask(b.textContent); } });
  }
});
