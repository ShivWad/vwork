import { contact, videos } from './config.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const press = (buttons, on) => buttons.forEach(b => b.setAttribute('aria-pressed', b === on));

/* Hero: runs once through every form, then stays put. Any choice stops the tour. */
const hero = $('.hero'), kit = $$('.kit button');
import('./hero.js').then(({ startHero }) => {
  const scene = startHero({ hero, canvas: $('.hero__canvas'), stage: $('.hero__stage'), reduced });
  let timer;
  const pick = b => { press(kit, b); scene.show(b.dataset.form); };
  kit.forEach(b => b.addEventListener('click', () => { clearTimeout(timer); pick(b); }));
  if (!reduced) {
    const tour = i => { timer = setTimeout(() => { pick(kit[i % kit.length]); if (i < kit.length) tour(i + 1); }, i === 1 ? 3400 : 2900); };
    tour(1);
  }
}).catch(err => { console.warn('3D hero unavailable:', err); $('.kit').hidden = true; });

/* Videos play only while on screen, and never against the visitor's wishes. */
const wants = new WeakMap();
const watcher = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  v.dataset.seen = isIntersecting ? '1' : '';
  if (isIntersecting && wants.get(v)) v.play().catch(() => {}); else v.pause();
}), { threshold: 0.25 });
function managed(video, button, noun) {
  wants.set(video, !reduced);
  const paint = () => { const on = !video.paused; button.innerHTML = icon(on ? 'pause' : 'play'); button.setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${noun}`); };
  button.addEventListener('click', () => { const go = video.paused; wants.set(video, go); go ? video.play().catch(() => {}) : video.pause(); });
  video.addEventListener('play', paint); video.addEventListener('pause', paint);
  paint(); watcher.observe(video);
}

/* Work: preview clip, live version in place, or a new tab. */
$$('.job').forEach(job => {
  const { url, name } = job.dataset, screen = $('.job__screen', job), video = $('video', job), actions = $('.job__actions', job);
  const pause = Object.assign(document.createElement('button'), { type: 'button', className: 'job__pause' });
  screen.append(pause); managed(video, pause, `${name} preview`);
  const live = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn--yellow btn--small', textContent: 'Try it here' });
  const link = Object.assign(document.createElement('a'), { className: 'btn btn--ink btn--small', href: url, target: '_blank', rel: 'noopener', innerHTML: `Open site ${icon('out')}` });
  link.setAttribute('aria-label', `Open ${name} in a new tab`);
  actions.append(live, link);
  let frame;
  live.addEventListener('click', () => {
    if (frame) { frame.remove(); frame = null; }
    else { frame = Object.assign(document.createElement('iframe'), { src: url, title: `${name}, live`, allow: 'fullscreen' }); screen.append(frame); }
    const on = !!frame;
    video.hidden = pause.hidden = on; on ? video.pause() : wants.get(video) && video.play().catch(() => {});
    screen.classList.toggle('is-live', on); live.textContent = on ? 'Close it' : 'Try it here';
    if (on) screen.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  });
});

/* 3D model: loads when the visitor gets near it. */
const view = $('.threed__view');
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  io.disconnect();
  import('./model.js').then(({ startModel }) => {
    const m = startModel({ canvas: $('canvas', view), reduced }), range = $('.cut__range');
    const sync = () => { view.style.setProperty('--x', `${range.value}%`); m.split(range.value / 100); };
    range.addEventListener('input', sync); sync();
    $$('.paint input').forEach(i => { i.addEventListener('change', () => m.paint(i.value)); if (i.checked) m.paint(i.value); });
  }).catch(err => {
    console.warn('3D model unavailable:', err);
    $$('.cut, .cut__range, canvas', view).forEach(n => { n.hidden = true; });
    $('.paint').hidden = true; $('.threed__fallback').hidden = false;
  });
}, { rootMargin: '600px' }).observe(view);

/* Edit demo. `focus` is where the subject sits across the shot, so each crop stays on it. */
const shots = [
  { d: 1.7, text: 'Start with a building', focus: 0.45, c: 'var(--sky)' },
  { d: 1.6, text: 'Go round it', focus: 0.5, c: 'var(--yellow)' },
  { d: 1.3, text: 'Walk up to the door', focus: 0.54, c: 'var(--red)' },
  { d: 0.85, text: 'Ring the bell', focus: 0.55, c: 'var(--white)' },
  { d: 1.1, text: 'Find the switch', focus: 0.49, c: 'var(--green)', t: '#fff' },
  { d: 2, text: 'Cut the glass', focus: 0.5, c: 'var(--sky)' },
  { d: 1.4, text: 'Post it', focus: 0.5, c: 'var(--yellow)' }
];
let clock = 0; shots.forEach(s => { s.at = clock; clock += s.d; });
const frame = $('.editor__frame'), edit = $('video', frame), caption = $('.editor__caption'), track = $('.timeline__track'), head = $('.timeline__head');
managed(edit, $('.timeline__play'), 'edit');
const cells = shots.map(s => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: s.text });
  b.setAttribute('aria-label', `Go to shot: ${s.text}`);
  b.style.cssText = `--d:${s.d};--c:${s.c};${s.t ? `--t:${s.t}` : ''}`;
  b.addEventListener('click', () => { if (edit.readyState) edit.currentTime = s.at + 0.02; else { edit.addEventListener('loadedmetadata', () => { edit.currentTime = s.at + 0.02; }, { once: true }); edit.load(); } });
  track.append(b); return b;
});
let current;
function tick(time = edit.currentTime) {
  const i = Math.max(0, shots.findLastIndex(s => time >= s.at - 0.01)), s = shots[i], cell = cells[i];
  if (s !== current) { current = s; caption.textContent = s.text; reframe(); }
  head.style.transform = `translateX(${cell.offsetLeft + cell.offsetWidth * Math.min(1, (time - s.at) / s.d)}px)`;
}
function reframe() {
  const wide = frame.clientHeight * 16 / 9 / frame.clientWidth; // footage width relative to the crop
  const x = wide > 1.01 ? (current.focus * wide - 0.5) / (wide - 1) : 0.5;
  edit.style.objectPosition = `${Math.min(1, Math.max(0, x)) * 100}% 50%`;
}
if (edit.requestVideoFrameCallback) { const next = (_, meta) => { tick(meta.mediaTime); edit.requestVideoFrameCallback(next); }; edit.requestVideoFrameCallback(next); }
else edit.addEventListener('timeupdate', () => tick());
edit.addEventListener('seeked', () => tick());
new ResizeObserver(() => { tick(); reframe(); }).observe(track);
const RATIO = { '9:16': 9 / 16, '1:1': 1, '16:9': 16 / 9 };
const formats = $$('.formats button');
formats.forEach(b => b.addEventListener('click', () => {
  const from = frame.getBoundingClientRect();
  press(formats, b); frame.dataset.format = b.dataset.format; frame.style.aspectRatio = RATIO[b.dataset.format];
  reframe();
  if (reduced) return;
  // The crop itself opens or closes; the picture never stretches.
  const to = frame.getBoundingClientRect(), dx = Math.max(0, (to.width - from.width) / 2), dy = Math.max(0, (to.height - from.height) / 2);
  frame.animate([{ clipPath: `inset(${dy}px ${dx}px round 22px)` }, { clipPath: 'inset(0 round 22px)' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
}));
frame.style.aspectRatio = RATIO['9:16'];
tick(0);

/* Finished films: load on play, one at a time. */
const films = $$('.film');
films.forEach(film => {
  const v = $('video', film), play = $('.film__play', film);
  play.addEventListener('click', () => { play.hidden = true; v.controls = true; v.focus(); v.play().catch(() => { play.hidden = false; v.controls = false; }); });
  v.addEventListener('play', () => films.forEach(f => { if (f !== film) $('video', f).pause(); }));
});

/* Finished videos from config.js */
if (videos.length) {
  const shelf = $('.shelf'); shelf.hidden = false;
  videos.forEach(v => {
    const fig = document.createElement('figure'), cap = document.createElement('figcaption');
    fig.style.setProperty('--ratio', (v.format || '16:9').replace(':', ' / '));
    const m = v.youtube
      ? Object.assign(document.createElement('iframe'), { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}`, title: v.title, loading: 'lazy', allowFullscreen: true })
      : Object.assign(document.createElement('video'), { src: v.src, controls: true, playsInline: true, preload: v.poster ? 'none' : 'metadata' });
    if (v.poster) m.poster = v.poster;
    cap.textContent = v.title; fig.append(m, cap); shelf.append(fig);
  });
}

