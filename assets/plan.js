/* 跨保计划页 */
(function () {
  'use strict';
  const P = window.PLAN || { phases: [], gap: [], facts: [], weekly: [], agent: {} };
  const STORE = 'notes.plan';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function getDone() { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; } }
  function setDone(id, on) {
    const d = getDone(); d[id] = on;
    try { localStorage.setItem(STORE, JSON.stringify(d)); } catch (e) { }
  }
  function isDone(id) { return !!getDone()[id]; }

  function render() {
    const g = P.goal || {};
    document.getElementById('goalIntro').textContent = g.intro || '';
    document.getElementById('factsBox').innerHTML = (g.facts || []).map(function (f, i) {
      return '<div class="card" style="padding:14px 18px;margin-bottom:10px"><b>' + esc(f.k) + '</b><div class="small" style="margin-top:4px">' + esc(f.v) + '</div></div>';
    }).join('');

    const gap = P.gap || [];
    document.getElementById('gapTable').innerHTML = '<thead><tr><th style="width:16%">能力项</th><th style="width:22%">现在</th><th>目标</th></tr></thead><tbody>' +
      gap.map(function (r) { return '<tr><td><b>' + esc(r.k) + '</b></td><td>' + esc(r.now) + '</td><td>' + esc(r.to || r.target || '') + '</td></tr>'; }).join('') + '</tbody>';

    document.getElementById('phasesBox').innerHTML = (P.phases || []).map(function (ph) {
      const items = (ph.tasks || []).map(function (t) {
        const on = isDone(t.id);
        return '<li class="' + (on ? 'done' : '') + '" data-id="' + esc(t.id) + '">' +
          '<input type="checkbox" ' + (on ? 'checked' : '') + '>' +
          '<div class="item-main">' + esc(t.text) + '</div></li>';
      }).join('');
      const total = (ph.tasks || []).length;
      const doneN = (ph.tasks || []).filter(function (t) { return isDone(t.id); }).length;
      return '<div class="card" style="margin-bottom:14px"><div class="proj-head"><h3 style="margin:0;font-size:19px">' + esc(ph.name) + '</h3>' +
        '<span class="proj-tag">' + esc(ph.when) + '</span><span class="proj-count">' + doneN + ' / ' + total + '</span></div>' +
        '<p class="hint" style="margin:4px 0 10px">🎯 ' + esc(ph.goal) + '</p>' +
        '<ul class="checklist">' + items + '</ul></div>';
    }).join('');

    document.querySelectorAll('.checklist li').forEach(function (li) {
      li.querySelector('input').addEventListener('change', function () {
        const id = li.getAttribute('data-id');
        setDone(id, li.querySelector('input').checked);
        li.classList.toggle('done', li.querySelector('input').checked);
        stats();
      });
    });

    document.getElementById('weeklyList').innerHTML = (P.weekly || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    const a = P.agent || {};
    document.getElementById('agentList').innerHTML = (a.items || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    document.getElementById('updated').textContent = '更新于 ' + (P.updated || '');
    stats();
  }

  function stats() {
    let total = 0, done = 0;
    (P.phases || []).forEach(function (ph) { (ph.tasks || []).forEach(function (t) { total++; if (isDone(t.id)) done++; }); });
    document.getElementById('planStat').textContent = '任务 ' + done + '/' + total;
    document.getElementById('planStatLine').textContent = '共 ' + total + ' 项任务，已完成 ' + done + ' 项 · 计划更新于 ' + (P.updated || '');
  }

  document.addEventListener('DOMContentLoaded', render);
})();
