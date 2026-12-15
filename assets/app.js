/* 学习笔记 · 手写风交互：项目筛选 / 搜索 / 掌握度 / 间隔复习(SRS) / 随机复习 / rough.js 手绘下划线 */
(function () {
  'use strict';
  const N = window.NOTES || { projects: [], notes: [] };
  const STORE = 'notes.mastery';
  const SRS_KEY = 'notes.srs';
  const LEVELS = ['未学', '在学', '已掌握'];
  const INTERVALS = [1, 3, 7, 15, 30, 60]; // 天

  let state = { proj: 'all', q: '', reviewId: null, reviewMode: null, reviewShow: false };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDays(days) {
    const d = new Date(); d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function shortDate(s) {
    const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? m[1] + '-' + m[2] : (s || '');
  }

  function getMastery() { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; } }
  function setMastery(id, v) { const m = getMastery(); m[id] = v; try { localStorage.setItem(STORE, JSON.stringify(m)); } catch (e) { } }
  function level(id) { return getMastery()[id] || 0; }

  // ---- 间隔复习（借鉴 Anki / FSRS 的思路，简化为固定间隔）----
  function getSRS() { try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function setSRS(m) { try { localStorage.setItem(SRS_KEY, JSON.stringify(m)); } catch (e) { } }
  function srsOf(id) {
    const s = getSRS()[id];
    if (!s) return { due: todayStr(), rep: 0, last: null };
    return s;
  }
  function isDue(id) { return (srsOf(id).due || todayStr()) <= todayStr(); }
  function dueIds() { return N.notes.filter(function (n) { return isDue(n.id); }).map(function (n) { return n.id; }); }
  function scheduleReview(id, ok) {
    const m = getSRS();
    const cur = srsOf(id);
    let rep = cur.rep || 0;
    if (ok) {
      rep = Math.min(rep + 1, INTERVALS.length - 1);
      const interval = INTERVALS[Math.min(rep, INTERVALS.length - 1)];
      m[id] = { due: addDays(interval), rep: rep, last: todayStr() };
    } else {
      m[id] = { due: addDays(1), rep: 0, last: todayStr() };
    }
    setSRS(m);
    return m[id];
  }
  function projectById(id) { return N.projects.find(function (p) { return p.id === id; }) || { name: id, color: '#6b5b95' }; }

  function renderTabs() {
    const el = document.getElementById('projTabs');
    if (!el) return;
    const all = '<button data-p="all"' + (state.proj === 'all' ? ' class="on"' : '') + '>全部</button>';
    const ps = N.projects.map(function (p) {
      return '<button data-p="' + p.id + '"' + (state.proj === p.id ? ' class="on"' : '') + '>' + esc(p.name) + '</button>';
    }).join('');
    el.innerHTML = all + ps;
    el.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { state.proj = b.getAttribute('data-p'); render(); });
    });
  }

  function match(note) {
    if (state.proj !== 'all' && note.project !== state.proj) return false;
    if (state.q) {
      const hay = [note.title, (note.learned || []).join(' '), (note.pitfall || []).join(' '), (note.next || []).join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) < 0) return false;
    }
    return true;
  }

  function listItems(arr, cls) {
    if (!arr || !arr.length) return '';
    return '<div class="note-sec"><span class="lab ' + cls + '">' + (cls === 'lab-learn' ? '学到了什么' : cls === 'lab-pit' ? '踩了什么坑' : '下一步') + '</span>' +
      '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  }

  function masteryHTML(id) {
    const cur = level(id);
    return '<div class="mastery"><span class="tip">掌握度</span>' + LEVELS.map(function (l, i) {
      return '<button class="m-btn' + (cur === i ? ' on' : '') + '" data-m="' + i + '" data-note="' + esc(id) + '">' + l + '</button>';
    }).join('') + '</div>';
  }

  function bindMastery(root) {
    root.querySelectorAll('.m-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        setMastery(b.getAttribute('data-note'), Number(b.getAttribute('data-m')));
        render();
      });
    });
  }

  function renderBanner() {
    const b = document.getElementById('reviewBanner');
    if (!b) return;
    const due = dueIds().length;
    const srs = getSRS();
    const reviewedToday = Object.keys(srs).filter(function (k) { return srs[k].last === todayStr(); }).length;
    if (due > 0) {
      b.innerHTML = '<div class="banner"><span>📌 今日待复习 <b>' + due + '</b> 条' + (reviewedToday ? ' · 已复习 ' + reviewedToday + ' 条' : '') + '</span>' +
        '<button class="btn btn-sm" id="btnStartReview">开始复习 →</button></div>';
      b.querySelector('#btnStartReview').addEventListener('click', function () { startReview(); });
    } else {
      b.innerHTML = '<div class="banner done"><span>✅ 今天的复习完成了' + (reviewedToday ? '（已复习 ' + reviewedToday + ' 条）' : '') + ' · 明天见</span>' +
        '<button class="btn btn-sm" id="btnStartReview">再抽一条随机复习</button></div>';
      b.querySelector('#btnStartReview').addEventListener('click', randomReview);
    }
  }

  function startReview() {
    const ids = dueIds();
    if (!ids.length) { renderBanner(); return; }
    state.reviewMode = 'srs';
    state.reviewShow = false;
    state.reviewId = ids[0];
    renderReviewBox();
  }

  function randomReview() {
    const pool = N.notes.filter(function (n) { return level(n.id) < 2; });
    const src = pool.length ? pool : N.notes;
    state.reviewMode = 'random';
    state.reviewShow = true;
    state.reviewId = src[Math.floor(Math.random() * src.length)].id;
    renderReviewBox();
  }

  function renderReviewBox() {
    const box = document.getElementById('reviewBox');
    if (!box) return;
    const n = N.notes.find(function (x) { return x.id === state.reviewId; });
    if (!n) { box.innerHTML = ''; return; }
    const title = state.reviewMode === 'srs' ? '间隔复习 · ' + (isDue(n.id) ? '待复习' : '已排期') : '随机复习';
    let inner = '<div class="review"><button class="rv-close" title="关闭">×</button>' +
      '<div class="rv-lab">' + esc(title) + ' · ' + esc(projectById(n.project).name) + '</div>' +
      '<div class="rv-title">' + esc(n.title) + '</div>';
    if (!state.reviewShow) {
      inner += '<div class="rv-q">先别翻笔记：这条笔记「学到了什么 / 踩了什么坑 / 下一步」你能讲出来吗？</div>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn btn-sm" id="btnShowAnswer">显示答案</button></div>';
    } else {
      inner += listItems(n.learned, 'lab-learn') + listItems(n.pitfall, 'lab-pit') + listItems(n.next, 'lab-next');
      if (state.reviewMode === 'srs') {
        inner += '<div class="rv-actions"><span class="tip">这次记住了吗？</span>' +
          '<button class="btn btn-sm btn-ok" id="btnRemember">✓ 记得（下次间隔拉长）</button>' +
          '<button class="btn btn-sm btn-no" id="btnForget">✗ 忘了（明天再来）</button></div>';
      } else {
        inner += masteryHTML(n.id);
      }
    }
    inner += '</div>';
    box.innerHTML = inner;
    box.querySelector('.rv-close').addEventListener('click', function () { box.innerHTML = ''; state.reviewId = null; renderBanner(); });
    const show = box.querySelector('#btnShowAnswer');
    if (show) show.addEventListener('click', function () { state.reviewShow = true; renderReviewBox(); });
    const ok = box.querySelector('#btnRemember');
    if (ok) ok.addEventListener('click', function () {
      scheduleReview(n.id, true);
      setMastery(n.id, 2);
      nextInSession();
    });
    const no = box.querySelector('#btnForget');
    if (no) no.addEventListener('click', function () {
      scheduleReview(n.id, false);
      setMastery(n.id, 1);
      nextInSession();
    });
    bindMastery(box);
  }

  function nextInSession() {
    const ids = dueIds().filter(function (id) { return id !== state.reviewId; });
    if (ids.length) {
      state.reviewId = ids[0]; state.reviewShow = false;
      renderReviewBox();
    } else {
      document.getElementById('reviewBox').innerHTML = '<div class="review done"><div class="rv-lab">✅ 今天的复习完成</div><div class="rv-title">全部过完了，明天再来。</div></div>';
      state.reviewId = null;
    }
    renderBanner();
    render();
  }

  function dueText(id) {
    const s = srsOf(id);
    if (!s.last) return '未复习';
    if (isDue(id)) return '今天到期';
    return '下次 ' + shortDate(s.due);
  }

  function render() {
    renderTabs();
    const root = document.getElementById('notesRoot');
    const notes = N.notes.filter(match);
    const all = N.notes;
    const m = getMastery();
    const srs = getSRS();
    let learned = 0, studying = 0;
    all.forEach(function (n) { const v = m[n.id] || 0; if (v === 2) learned++; else if (v === 1) studying++; });
    const reviewedToday = Object.keys(srs).filter(function (k) { return srs[k].last === todayStr(); }).length;
    document.getElementById('statLine').textContent = '共 ' + all.length + ' 条 · 待复习 ' + dueIds().length + ' · 今日已复习 ' + reviewedToday + ' · 已掌握 ' + learned + ' · 在学 ' + studying;

    if (!notes.length) {
      root.innerHTML = '<div class="empty">没有匹配的笔记。换个关键词，或切回「全部」。</div>';
      return;
    }
    let html = '';
    N.projects.forEach(function (p) {
      const list = notes.filter(function (n) { return n.project === p.id; });
      if (!list.length) return;
      const cnt = N.notes.filter(function (n) { return n.project === p.id; }).length;
      html += '<section class="proj" id="proj-' + p.id + '">' +
        '<div class="proj-head"><h2>' + esc(p.name) + '</h2>' +
        '<span class="proj-tag" style="color:' + esc(p.color) + ';border-color:' + esc(p.color) + '44">' + esc(p.tag || '') + '</span>' +
        '<span class="proj-count">' + list.length + ' / ' + cnt + ' 条</span></div>' +
        '<p class="proj-intro">' + esc(p.intro || '') + '</p>' +
        '<div class="notes-grid">' + list.map(function (n) {
          const lv = level(n.id);
          const due = isDue(n.id);
          return '<article class="note' + (lv === 2 ? ' done' : '') + '" data-id="' + esc(n.id) + '">' +
            '<div class="note-head"><h3 class="note-title">' + esc(n.title) + '</h3>' +
            '<span class="note-due' + (due ? ' due' : '') + '">' + esc(dueText(n.id)) + '</span>' +
            '<span class="note-date">' + esc(n.date || '') + '</span></div>' +
            listItems(n.learned, 'lab-learn') + listItems(n.pitfall, 'lab-pit') + listItems(n.next, 'lab-next') +
            masteryHTML(n.id) + '</article>';
        }).join('') + '</div></section>';
    });
    root.innerHTML = html;
    bindMastery(root);
    renderBanner();
  }

  function bindReview() {
    const btn = document.getElementById('btnReview');
    if (btn) btn.addEventListener('click', randomReview);
  }

  // 手绘下划线（rough.js）
  function sketch() {
    if (!window.rough) return;
    const h1 = document.querySelector('h1');
    if (!h1) return;
    const r = h1.getBoundingClientRect();
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', Math.min(r.width, 560));
    svg.setAttribute('height', 26);
    svg.style.position = 'absolute';
    svg.style.left = (h1.offsetLeft - 4) + 'px';
    svg.style.top = (h1.offsetTop + r.height - 6) + 'px';
    svg.style.pointerEvents = 'none';
    svg.style.zIndex = '0';
    h1.parentElement.style.position = 'relative';
    h1.parentElement.appendChild(svg);
    const rc = rough.svg(svg);
    svg.appendChild(rc.line(4, 14, Math.min(r.width, 560) - 8, 10, {
      stroke: '#6b5b95', strokeWidth: 2.2, roughness: 1.6, bowing: 1.5, seed: 7,
    }));
  }

  function bindTemplate() {
    const tpl = N.template || {};
    const box = document.getElementById('tplBox');
    if (box) box.textContent = JSON.stringify(tpl, null, 2);
    const btn = document.getElementById('btnCopyTpl');
    if (btn) btn.addEventListener('click', function () {
      const text = JSON.stringify(tpl, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { btn.textContent = '已复制 ✓'; setTimeout(function () { btn.textContent = '复制模板'; }, 1500); }).catch(function () { });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const q = document.getElementById('q');
    if (q) q.addEventListener('input', function () { state.q = q.value.trim(); render(); });
    bindReview();
    bindTemplate();
    render();
    document.getElementById('updated').textContent = '更新于 ' + (N.updated || '');
    sketch();
  });
})();
