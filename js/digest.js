'use strict';

(() => {
  const subscribe = document.querySelector('.digest-subscribe');
  const panel = document.getElementById('digest-rss');
  if (!panel) return;
  const address = panel.querySelector('input');

  function showSubscription(open) {
    panel.hidden = !open;
    subscribe.setAttribute('aria-expanded', String(open));
  }
  subscribe.addEventListener('click', () => showSubscription(panel.hidden));
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      showSubscription(false);
      subscribe.focus();
    }
  });
  panel.querySelector('button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.value);
      announce('已复制订阅地址');
    } catch {
      address.focus();
      address.select();
      announce('请手动复制选中的订阅地址');
    }
  });
})();

(() => {
  const search = document.querySelector('.digest-find input');
  const topics = document.querySelector('.digest-topic select');
  const empty = document.querySelector('.digest-empty');
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[.\s-]+/g, '');
  const entries = Array.from(document.querySelectorAll('.edition'), row => ({
    row, text: normalize(row.textContent + row.dataset.headings),
    tags: Array.from(row.querySelectorAll('[data-topic]'), link => link.dataset.topic)
  }));

  function filter() {
    const query = normalize(search.value);
    let count = 0;
    for (const {row, text, tags} of entries) {
      row.hidden = !text.includes(query) || (topics.value !== '' && !tags.includes(topics.value));
      if (!row.hidden) count++;
    }
    empty.hidden = count !== 0;
    const url = new URL(location.href);
    for (const [key, value] of [['q', search.value.trim()], ['tag', topics.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href && location.protocol !== 'file:') history.replaceState(null, '', url);
  }

  const params = new URLSearchParams(location.search);
  search.value = params.get('q') || '';
  topics.value = params.get('tag') || '';
  if (topics.selectedIndex < 0) topics.selectedIndex = 0;
  search.addEventListener('input', filter);
  topics.addEventListener('change', filter);
  empty.querySelector('button').addEventListener('click', () => {
    search.value = topics.value = '';
    filter();
    search.focus();
  });
  filter();
})();
