const dialog = document.querySelector('#figure-dialog');
const expanded = document.querySelector('#expanded-image');
document.querySelectorAll('.figure-open').forEach(button => {
  button.addEventListener('click', () => {
    expanded.src = button.dataset.image;
    expanded.alt = button.querySelector('img').alt;
    document.querySelector('#expanded-caption').textContent = button.closest('figure').querySelector('figcaption').textContent;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    document.querySelector('.dialog-image-scroll').scrollTo(0, 0);
  });
});
document.querySelector('#close-figure').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) { const r=dialog.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { document.body.style.overflow = ''; });

const tabs = [...document.querySelectorAll('[role="tab"]')];
function activateTab(tab, focus = false) {
  tabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', event => {
    let index;
    if (event.key === 'ArrowRight') index = (i + 1) % tabs.length;
    if (event.key === 'ArrowLeft') index = (i + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') index = 0;
    if (event.key === 'End') index = tabs.length - 1;
    if (index !== undefined) { event.preventDefault(); activateTab(tabs[index], true); }
  });
});

document.querySelector('#copy-citation').addEventListener('click', async event => {
  const button = event.currentTarget;
  const text = document.querySelector('#bibtex').textContent;
  const status = document.querySelector('#copy-status');
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const area = document.createElement('textarea'); area.value = text;
      area.style.position = 'fixed'; area.style.opacity = '0'; document.body.append(area); area.select();
      const ok = document.execCommand('copy'); area.remove(); if (!ok) throw new Error('Clipboard unavailable');
    }
    button.textContent = 'Copied'; status.textContent = 'Citation copied to clipboard.';
  } catch {
    const range = document.createRange(); range.selectNodeContents(document.querySelector('#bibtex'));
    const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    button.textContent = 'Citation selected'; status.textContent = 'Press Control C or Command C to copy the selected citation.';
  }
  setTimeout(() => { button.textContent = 'Copy citation'; }, 2500);
});

const navLinks = [...document.querySelectorAll('nav a')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
let scrollPending = false;
function updateNavigation() {
  let current = null;
  sections.forEach(section => { if (section.getBoundingClientRect().top <= 170) current = section.id; });
  navLinks.forEach(link => {
    const active = link.getAttribute('href') === '#' + current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  });
  scrollPending = false;
}
window.addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateNavigation); } }, { passive: true });
updateNavigation();

// Short, muted dataset clips load only when they approach the viewport.
const previews = [...document.querySelectorAll('.motion-preview')];
let previewsPaused = false;
const previewToggle = document.querySelector('#toggle-previews');
if (previewToggle) {
  previewToggle.addEventListener('click', () => {
    previewsPaused = !previewsPaused;
    previewToggle.setAttribute('aria-pressed', String(previewsPaused));
    previewToggle.textContent = previewsPaused ? 'Play previews' : 'Pause previews';
    if (previewsPaused) previews.forEach(video => video.pause());
    else previews.forEach(video => { if (video.dataset.inView === 'true') video.play().catch(() => {}); });
  });
}
const previewObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target: video, isIntersecting }) => {
    video.dataset.inView = String(isIntersecting);
    if (isIntersecting) {
      const source = video.querySelector('source[data-src]');
      if (source) { source.src = source.dataset.src; source.removeAttribute('data-src'); video.load(); }
      if (!previewsPaused) video.play().catch(() => {});
    } else video.pause();
  });
}, { rootMargin: '120px 0px', threshold: 0.15 });
previews.forEach(video => previewObserver.observe(video));
