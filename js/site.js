'use strict';

let toastTimer;
function announce(message) {
  const box = document.getElementById('toast');
  box.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.textContent = ''; }, 2200);
}

(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.switch-mode');
  const media = matchMedia('(prefers-color-scheme: dark)');
  const thread = document.getElementById('comment-thread');
  function syncCommentTheme() {
    thread?.querySelector('.utterances-frame')?.contentWindow?.postMessage({
      type: 'set-theme', theme: root.dataset.mode === 'dark' ? 'github-dark' : 'github-light'
    }, 'https://utteranc.es');
  }
  // A change during the lazy load can arrive before the frame is listening.
  thread?.addEventListener('load', event => {
    if (event.target.matches('.utterances-frame')) syncCommentTheme();
  }, true);
  function setMode(mode) {
    root.dataset.mode = mode;
    // A saved or manually selected theme can differ from the OS preference.
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.media = meta.dataset.mode === mode ? 'all' : 'not all';
    }
    syncCommentTheme();
    toggle.title = mode === 'dark' ? '切换到白天' : '切换到夜晚';
    toggle.setAttribute('aria-label', toggle.title);
  }
  setMode(root.dataset.mode);
  toggle.addEventListener('click', () => {
    setMode(root.dataset.mode === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('color-mode', root.dataset.mode); } catch {}
  });
  media.addEventListener('change', event => {
    try { if (localStorage.getItem('color-mode')) return; } catch {}
    setMode(event.matches ? 'dark' : 'light');
  });

  // Warm at most two same-site articles, only after the pointer or keyboard
  // settles on a link. No speculative execution, comments or third-party URLs.
  const connection = navigator.connection;
  if (location.protocol.startsWith('http') && !connection?.saveData && !/2g/.test(connection?.effectiveType)) {
    const assets = document.currentScript.dataset;
    const requested = new Set();
    let remaining = 2;
    function warm(url) {
      if (!url || requested.has(url)) return;
      requested.add(url);
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = url;
      document.head.append(hint);
    }
    for (const link of document.querySelectorAll('.story a, .archive-line, .neighbors a')) {
      let timer;
      function hover(event) {
        if (!remaining || requested.has(link.href) || link.origin !== location.origin || link.search ||
            (event.pointerType && event.pointerType !== 'mouse')) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (!remaining || requested.has(link.href) || document.hidden) return;
          remaining--;
          warm(link.href);
          if (document.getElementById('home-style')) warm(assets.style);
          if (!document.querySelector('.reader')) warm(assets.readingJs);
          if (link.hasAttribute('data-quiz')) warm(assets.quizJs);
        }, 160);
      }
      link.addEventListener('pointerenter', hover);
      link.addEventListener('pointerleave', () => clearTimeout(timer));
      link.addEventListener('focus', hover);
      link.addEventListener('blur', () => clearTimeout(timer));
    }
  }

  const menu = document.querySelector('.menu-trigger');
  const navbar = menu.closest('.nav-bar');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    navbar.classList.toggle('menu-open', open);
  }
  menu.addEventListener('click', () => {
    const opening = !navbar.classList.contains('menu-open');
    setOpen(opening);
    if (opening) navbar.querySelector('#nav-links a').focus({preventScroll: true});
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  navbar.addEventListener('focusout', event => {
    // WebKit blurs the first link with no next focus before a tap becomes a click.
    // Only close on a known focus transfer. The click handler covers taps.
    if (event.relatedTarget && !navbar.contains(event.relatedTarget)) setOpen(false);
  });

  const models = document.querySelectorAll('[data-model-filter]');
  for (const button of models) {
    button.addEventListener('click', () => {
      const model = button.dataset.modelFilter;
      for (const option of models) option.setAttribute('aria-pressed', String(option === button));
      for (const work of document.querySelectorAll('.gallery .work-link')) {
        work.hidden = !!model && work.dataset.model !== model;
      }
    });
  }

  const dialog = document.getElementById('search');
  const input = dialog.querySelector('input');
  const list = dialog.querySelector('#matches');
  const quick = Array.from(dialog.querySelector('template').content.querySelectorAll('a'), link => ({
    title: link.textContent, path: link.href, group: link.dataset.group, target: link.target,
    summary: link.dataset.detail || '', tags: link.dataset.model
      ? [link.dataset.group, 'AI Demo', link.hostname, link.dataset.model.replace(/\s/g, '')] : [link.dataset.group]
  }));
  const normalize = text => text.normalize('NFKC').toLowerCase();
  let articles = window.offlineArticles;
  let index;
  let loading = false;
  let options = [];
  let selected = -1;
  let scrolled = false;
  const recent = new Map();

  // Index the full text once, on first use. Keep the original for punctuation in excerpts.
  function prepare(entry) {
    const summary = (entry.summary || '').trim();
    const body = entry.content || '';
    return {
      entry, summary, body, summaryText: normalize(summary),
      title: normalize(entry.title), content: normalize(body),
      meta: normalize([entry.topic, summary, ...(entry.tags || [])].join(' '))
    };
  }

  function highlight(node, text, words) {
    if (!words.length) {
      node.textContent = text;
      return;
    }
    // Keep original punctuation in the result, including the ellipses around excerpts.
    const source = text.toLowerCase();
    if (source.length !== text.length) text = source;
    let cursor = 0;
    while (cursor < text.length) {
      let at = -1, length = 0;
      for (const word of words) {
        const start = source.indexOf(word, cursor);
        if (start < 0) continue;
        if (at < 0 || start < at || (start === at && length < word.length)) {
          at = start;
          length = word.length;
        }
      }
      if (at < 0) {
        node.append(text.slice(cursor));
        return;
      }
      if (at > cursor) node.append(text.slice(cursor, at));
      const mark = document.createElement('mark');
      mark.textContent = text.slice(at, at + length);
      node.append(mark);
      cursor = at + length;
    }
  }

  function excerpt(record, words) {
    const {title, summary, summaryText, body, content} = record;
    const first = words.find(word => !title.includes(word) && !summaryText.includes(word) && content.includes(word));
    if (!first) return summary;
    const at = content.indexOf(first);
    const start = Math.max(0, at - 16);
    const end = at + first.length + 30;
    const source = body.length === content.length ? body : body.normalize('NFKC');
    return (start ? '…' : '') + source.slice(start, end) + (end < source.length ? '…' : '');
  }

  function select(position, scroll = true) {
    if (!options.length) return;
    const next = (position + options.length) % options.length;
    if (selected === next) return;
    options[selected]?.setAttribute('aria-selected', 'false');
    selected = next;
    const row = options[selected];
    row.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', row.id);
    if (scroll) row.scrollIntoView({block: 'nearest'});
  }

  function resultsFor(query) {
    // Backspacing and re-opening search can reuse recent rows, including their highlights.
    if (recent.has(query)) return recent.get(query);
    index ??= [...(articles || []), ...quick].map(prepare);
    const words = query.split(' ').filter(Boolean);
    const results = [];
    outer: for (const record of index) {
      let rank = 0;
      for (const word of words) {
        if (record.title.includes(word)) rank += 5;
        else if (record.meta.includes(word)) rank += 2;
        else if (record.content.includes(word)) rank += 1;
        else continue outer;
      }
      results.push({record, rank});
    }
    const rows = results.sort((a, b) => b.rank - a.rank).map(({record}, position) => {
      const {entry} = record;
      const link = document.createElement('a');
      link.setAttribute('role', 'option');
      link.setAttribute('aria-selected', 'false');
      link.tabIndex = -1;
      link.id = 'match-' + position;
      link.href = entry.path;
      if (entry.target === '_blank') {
        link.target = '_blank';
        link.rel = 'noopener';
      }
      const title = document.createElement('span');
      highlight(title, entry.title, words);
      const snippet = words.length && excerpt(record, words);
      if (snippet) {
        const preview = document.createElement('em');
        highlight(preview, snippet, words);
        title.append(preview);
      }
      const group = document.createElement('small');
      group.textContent = entry.group || entry.topic || '文章';
      link.append(title, group);
      return link;
    });
    if (rows.length && rows.length <= 40) {
      if (recent.size >= 32) recent.delete(recent.keys().next().value);
      recent.set(query, rows);
    }
    return rows;
  }

  function render() {
    const next = resultsFor(normalize(input.value.trim()).replace(/\s+/g, ' '));
    options[selected]?.setAttribute('aria-selected', 'false');
    selected = -1;
    options = next;
    list.replaceChildren(...options);
    if (!articles || !options.length) {
      const info = document.createElement('p');
      info.className = 'search-message';
      info.textContent = loading ? '正在读取文章…' : !articles ?
        '文章索引暂时无法读取，可以先浏览项目和归档。' : '没有找到匹配内容，试试 Kotlin 或 Android。';
      list.prepend(info);
    }
    if (scrolled) list.scrollTop = 0;
    scrolled = false;
    if (options.length) select(0, false);
    else input.removeAttribute('aria-activedescendant');
  }

  list.addEventListener('scroll', () => { scrolled = list.scrollTop > 0; }, {passive: true});
  list.addEventListener('pointermove', event => {
    const row = event.target.closest('a');
    if (row && row !== options[selected]) select(options.indexOf(row), false);
  });

  async function openSearch() {
    setOpen(false);
    dialog.showModal();
    input.value = '';
    input.focus();
    if (articles || loading) return render();
    loading = true;
    render();
    try {
      const response = await fetch(dialog.dataset.url);
      if (!response.ok) throw new Error('Search unavailable');
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Invalid index');
      articles = data;
      index = undefined;
      recent.clear();
    } catch {
      articles = null;
    } finally {
      loading = false;
      if (dialog.open) render();
    }
  }

  document.querySelectorAll('[data-search]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return;
      event.preventDefault();
      openSearch();
    });
  });
  dialog.querySelector('.close-search').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  list.addEventListener('click', event => { if (event.target.closest('a')) dialog.close(); });
  input.addEventListener('input', event => {
    if (!event.isComposing) render();
  });
  input.addEventListener('compositionend', render);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(selected + (event.key === 'ArrowUp' ? -1 : 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      list.querySelector('[aria-selected="true"]')?.click();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && navbar.classList.contains('menu-open')) {
      setOpen(false);
      menu.focus();
    }
    const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    const slash = event.key === '/' && !event.target.closest('input,textarea,[contenteditable]');
    if ((shortcut || slash) && dialog.showModal) {
      event.preventDefault();
      dialog.open ? dialog.close() : openSearch();
    }
  });
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
    const trigger = document.querySelector('.search-trigger');
    trigger.querySelector('kbd').textContent = 'Ctrl K';
    trigger.setAttribute('aria-label', '搜索 Ctrl K，查找文章、作品、项目和 Demo');
  }
  if (dialog.hasAttribute('data-autostart') && dialog.showModal) openSearch();
})();
