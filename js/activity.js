'use strict';

(() => {
  const chart = document.getElementById('activity');
  const legend = document.getElementById('date-count');
  const initial = legend.textContent;
  const counts = chart.dataset.counts.split(',').map(Number);
  const jan = Date.UTC(Number(chart.dataset.year), 0);
  const offset = new Date(jan).getUTCDay();
  const weeks = Math.ceil((counts.length + offset) / 7);
  chart.style.setProperty('--weeks', Math.max(weeks, 26));
  const cells = counts.map((count, i) => {
    const date = new Date(jan + i * 86400000);
    const column = 1 + Math.floor((i + offset) / 7);
    if (date.getUTCDate() === 1 && weeks - column >= 1) {
      const month = document.createElement('span');
      month.style.gridArea = '1 / ' + column;
      month.textContent = date.getUTCMonth() + 1 + ' 月';
      chart.append(month);
    }
    const cell = document.createElement('i');
    cell.style.gridArea = (2 + (i + offset) % 7) + ' / ' + column;
    cell.dataset.day = i;
    cell.dataset.shade = count === 0 ? 0 : count < 5 ? 1 : count < 10 ? 2 : count < 20 ? 3 : 4;
    cell.dataset.label = date.toISOString().slice(0,10) + '　' + count + ' 次贡献';
    chart.append(cell);
    return cell;
  });
  const viewport = chart.parentElement;
  viewport.scrollLeft = viewport.scrollWidth;
  // Do not let the end of an offscreen month label hang over the edge on phones.
  const monthObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.style.opacity = entry.intersectionRatio > .96 ? '1' : '0';
  }, {root: viewport, threshold: [.96, 1]});
  chart.querySelectorAll('span').forEach(month => monthObserver.observe(month));
  let index = cells.length - 1;
  chart.setAttribute('aria-valuetext', cells[index].dataset.label);
  function show(i, scroll) {
    const next = Math.min(Math.max(0, i), cells.length - 1);
    if (next === index && cells[index].classList.contains('current')) {
      if (scroll) cells[index].scrollIntoView({block: 'nearest', inline: 'nearest'});
      return;
    }
    cells[index].classList.remove('current');
    index = next;
    const cell = cells[index];
    cell.classList.add('current');
    legend.textContent = cell.dataset.label;
    chart.setAttribute('aria-valuenow', index + 1);
    chart.setAttribute('aria-valuetext', cell.dataset.label);
    if (scroll) cell.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }
  function clear() {
    cells[index].classList.remove('current');
    legend.textContent = initial;
  }
  const steps = {ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7, Home: -366, End: 366};
  chart.addEventListener('keydown', e => {
    if (!Object.hasOwn(steps, e.key)) return;
    e.preventDefault();
    show(index + steps[e.key], true);
  });
  chart.addEventListener('focus', () => show(index, true));
  chart.addEventListener('blur', clear);
  function inspect(e) {
    if (e.target.dataset.day !== undefined) show(Number(e.target.dataset.day));
  }
  chart.addEventListener('pointermove', inspect);
  chart.addEventListener('pointerdown', inspect);
  chart.addEventListener('click', inspect);
  chart.addEventListener('pointerleave', () => { if (document.activeElement !== chart) clear(); });
})();