/* Brief: goes to WhatsApp or email once config.js has them; until then it is copied. */
const form = $('.brief form'), send = $('[type=submit]', form), alt = $('[data-alt]'), status = $('.brief__status');
const wa = contact.whatsapp.replace(/\D/g, ''), mail = contact.email.trim();
send.textContent = wa ? 'Send on WhatsApp' : mail ? 'Send by email' : 'Copy brief';
const message = () => {
  const f = new FormData(form), need = f.getAll('need'), name = f.get('name').trim(), about = f.get('about').trim();
  if (!need.length && !about) return null;
  return [`Hi Vwork${name ? `, this is ${name}` : ''}.`, need.length && `I need: ${need.join(', ')}.`, about].filter(Boolean).join('\n');
};
const waUrl = t => `https://wa.me/${wa}?text=${encodeURIComponent(t)}`, mailUrl = t => `mailto:${mail}?subject=${encodeURIComponent('New project')}&body=${encodeURIComponent(t)}`;
const need = () => { const t = message(); status.textContent = t ? '' : 'Pick at least one piece, or tell us what you are making.'; return t; };
form.addEventListener('submit', async e => {
  e.preventDefault();
  const t = need(); if (!t) return;
  if (wa) window.open(waUrl(t), '_blank', 'noopener');
  else if (mail) location.href = mailUrl(t);
  else {
    try { await navigator.clipboard.writeText(t); status.textContent = 'Brief copied. Our contact details are coming soon.'; }
    catch { status.textContent = 'Your browser blocked copying. Select your text above and copy it by hand.'; }
  }
});
if (wa && mail) {
  alt.hidden = false; alt.textContent = 'Email instead'; alt.href = `mailto:${mail}`;
  alt.addEventListener('click', e => { const t = need(); if (!t) e.preventDefault(); else alt.href = mailUrl(t); });
}
if (contact.instagram) { const a = $('[data-instagram]'); a.hidden = false; a.href = contact.instagram; }
