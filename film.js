const film = document.querySelector('#hero-film');
const filmControl = document.querySelector('#video-toggle');
const filmLabel = document.querySelector('#video-label');
const hero = document.querySelector('.hero');
const head = document.querySelector('.top');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileVideo = matchMedia('(max-width: 720px)');
let playbackPreference;
let visible = true;
let failed = false;

if (mobileVideo.matches) film.poster = './assets/hero-mobile.webp';

function renderVideoControl() {
  filmControl.dataset.playing = String(!film.paused);
  filmLabel.textContent = film.paused ? 'Воспроизвести видео' : 'Пауза видео';
}

function syncPlayback() {
  const wantsPlayback = playbackPreference ?? !reducedMotion.matches;
  if (!wantsPlayback || !visible || document.hidden || failed) {
    film.pause();
    renderVideoControl();
    return;
  }
  if (!film.getAttribute('src')) {
    film.src = mobileVideo.matches ? film.dataset.mobile : film.dataset.desktop;
  }
  film.play().catch(renderVideoControl);
}

filmControl.addEventListener('click', () => {
  playbackPreference = film.paused;
  syncPlayback();
});
film.addEventListener('play', renderVideoControl);
film.addEventListener('pause', renderVideoControl);
film.addEventListener('error', () => {
  if (film.getAttribute('src') === film.dataset.mobile && film.dataset.desktop !== film.dataset.mobile) {
    film.src = film.dataset.desktop;
    syncPlayback();
    return;
  }
  failed = true;
  filmControl.hidden = true;
});
document.addEventListener('visibilitychange', syncPlayback);
reducedMotion.addEventListener('change', () => {
  playbackPreference = undefined;
  syncPlayback();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncPlayback();
}, { threshold: .12 }).observe(hero);

const dock = document.querySelector('.lower-dock');
const dockLinks = [...dock.querySelectorAll('a')];
const proof = document.querySelector('#proof');

function theme() {
  head.dataset.surface = hero.getBoundingClientRect().bottom > head.offsetHeight ? 'dark' : 'light';
  const proofTop = proof.getBoundingClientRect().top;
  const reachesPageEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 16;
  const onProof = proofTop < innerHeight * .42 || (reachesPageEnd && proofTop < innerHeight - 80);
  dock.dataset.second = String(onProof);
  for (const [index, link] of dockLinks.entries()) {
    if (index === Number(onProof)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', theme, { passive: true });
window.addEventListener('resize', theme);
filmControl.hidden = false;
theme();
syncPlayback();
