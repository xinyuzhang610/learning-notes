/* 学习笔记 · 手写风交互：项目筛选 / 搜索 / 掌握度 / 随机复习 / rough.js 手绘下划线 */
(function () {
  'use strict';
  const N = window.NOTES || { projects: [], notes: [] };
  const STORE = 'notes.mastery';
  const LEVELS = ['未学', '在学', '已掌握'];

  let state = { proj: 'all', q: '', reviewId: null };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function getMastery() {
    try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; }
  }
  function setMastery(id, v) {
    const m = getMastery();
    m[id] = v;
    try { localStorage.setItem(STORE, JSON.stringify(m)); } catch (e) { }
  }
  function level(id) { return getMastery()[id] || 0; }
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

  function render() {
    renderTabs();
    const root = document.getElementById('notesRoot');
    const q = state.q.toLowerCase();
    const notes = N.notes.filter(match);
    const all = N.notes;
    const m = getMastery();
    let learned = 0, studying = 0;
    all.forEach(function (n) { const v = m[n.id] || 0; if (v === 2) learned++; else if (v === 1) studying++; });
    document.getElementById('statLine').textContent = '共 ' + all.length + ' 条 · 已掌握 ' + learned + ' · 在学 ' + studying + ' · 未学 ' + (all.length - learned - studying);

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
          return '<article class="note' + (lv === 2 ? ' done' : '') + '" data-id="' + esc(n.id) + '">' +
            '<div class="note-head"><h3 class="note-title">' + esc(n.title) + '</h3>' +
            '<span class="note-date">' + esc(n.date || '') + '</span></div>' +
            listItems(n.learned, 'lab-learn') + listItems(n.pitfall, 'lab-pit') + listItems(n.next, 'lab-next') +
            masteryHTML(n.id) + '</article>';
        }).join('') + '</div></section>';
    });
    root.innerHTML = html;
    bindMastery(root);
  }

  function bindReview() {
    const btn = document.getElementById('btnReview');
    if (btn) btn.addEventListener('click', function () {
      const pool = N.notes.filter(function (n) { return level(n.id) < 2; });
      const src = pool.length ? pool : N.notes;
      const pick = src[Math.floor(Math.random() * src.length)];
      state.reviewId = pick.id;
      renderReview(pick);
    });
  }

  function renderReview(n) {
    const box = document.getElementById('reviewBox');
    if (!box || !n) return;
    box.innerHTML = '<div class="review"><button class="rv-close" title="关闭">×</button>' +
      '<div class="rv-lab">随机复习 · ' + esc(projectById(n.project).name) + '</div>' +
      '<div class="rv-title">' + esc(n.title) + '</div>' +
      (n.learned || []).slice(0, 3).map(function (x) { return '<div>· ' + esc(x) + '</div>'; }).join('') +
      masteryHTML(n.id) + '</div>';
    box.querySelector('.rv-close').addEventListener('click', function () { box.innerHTML = ''; state.reviewId = null; });
    bindMastery(box);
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
