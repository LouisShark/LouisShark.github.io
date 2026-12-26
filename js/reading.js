'use strict';

(() => {
  const prose = document.querySelector('.prose');
  const progress = document.querySelector('.reading-progress');
  const panel = document.querySelector('.toc-panel > .toc');
  const mobile = document.querySelector('.mobile-toc');
  const mobilePanel = mobile?.querySelector('.toc');
  const mobileLinks = mobilePanel?.querySelectorAll('.toc-link') || [];
  const links = Array.from(panel?.querySelectorAll('.toc-link') || []);
  const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  const canonical = document.querySelector('link[rel=canonical]').href;
  const key = 'reading:' + canonical;
  function pref(name, value) {
    try {
      if (value === undefined) return localStorage.getItem(name);
      if (value === null) localStorage.removeItem(name);
      else localStorage.setItem(name, value);
    } catch { /* Reading also works without storage. */ }
  }

  const options = document.getElementById('reader-options');
  const trigger = document.querySelector('.reader-trigger');
  const root = document.documentElement;
  const scroller = getComputedStyle(document.body).position === 'fixed' ? document.body : root;
  const scrollTarget = scroller === root ? window : scroller;
  // Use scrollport coordinates for progress, jumps and the current chapter.
  let insetTop = 0;
  const tools = document.querySelector('.reading-tools');
  const enter = document.querySelector('.reading-enter');
  const copyPage = document.querySelector('.copy-page');
  // Cached pages have a second SVG in place of the inert template.
  const check = copyPage?.querySelector('template, .icon-check');
  check?.remove();
  const exit = tools.querySelector('.reading-exit');
  const modeSwitch = options.querySelector('.reading-switch');
  const theme = document.querySelector('.switch-mode');
  const menu = document.querySelector('.menu-trigger');
  const reading = () => root.hasAttribute('data-reading');
  const settingsOpen = () => options.hidePopover && options.matches(':popover-open');

  // Reuse the article's label and book icon, with just one Aa and one popover.
  const dock = document.createElement('div');
  dock.className = 'reader-dock';
  const shortcut = enter.cloneNode(false);
  shortcut.className = 'round reading-shortcut';
  shortcut.title = enter.textContent.trim();
  shortcut.setAttribute('aria-label', shortcut.title);
  shortcut.append(enter.querySelector('.icon-book').cloneNode(true));
  trigger.before(dock);
  dock.append(shortcut, trigger, options);

  // The static links still navigate without scripts. Enhance only article sections.
  function permalink(button, hash) {
    const linkIcon = button.firstElementChild;
    let timer;
    button.addEventListener('click', async () => {
      const local = location.protocol === 'file:';
      const url = (local ? canonical : location.origin + location.pathname) + hash;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        window.prompt('请手动复制链接', url);
        return;
      }
      clearTimeout(timer);
      button.replaceChildren((check.content || check).cloneNode(true));
      button.classList.add('copied');
      button.setAttribute('aria-label', '链接已复制');
      timer = setTimeout(() => {
        button.replaceChildren(linkIcon);
        button.classList.remove('copied');
        button.setAttribute('aria-label', button.title);
      }, 1500);
      if (!local && location.href !== url) history.replaceState(history.state, '', url);
    });
  }
  if (copyPage) permalink(copyPage, '');
  for (const heading of copyPage ? headings : []) {
    if (!/^[sg]\d+$/.test(heading.id)) continue;
    heading.querySelector(':scope > .headerlink')?.remove();
    const button = copyPage.cloneNode(true);
    button.className = 'copy-section';
    button.title = '复制本节链接';
    button.setAttribute('aria-label', button.title);
    heading.append(button);
    permalink(button, '#' + heading.id);
  }

  // Preserve the reading line across changes to typography or page layout.
  function keepPlace() {
    const box = prose.getBoundingClientRect();
    // A legacy URL can target a zero-height span inside a heading. Keep that
    // heading in place even when the next paragraph intersects the reading line.
    let anchor = current >= 0 && offsets[current] >= scroller.scrollTop ? headings[current] : null;
    if (!anchor && box.top < insetTop + 98 && box.bottom > insetTop + 98) {
      for (const y of [98, 122, 146]) {
        anchor = document.elementsFromPoint(box.left + box.width / 2, insetTop + y).find(node => node.matches('.prose > *'));
        if (anchor) break;
      }
    }
    if (!anchor) return;
    const before = anchor.getBoundingClientRect().top;
    requestAnimationFrame(() => {
      // A tablet can switch from a sidebar to controls above the reading column.
      const inset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const top = before >= 0 && inset ? Math.max(before, inset + 8) : before;
      scroller.scrollBy(0, anchor.getBoundingClientRect().top - top);
      lastY = scroller.scrollTop;
      measure();
    });
  }
  options.addEventListener('change', keepPlace, true);
  options.addEventListener('reset', keepPlace, true);

  const resume = document.querySelector('.resume');
  const last = Number(pref(key));
  const range = () => Math.max(1, prose.clientHeight - scroller.clientHeight);
  if (last > .04 && last < .98 && !location.hash && range() > 300) {
    resume.hidden = false;
    const jump = resume.querySelector('.continue');
    jump.textContent = '继续上次阅读　' + Math.round(last * 100) + '% →';
    jump.addEventListener('click', () => {
      resume.hidden = true;
      scroller.scrollBy(0, prose.getBoundingClientRect().top - insetTop + range() * last - 72);
    });
    resume.querySelector('.forget').addEventListener('click', () => {
      resume.hidden = true;
      pref(key, null);
      announce('已清除这篇的阅读进度');
    });
  }

  let current = -1;
  let touched = false;
  function savePosition() {
    if (!touched || range() < 300) return;
    const ratio = (insetTop + 72 - prose.getBoundingClientRect().top) / range();
    if (ratio > .04) pref(key, ratio < .98 ? String(ratio) : null);
  }
  window.addEventListener('pagehide', savePosition);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') savePosition();
  });
  // Move only the list containing the current section. Keep the article still.
  function reveal(list, item) {
    if (!list?.clientHeight || !item) return;
    const box = list.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.top < box.top || row.bottom > box.bottom) {
      list.scrollTop += row.top - box.top - box.height / 3;
    }
  }

  function fitMobileList() {
    if (!mobile?.open || !mobile.clientHeight) return;
    const room = () => innerHeight - mobile.getBoundingClientRect().bottom - 20;
    if (room() < 160) mobile.scrollIntoView({block: 'start'});
    mobile.style.setProperty('--toc-room', Math.max(80, room()) + 'px');
    reveal(mobilePanel, mobileLinks[current]);
  }

  // Store positions relative to the scrolling content. A frame of scrolling only needs the current scroll offset.
  let start, span, end, bottom, offsets, frame;
  let lastY = scroller.scrollTop;
  function measure() {
    const y = scroller.scrollTop;
    insetTop = scroller === root ? 0 : scroller.getBoundingClientRect().top;
    start = prose.getBoundingClientRect().top - insetTop + y - 72;
    span = range();
    end = start + prose.clientHeight;
    bottom = scroller.scrollHeight - scroller.clientHeight - 1;
    offsets = headings.map(heading => heading.getBoundingClientRect().top - insetTop + y);
    updatePosition();
  }
  function updatePosition() {
    const y = scroller.scrollTop;
    const docked = !reading() && y >= start && y < end;
    dock.classList.toggle('docked', docked);
    shortcut.toggleAttribute('hidden', !docked);
    // Ignore tiny reversals in a swipe and layout changes measured by keepPlace.
    if (!mobile && Math.abs(y - lastY) >= 6) {
      dock.classList.toggle('retracted', docked && y > lastY);
      lastY = y;
    }
    const ratio = (y - start) / span;
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, ratio)) + ')';
    if (!links.length) return;

    let lo = 0, hi = offsets.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (offsets[mid] <= y + 98) lo = mid + 1;
      else hi = mid;
    }
    let active = lo - 1;
    // Very short final sections cannot reach the reading line on a tall screen.
    if (y > 0 && y >= bottom) {
      const target = document.querySelector(':target');
      const destination = target?.matches('.old-anchor') ? target.parentElement : target;
      const index = headings.indexOf(destination);
      active = index >= 0 && offsets[index] >= y ? index : headings.length - 1;
    }
    if (active === current) return;
    links[current]?.removeAttribute('aria-current');
    mobileLinks[current]?.removeAttribute('aria-current');
    current = active;
    mobile.querySelector('summary span').textContent = links[active]?.textContent || '';
    if (active >= 0) {
      links[active].setAttribute('aria-current', 'location');
      mobileLinks[active].setAttribute('aria-current', 'location');
      reveal(panel, links[active]);
      if (mobile.open) reveal(mobilePanel, mobileLinks[active]);
    }
  }
  // Move the original controls, keeping a single popover, theme and set of listeners.
  function setReading(on, source) {
    const focused = document.activeElement;
    const fromSettings = options.contains(focused) || source === modeSwitch;
    if (settingsOpen()) options.hidePopover();
    if (mobile?.open) mobile.open = false;
    if (menu.getAttribute('aria-expanded') === 'true') menu.click();
    if (source) pref('reader-mode', on ? 'on' : null);
    if (on !== reading()) keepPlace();
    root.toggleAttribute('data-reading', on);
    modeSwitch.setAttribute('aria-checked', String(on));
    if (on) tools.append(trigger, options, theme);
    else {
      dock.append(trigger, options);
      menu.before(theme);
      dock.classList.remove('retracted');
    }
    measure();
    if (!on) reveal(panel, links[current]);

    // A remote change must not steal focus from the text or a search dialog.
    if (!source && focused === document.activeElement && focused?.getClientRects().length) return;
    if (on) {
      (fromSettings ? trigger : exit).focus({preventScroll: true});
    } else {
      const button = fromSettings ? trigger : shortcut.hidden ? enter : shortcut;
      const rect = button.getBoundingClientRect();
      const target = rect.top >= 0 && rect.bottom <= innerHeight ? button : prose.closest('article');
      target.focus({preventScroll: true});
    }
  }
  function restoreReading() {
    const saved = pref('reader-mode');
    if (saved !== undefined && (saved === 'on') !== reading()) setReading(saved === 'on');
  }
  if (reading()) setReading(true);
  // A tap after Tab blurs the focused button before WebKit dispatches its click.
  dock.addEventListener('pointerdown', () => dock.classList.remove('retracted'));
  for (const button of [enter, shortcut]) button.addEventListener('click', () => setReading(true, button));
  exit.addEventListener('click', () => setReading(false, exit));
  modeSwitch.addEventListener('click', () => setReading(!reading(), modeSwitch));
  window.addEventListener('storage', event => {
    if (event.key === 'reader-mode' || event.key === null) restoreReading();
  });
  window.addEventListener('pageshow', restoreReading);

  mobile?.addEventListener('toggle', fitMobileList);
  window.addEventListener('hashchange', updatePosition);
  mobile?.addEventListener('click', event => {
    if (event.target.closest('a')) mobile.open = false;
  });
  document.addEventListener('click', event => {
    if (mobile?.open && !mobile.contains(event.target)) mobile.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.repeat ||
        settingsOpen() || document.querySelector('dialog[open]')) return;
    if (reading()) {
      event.preventDefault();
      setReading(false, exit);
    } else if (mobile?.open) {
      mobile.open = false;
      mobile.querySelector('summary').focus({preventScroll: true});
    }
  });
  scrollTarget.addEventListener('scroll', () => {
    touched = true;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      updatePosition();
    });
  }, {passive: true});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    for (const area of [prose, document.body, document.querySelector('.post-head')]) observer.observe(area);
  }
  document.fonts?.ready.then(measure);
  window.addEventListener('pageshow', event => {
    // On reload Chromium restores the document, not the installed reader's
    // inner scrollport. Leave a restored position or a cached page untouched.
    if (!event.persisted && scroller === document.body && !scroller.scrollTop) {
      prose.querySelector(':target')?.scrollIntoView();
    }
    measure();
  });
  prose.addEventListener('toggle', measure, true);
  window.addEventListener('resize', () => {
    measure();
    reveal(panel, links[current]);
    fitMobileList();
  });

  async function copy(text, button) {
    try {
      await navigator.clipboard.writeText(text);
      announce('已复制' + (button.matches('.copy-link') ? '链接' : '代码'));
    } catch {
      announce('无法访问剪贴板，请手动复制');
    }
  }
  document.querySelector('.copy-link').addEventListener('click', event => {
    copy(canonical + location.hash, event.currentTarget);
  });

  const viewer = document.querySelector('.image-viewer');
  if (viewer?.showModal) {
    const stage = viewer.querySelector('.image-stage');
    const smaller = viewer.querySelector('.zoom-out');
    const larger = viewer.querySelector('.zoom-in');
    const toggle = viewer.querySelector('.zoom-toggle');
    const photo = new Image();
    let source, fit;

    // Keep the tapped detail or the current viewport centre in view. Panning is native.
    function zoom(width, event) {
      const next = Math.max(fit, Math.min(source.naturalWidth, width));
      const overview = next === fit;
      smaller.disabled = overview;
      larger.disabled = next === source.naturalWidth;
      toggle.textContent = overview ? '原图' : '看全图';
      if (overview) {
        photo.width = fit;
        stage.removeAttribute('tabindex');
        return;
      }
      const box = stage.getBoundingClientRect();
      const rect = photo.getBoundingClientRect();
      const x = ((event?.clientX ?? box.left + box.width / 2) - rect.left) / rect.width;
      const y = ((event?.clientY ?? box.top + box.height / 2) - rect.top) / rect.height;
      photo.width = next;
      stage.tabIndex = 0;
      stage.scrollTo(x * photo.width - stage.clientWidth / 2, y * photo.height - stage.clientHeight / 2);
      stage.focus({preventScroll: true});
    }
    function fitImage() {
      if (!viewer.open) return;
      fit = Math.floor(Math.min(source.naturalWidth, stage.clientWidth,
        stage.clientHeight * source.naturalWidth / source.naturalHeight));
      smaller.hidden = larger.hidden = toggle.hidden = fit === source.naturalWidth;
      zoom(fit);
    }
    smaller.addEventListener('click', () => zoom(photo.width / 2));
    larger.addEventListener('click', () => zoom(photo.width * 2));
    toggle.addEventListener('click', () => zoom(photo.width === fit ? source.naturalWidth : fit));
    photo.addEventListener('click', event => zoom(photo.width === fit ? source.naturalWidth : fit, event));
    viewer.querySelector('.zoom-close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
      if (event.target === viewer || event.target === stage) viewer.close();
    });
    // Keep site search shortcuts out of the modal. Escape still closes it natively.
    viewer.addEventListener('keydown', event => event.stopPropagation());
    window.addEventListener('resize', fitImage);

    function enable(img) {
      if (img.naturalWidth < 160 || img.naturalHeight < 96 || img.width < 96 || img.height < 64) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'view-image';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', '放大查看图片 ' + img.alt);
      const item = img.closest('picture') || img;
      item.replaceWith(button);
      button.append(item);
      button.addEventListener('click', () => {
        source = img;
        photo.alt = img.alt;
        photo.src = img.currentSrc || img.src;
        stage.replaceChildren(photo);
        // WebKit doesn't focus a tapped button. Give the native dialog a return target.
        button.focus({preventScroll: true});
        viewer.showModal();
        fitImage();
      });
    }
    for (const img of prose.querySelectorAll('img')) {
      if (img.closest('a, button, label, summary, [role="button"], [aria-hidden="true"], [usemap]')) continue;
      if (img.complete) enable(img);
      else img.addEventListener('load', () => enable(img), {once: true});
    }
  }

  const blocks = prose.querySelectorAll('figure.highlight');
  const wrapButtons = [];
  const scrollAreas = prose.querySelectorAll('table, pre:not(.highlight pre)');
  function syncScrollFocus() {
    for (const area of scrollAreas) {
      if (area.scrollWidth > area.clientWidth) area.tabIndex = 0;
      else area.removeAttribute('tabindex');
    }
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(syncScrollFocus);
    for (const area of scrollAreas) {
      observer.observe(area);
      // A different font or wrapping mode can resize the contents alone.
      if (area.tBodies?.length) observer.observe(area.tBodies[0]);
    }
  } else {
    window.addEventListener('resize', syncScrollFocus);
  }
  function wrapLines(on) {
    prose.classList.toggle('wrap-code', on);
    for (const button of wrapButtons) button.setAttribute('aria-pressed', on);
    syncScrollFocus();
    measure();
  }
  blocks.forEach(block => {
    const header = document.createElement('div');
    header.className = 'code-head';
    header.textContent = block.classList[1] || 'code';
    block.querySelector('table')?.setAttribute('aria-label', header.textContent + ' 代码');
    block.querySelector('.gutter')?.setAttribute('aria-hidden', 'true');
    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.textContent = '自动换行';
    wrap.title = '所有代码块自动换行，隐藏行号';
    wrap.addEventListener('click', () => {
      const enabled = !prose.classList.contains('wrap-code');
      wrapLines(enabled);
      pref('reader-wrap', enabled ? 'on' : 'off');
    });
    wrapButtons.push(wrap);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '复制代码';
    button.addEventListener('click', () => {
      const lines = block.querySelectorAll('.code pre > .line');
      copy(lines.length ? Array.from(lines, line => line.textContent).join('\n') : block.querySelector('.code pre').innerText, button);
    });
    header.append(wrap, button);
    block.prepend(header);
  });
  const small = matchMedia('(max-width: 600px)');
  function adjustWrap() {
    const preference = pref('reader-wrap');
    wrapLines(preference ? preference === 'on' : small.matches);
  }
  small.addEventListener('change', adjustWrap);
  adjustWrap();

  const comments = document.getElementById('comments');
  if (!comments) return;
  const status = comments.querySelector('.discussion-status');
  const expand = comments.querySelector('button');
  const thread = document.getElementById('comment-thread');
  const article = new URL(canonical);
  // Only the canonical origin is allowed by the repository's utterances.json.
  if (location.origin !== article.origin || !expand) {
    const live = document.createElement('a');
    live.href = new URL('#comments', article).href;
    live.target = '_blank';
    live.rel = 'noopener noreferrer';
    live.textContent = '前往 ' + article.host + ' 留言';
    status.append('本地预览不支持站内登录。', live);
    return;
  }
  expand.hidden = false;
  function showThread(open) {
    thread.hidden = !open;
    expand.setAttribute('aria-expanded', String(open));
    expand.querySelector('span').textContent = open ? '收起站内评论' : '展开站内评论';
    status.textContent = open ? '如遇加载失败或访问限制，请使用上方的 GitHub 链接。' : '';
  }

  function loadComments() {
    showThread(thread.hidden);
    // Preserve the editor (and any draft) across collapse and reopen.
    if (thread.hidden || thread.childElementCount) return;
    const script = document.createElement('script');
    script.src = 'https://utteranc.es/client.js';
    script.setAttribute('repo', comments.dataset.repo);
    if (comments.dataset.label) script.setAttribute('label', comments.dataset.label);
    if (comments.dataset.issue) {
      script.setAttribute('issue-number', comments.dataset.issue);
    } else {
      // Use the same path even when the visitor explicitly opened index.html.
      script.setAttribute('issue-term', location.pathname === article.pathname ? 'pathname' : article.pathname.slice(1));
    }
    script.setAttribute('theme', document.documentElement.dataset.mode === 'dark' ? 'github-dark' : 'github-light');
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onerror = () => {
      script.remove();
      showThread(false);
      status.textContent = '评论组件加载失败，请重试或直接前往 GitHub。';
    };
    thread.append(script);
  }
  expand.addEventListener('click', loadComments);
  // The client consumes its own OAuth callback and removes the parameter.
  if (new URLSearchParams(location.search).has('utterances')) {
    loadComments();
    comments.scrollIntoView();
  }
})();
