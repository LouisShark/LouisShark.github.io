'use strict';

// Hexo requires this file to write the static page. The browser loads the same file to redo
// the status with the reader's clock and, on the published site, with the live records.
const resetBoard = (() => {
  const MINUTE = 6e4, HOUR = 36e5, DAY = 864e5;
  const states = {reset: '今日已重置', announced: '预告中', suspected: '疑似重置', offer: '福利进行中', none: '今日暂无'};
  // What really happened. Forecasts and hunches stay out of the timeline and the feed.
  const kinds = {reset: '全员重置', banked: '自选重置券', boost: '加量'};
  const signs = {reset: 'YES!', announced: '快了', suspected: '有动静', none: '还没动静'};
  const beijing = new Intl.DateTimeFormat('en', {timeZone: 'Asia/Shanghai', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'});
  const at = value => Date.parse(value);
  const fields = ms => Object.fromEntries(beijing.formatToParts(ms).map(part => [part.type, part.value]));
  const entities = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
  const esc = text => String(text).replace(/[&<>"']/g, char => entities[char]);

  // Keep dates such as 12-21 10:00 on one line. Browsers may otherwise break them at the hyphen.
  const prose = text => esc(text).replace(/(\d{4}-)?\d\d-\d\d( \d\d:\d\d)?/g, '<span class="reset-date">$&</span>');

  // Show the year only when it differs from the year of the reference time.
  function clock(ms, reference) {
    const t = fields(ms);
    const year = reference !== undefined && fields(reference).year === t.year ? '' : t.year + '-';
    return year + t.month + '-' + t.day + ' ' + t.hour + ':' + t.minute;
  }
  const time = (iso, reference) => '<time datetime="' + esc(iso) + '">' + clock(at(iso), reference) + '</time>';
  // Live records come from another origin. Escaping alone would still let a javascript: URL through.
  const link = (url, text) => /^https:/.test(url) ?
    '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + ' ↗</a>' : esc(text);

  function ago(ms) {
    if (ms < MINUTE) return '刚刚';
    if (ms < HOUR) return Math.floor(ms / MINUTE) + ' 分钟前';
    if (ms < DAY) return Math.floor(ms / HOUR) + ' 小时前';
    return Math.floor(ms / DAY) + ' 天前';
  }
  // Rounded up, so that a countdown never reads zero before its end.
  function left(ms) {
    const minutes = Math.ceil(ms / MINUTE);
    const parts = [[Math.floor(minutes / 1440), '天'], [Math.floor(minutes / 60) % 24, '时'], [minutes % 60, '分']];
    return parts.slice(parts.findIndex(([count]) => count)).map(([count, unit]) => count + ' ' + unit).join(' ');
  }

  // A forecast may come without a time, a hunch always does. Everything else has one.
  const start = event => at(event.effective_at ?? event.announced_at);
  const newestFirst = events => events.slice().sort((a, b) =>
    start(b) - start(a) || at(b.announced_at) - at(a.announced_at));

  // Offers without a published expiry never count as running. Forecasts and hunches need an expiry too.
  function phase(event, now) {
    const end = at(event.expires_at);
    if (event.type === 'announced' || event.type === 'suspected') return now < end ? event.type : 'none';
    if (event.type === 'reset') return start(event) > now ? 'announced' : now - start(event) < DAY ? 'reset' : 'none';
    return start(event) <= now && now < end ? 'offer' : 'none';
  }

  // Partial events cover some plans only. They are listed below the status, never lead it.
  function status(events, provider, now) {
    const own = newestFirst(events).filter(event => event.provider === provider);
    const active = own.filter(event => phase(event, now) !== 'none');
    const pick = state => active.filter(event => !event.partial && phase(event, now) === state);
    const lead = pick('reset')[0] || pick('announced').at(-1) || pick('suspected')[0] || pick('offer')[0];
    return {
      state: lead ? phase(lead, now) : 'none', lead, also: active.filter(event => event !== lead),
      last: own.find(event => event.type === 'reset' && !event.partial && start(event) <= now)
    };
  }

  const shortTitle = event => event.title.replace(/（[^（）]*）$/, '');
  // The word to read from across the room. Doubled usage shows its own number, such as 2×.
  function sign(state, event) {
    const times = event?.title.match(/(\d+(?:\.\d+)?)\s*[x×倍]/i);
    return signs[state] || (event.type === 'banked' ? '领券' : times ? times[1] + '×' : '加量');
  }
  const scope = event => (event.partial ? '限 ' : '适用 ') + prose(event.scope);

  // Only true at this moment, so the static page leaves it out.
  function clockwork(event, state, now) {
    if (state === 'offer') return '还剩 ' + left(at(event.expires_at) - now);
    if (state !== 'announced') return ago(now - start(event));
    if (!event.effective_at) return '';
    return start(event) > now ? '还有 ' + left(start(event) - now) : '时间已到，还没确认';
  }

  // Dates of the leading event, or of the last reset when nothing is going on.
  function facts(event, state, now) {
    const announced = time(event.announced_at, now);
    const source = link(event.source_url, event.author);
    if (state === 'offer') return [
      ['截止', time(event.expires_at, now)],
      time(event.effective_at, now) !== announced && ['生效', time(event.effective_at, now)],
      ['公告', announced + ' ' + source]
    ];
    if (state === 'suspected') return [
      ['状态', '<b>待官方确认</b>'],
      ['线索', announced + ' ' + source],
      ['时限', time(event.expires_at, now) + ' 前没确认就撤下']
    ];
    const first = [state === 'announced' ? '预计' : '生效',
      event.effective_at ? time(event.effective_at, now) : '还没公布时间'];
    return [first, ['公告', (first[1] === announced ? '' : announced + ' ') + source]];
  }

  function alongside(event, now) {
    const state = phase(event, now);
    const when = state === 'offer' ? time(event.expires_at, now) + ' 截止' :
      state === 'reset' ? time(event.effective_at, now) + ' 已重置' :
      state === 'suspected' ? '待官方确认' :
      '预计 ' + (event.effective_at ? time(event.effective_at, now) : '时间未公布');
    const label = event.scope !== 'all' ? scope(event) : state === 'reset' ? '更早' : '同时';
    return '<p class="reset-also">' + label + '：' +
      link(event.claim_url || event.source_url, shortTitle(event)) + ' ' + when + '</p>';
  }

  // Without `live` the wording must stay true however late the static page is read.
  function card(data, provider, now, live) {
    const {state, lead, also, last} = status(data.events, provider, now);
    const main = lead || last;
    const say = lead ? esc(shortTitle(lead)) : last ? '上次重置' : '还没有全员重置的记录';
    const word = sign(state, lead);
    const ticking = live && main ? clockwork(main, state, now) : '';
    const rows = main ? facts(main, state, now).filter(Boolean) : [];
    if (lead?.claim_url) rows.push(['领取', link(lead.claim_url, lead.claim_url.replace(/^https:\/\//, ''))]);
    return {state, html: '<div class="reset-top"><h2>' + esc(data.providers[provider].name) + '</h2>' +
      '<p class="reset-state">' + states[state] + '</p></div>' +
      '<p class="reset-sign" style="--columns: ' + word.replace(/[^\0-\xff]/g, '--').length + '">' + word + '</p>' +
      '<div class="reset-body"><p class="reset-say">' + say + '</p>' +
      (ticking && '<p class="reset-clock">' + ticking.replace(/\d+/g, '<b>$&</b>') + '</p>') +
      (lead && lead.scope !== 'all' ? '<p class="reset-scope">' + scope(lead) + '</p>' : '') +
      '<dl>' + rows.map(([name, value]) => '<dt>' + name + '</dt><dd>' + value + '</dd>').join('') + '</dl>' +
      also.map(event => alongside(event, now)).join('') + '</div>'};
  }

  function log(data) {
    const months = new Map();
    for (const event of newestFirst(data.events)) {
      if (!kinds[event.type]) continue;
      const begin = start(event);
      const {year, month} = fields(begin);
      const name = year + ' 年 ' + Number(month) + ' 月';
      if (!months.has(name)) months.set(name, []);
      const notes = [event.expires_at && time(event.expires_at, begin) + ' 截止',
        '公告 ' + time(event.announced_at, begin), link(event.source_url, event.author + ' 原帖')];
      months.get(name).push('<li id="' + esc(event.id) + '" data-provider="' + esc(event.provider) +
        '" data-type="' + esc(event.type) + '">' + time(event.effective_at, begin) +
        '<p class="reset-kind"><b>' + esc(data.providers[event.provider].short_name) + '</b> <span class="reset-tag">' +
        (event.type === 'reset' && event.partial ? '重置' : kinds[event.type]) + '</span>' +
        (event.scope === 'all' ? '' : ' ' + scope(event)) + '</p>' +
        '<h4>' + prose(event.title) + '</h4><p>' + prose(event.summary) + '</p>' +
        '<p class="reset-source">' + notes.filter(Boolean).join(' · ') + '</p></li>');
    }
    return [...months].map(([name, rows]) =>
      '<h3>' + name + '</h3><ol class="history">' + rows.join('') + '</ol>').join('');
  }

  // Resets count when they reached everyone. The other kinds count as the timeline lists them.
  function stats(data, now, only) {
    const span = 60;
    const recent = data.events.filter(event => start(event) <= now && now - start(event) < span * DAY);
    const lines = Object.entries(data.providers).filter(([id]) => !only || id === only).map(([id, {short_name}]) => {
      const count = (type, all) => recent.filter(event => event.provider === id && event.type === type && !(all && event.partial)).length;
      const resets = count('reset', true);
      // Average over the whole window, so quiet stretches count as well as the holiday bursts.
      const pace = only && resets > 1 ? '（平均 ' + Number((span / resets).toFixed(1)) + ' 天一次）' : '';
      const parts = [[resets, '次全员' + pace], [count('banked'), '次自选'], [count('boost'), '次加量']];
      return short_name + ' ' + (parts.filter(([times]) => times).map(part => part.join(' ')).join(' / ') || '没动静');
    });
    return '近 ' + span + ' 天 · ' + lines.join(' · ');
  }

  // With the static page the status is only as fresh as the last check. Live pages warn when
  // checking has stopped for longer than the window that defines "today".
  function asOf(data, now, live) {
    const checked = at(data.checked_at);
    if (!live) return '以下状态截至 ' + clock(checked);
    return now - checked < DAY ? '' : '数据停在 ' + clock(checked) + '，之后的公告可能还没收录。';
  }
  const checked = (data, now, live) => time(data.checked_at, now) + (live ? '，' + ago(now - at(data.checked_at)) : '');

  return {card, log, stats, asOf, checked, clock, esc, newestFirst, kinds, MINUTE};
})();

if (typeof module === 'object') module.exports = resetBoard;
else (() => {
  const board = document.getElementById('reset');
  const find = name => board.querySelector('.reset-' + name);
  const shown = new Map();
  let data = JSON.parse(document.getElementById('reset-data').textContent);
  let only = '';

  // The clock moves every minute. That alone must not take the focus out of a card.
  const settled = html => html?.replace(/<p class="reset-clock">.*?<\/p>/, '');

  function update() {
    const now = Date.now();
    for (const card of board.querySelectorAll('.reset-card')) {
      const {state, html} = resetBoard.card(data, card.dataset.provider, now, true);
      const before = shown.get(card);
      const focused = card.contains(document.activeElement) && document.activeElement;
      if (html === before || focused && settled(html) === settled(before)) continue;
      shown.set(card, html);
      card.dataset.state = state;
      card.innerHTML = html;
      if (!focused) continue;
      // The link may be gone together with its record. Stay on the card then.
      card.tabIndex = -1;
      ([...card.querySelectorAll('a')].find(link => link.href === focused.href) || card).focus({preventScroll: true});
    }
    const notice = resetBoard.asOf(data, now, true);
    find('asof').textContent = notice;
    find('asof').hidden = !notice;
    find('stats').textContent = resetBoard.stats(data, now, only);
    find('checked').innerHTML = resetBoard.checked(data, now, true);
  }

  function filter() {
    for (const row of board.querySelectorAll('.reset-log li')) row.hidden = !!only && row.dataset.provider !== only;
  }
  const buttons = board.querySelectorAll('[data-only]');
  for (const button of buttons) button.addEventListener('click', () => {
    only = button.dataset.only;
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
    filter();
    update();
  });

  find('copy').addEventListener('click', async event => {
    try {
      await navigator.clipboard.writeText(event.currentTarget.dataset.url);
      announce('已复制订阅地址');
    } catch {
      announce('复制失败，请右键复制「RSS 订阅」的链接');
    }
  });

  // Previews and tests stay on the snapshot, as with comments. Any failure keeps it too.
  async function refresh() {
    try {
      // Browsers may keep a copy for minutes. A hunch that was denied must not come back from there.
      const response = await fetch(board.dataset.api + '/resets.json', {cache: 'no-store', signal: AbortSignal.timeout(3000)});
      const live = await response.json();
      if (!response.ok || live.schema_version !== data.schema_version ||
          !(Date.parse(live.checked_at) >= Date.parse(data.checked_at))) return;
      const rows = resetBoard.log(live);
      const changed = rows !== resetBoard.log(data);
      const target = decodeURIComponent(location.hash.slice(1));
      const missing = target && !document.getElementById(target);
      data = live;
      if (changed) find('log').innerHTML = rows;
      filter();
      update();
      // Feed entries link to rows that may only exist in the live records.
      if (missing) document.getElementById(target)?.scrollIntoView();
    } catch {}
  }

  update();
  setInterval(update, resetBoard.MINUTE);
  const canonical = document.querySelector('link[rel=canonical]').href;
  if (board.dataset.api && location.origin === new URL(canonical).origin) {
    refresh();
    // Tabs stay open for days. Read again when the reader comes back to one.
    document.addEventListener('visibilitychange', () => document.hidden || refresh());
  }
})();
