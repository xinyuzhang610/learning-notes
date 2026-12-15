/* 手账打卡：今日记录 + 近 14 天热力格 + 连续天数 */
(function () {
  'use strict';
  const KEY = 'notes.checkin';
  const TODAY = (function () {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  })();

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { } }
  function fmt(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function rec() {
    const m = load();
    return m[TODAY] || { q: 0, min: 0, oral: false, proj: false, memo: '' };
  }
  function write(patch) {
    const m = load();
    const cur = m[TODAY] || { q: 0, min: 0, oral: false, proj: false, memo: '' };
    Object.assign(cur, patch);
    m[TODAY] = cur; save(m); render();
    const tip = document.getElementById('saveTip');
    if (tip) { tip.textContent = '已保存 ✓'; setTimeout(function () { tip.textContent = '自动保存到本机浏览器'; }, 1200); }
  }
  function active(r) { return !!(r && ((r.q || 0) > 0 || (r.min || 0) > 0 || r.oral || r.proj || (r.memo || '').trim())); }

  function streak() {
    const m = load();
    let n = 0; const d = new Date();
    for (;;) {
      const k = fmt(d);
      if (active(m[k])) { n++; d.setDate(d.getDate() - 1); } else break;
      if (n > 400) break;
    }
    // 今天还没打卡时，允许从昨天开始算连续
    if (n === 0) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      let k = fmt(y);
      if (active(m[k])) { n = 1; y.setDate(y.getDate() - 1); while (active(m[fmt(y)])) { n++; y.setDate(y.getDate() - 1); } }
    }
    return n;
  }

  function render() {
    const m = load();
    const r = rec();
    document.getElementById('todayLabel').textContent = TODAY + ' · 自动保存';
    document.getElementById('qNum').textContent = r.q || 0;
    document.getElementById('minNum').textContent = r.min || 0;
    document.getElementById('ciOral').checked = !!r.oral;
    document.getElementById('ciProj').checked = !!r.proj;
    const memo = document.getElementById('ciMemo');
    if (document.activeElement !== memo) memo.value = r.memo || '';

    const st = streak();
    document.getElementById('streakTag').textContent = '连续打卡 ' + st + ' 天';
    let totalQ = 0, totalMin = 0, days = 0;
    Object.keys(m).forEach(function (k) { const x = m[k]; totalQ += x.q || 0; totalMin += x.min || 0; if (active(x)) days++; });

    // 近 14 天
    let grid = '';
    const today = new Date(TODAY + 'T00:00:00');
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const k = fmt(d);
      const x = m[k] || { q: 0, min: 0, oral: false, proj: false };
      const score = (x.q || 0) + (x.min || 0) / 30 + (x.oral ? 1 : 0) + (x.proj ? 1 : 0);
      const lv = score <= 0 ? 0 : score < 2 ? 1 : score < 4 ? 2 : score < 7 ? 3 : 4;
      grid += '<div class="ci-cell l' + lv + (k === TODAY ? ' today' : '') + '" title="' + k + '">' +
        '<span class="d">' + (d.getMonth() + 1) + '/' + d.getDate() + '</span><span class="q">' + (x.q || 0) + '</span></div>';
    }
    document.getElementById('grid').innerHTML = grid;

    document.getElementById('ciStats').innerHTML =
      '<span><b>' + st + '</b> 天连续</span>' +
      '<span>累计刷题 <b>' + totalQ + '</b> 题</span>' +
      '<span>累计学习 <b>' + Math.round(totalMin / 60 * 10) / 10 + '</b> 小时</span>' +
      '<span>打卡 <b>' + days + '</b> 天</span>';

    // 本月明细
    const ym = TODAY.slice(0, 7);
    const keys = Object.keys(m).filter(function (k) { return k.indexOf(ym) === 0; }).sort().reverse();
    if (!keys.length) {
      document.getElementById('monthList').innerHTML = '<div class="empty">本月还没有记录，从上面的「今日打卡」开始。</div>';
    } else {
      document.getElementById('monthList').innerHTML = '<div class="card" style="padding:6px 18px">' + keys.map(function (k) {
        const x = m[k];
        return '<div class="ci-row" style="border-bottom:1px dashed var(--line)"><b style="flex:0 0 92px">' + k.slice(5) + '</b>' +
          '<span style="flex:0 0 150px">刷题 ' + (x.q || 0) + ' 题 · ' + (x.min || 0) + ' 分钟</span>' +
          '<span style="font-size:13px;color:var(--muted)">' + (x.oral ? '口语 ✓ ' : '') + (x.proj ? '项目 ✓ ' : '') + (x.memo ? '· ' + esc(x.memo) : '') + '</span></div>';
      }).join('') + '</div>';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.ci-ctrl button[data-q]').forEach(function (b) {
      b.addEventListener('click', function () { const cur = rec(); write({ q: Math.max(0, (cur.q || 0) + Number(b.getAttribute('data-q'))) }); });
    });
    document.querySelectorAll('.ci-ctrl button[data-m]').forEach(function (b) {
      b.addEventListener('click', function () { const cur = rec(); write({ min: Math.max(0, (cur.min || 0) + Number(b.getAttribute('data-m'))) }); });
    });
    document.getElementById('ciOral').addEventListener('change', function (e) { write({ oral: e.target.checked }); });
    document.getElementById('ciProj').addEventListener('change', function (e) { write({ proj: e.target.checked }); });
    document.getElementById('ciMemo').addEventListener('input', function (e) { write({ memo: e.target.value }); });
    render();
  });
})();
