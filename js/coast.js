'use strict';

(() => {
  const stories = Array.from(document.querySelectorAll('.story'));
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const more = document.querySelector('.all-posts');
  const archiveLabel = more.innerHTML;
  const small = matchMedia('(max-width: 760px)');
  const limit = () => small.matches ? 3 : 6;
  let filter;
  let expanded;

  function render() {
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    const limited = !expanded && filter === '全部' && stories.length > limit();
    stories.forEach((story, index) => {
      story.hidden = filter === '全部' ? limited && index >= limit() : story.dataset.topic !== filter;
    });
    document.querySelector('.story-list').dataset.ready = '';
    if (limited) more.textContent = '展开其余 ' + (stories.length - limit()) + ' 篇 ↓';
    else more.innerHTML = archiveLabel;
    more.dataset.limited = String(limited);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    filter = filters.find(button => button.dataset.filter === params.get('topic'))?.dataset.filter || '全部';
    expanded = filter === '全部' && params.get('all') === '1';
    render();
  }
  function update() {
    const url = new URL(location.href);
    if (filter === '全部') url.searchParams.delete('topic');
    else url.searchParams.set('topic', filter);
    if (expanded) url.searchParams.set('all', '1');
    else url.searchParams.delete('all');
    // Some browsers restrict changes to file: URLs.
    try { history.replaceState(history.state, '', url); } catch {}
    render();
  }

  filters.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.filter === filter && !expanded) return;
    filter = button.dataset.filter;
    expanded = false;
    update();
  }));
  more.addEventListener('click', event => {
    if (more.dataset.limited !== 'true') return;
    event.preventDefault();
    expanded = true;
    update();
    stories[limit()].querySelector('a').focus({preventScroll: true});
  });
  small.addEventListener('change', render);
  window.addEventListener('popstate', restore);
  restore();

  document.querySelector('.random').addEventListener('click', () => {
    const candidates = filter === '全部' ? stories : stories.filter(story => !story.hidden);
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    target?.querySelector('a').click();
  });

  // On a cold first tap the pointer can already be up when the animation
  // arrives. Keep its intent and the most recent coordinates, not a queue of moves.
  const pet = document.querySelector('.pet-shark');
  const actorURL = document.currentScript.dataset.mascot || new URL('mascot.js', document.currentScript.src);
  const input = {near: false, down: false, taps: 0, x: 0, y: 0};
  let pointer = null;
  let wake = function loadActor() {
    wake = () => {};
    const script = document.createElement('script');
    script.src = actorURL;
    script.onload = () => {
      wake = mountShark(pet, input, script.src);
      wake();
    };
    script.onerror = () => { wake = loadActor; input.taps = 0; };
    document.head.append(script);
  };
  function point(event) {
    if (!event.isPrimary) return;
    const box = pet.getBoundingClientRect();
    input.x = Math.max(-1, Math.min(1, (event.clientX - box.left) * 2 / box.width - 1));
    input.y = Math.max(-1, Math.min(1, (event.clientY - box.top) * 2 / box.height - 1));
    input.near = event.pointerType !== 'touch';
    wake();
  }
  pet.addEventListener('pointerenter', point);
  pet.addEventListener('pointermove', point);
  pet.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    pet.setPointerCapture(pointer);
    input.down = true;
    point(event);
  });
  pet.addEventListener('pointerleave', event => {
    if (event.isPrimary && input.near) { input.near = false; wake(); }
  });
  pet.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    input.down = false;
    wake();
  });
  pet.addEventListener('keydown', event => {
    if (event.repeat && ['Enter', ' '].includes(event.key)) event.preventDefault();
    if (event.key === ' ') { input.down = true; wake(); }
  });
  pet.addEventListener('click', event => {
    if (!event.detail) input.x = input.y = 0;
    input.down = false;
    input.taps++;
    wake();
  });
  function rest() {
    if (!input.near && !input.down) return;
    input.near = input.down = false;
    pointer = null;
    wake();
  }
  pet.addEventListener('blur', rest);
  window.addEventListener('blur', rest);
  window.addEventListener('pagehide', rest);

  // A quiet surf bed and two unsynchronised swells. No audio or audio context on page load.
  const button = document.querySelector('.listen');
  let context;
  let gain;
  let pause;
  function makeSurf() {
    context = new AudioContext();
    gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(context.destination);
    const buffer = context.createBuffer(2, context.sampleRate * 10, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    for (const [frequency, period, offset] of [[440, 9, 0], [1350, 6.7, 4.3]]) {
      const surf = context.createBufferSource();
      surf.buffer = buffer;
      surf.loop = true;
      const filter = context.createBiquadFilter();
      filter.frequency.value = frequency;
      filter.Q.value = -.6;
      const level = context.createGain();
      level.gain.value = .55;
      const wave = context.createOscillator();
      wave.frequency.value = 1 / period;
      const depth = context.createGain();
      depth.gain.value = .4;
      wave.connect(depth).connect(level.gain);
      surf.connect(filter).connect(level).connect(gain);
      surf.start(0, offset);
      wave.start();
    }
  }

  async function sound(on) {
    clearTimeout(pause);
    if (on) {
      if (!context) makeSurf();
      await context.resume();
    } else {
      pause = setTimeout(() => context.suspend(), 600);
    }
    gain.gain.setTargetAtTime(on ? .16 : 0, context.currentTime, .12);
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? '暂停海浪白噪音' : '播放海浪白噪音';
    button.querySelector('.listen-label').textContent = on ? '暂停' : '听海';
  }

  button.addEventListener('click', () => sound(button.getAttribute('aria-pressed') !== 'true')
    .catch(() => announce('浏览器无法播放音频')));
  window.addEventListener('pagehide', () => { if (context) sound(false); });
})();
