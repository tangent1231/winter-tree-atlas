const stage = document.querySelector('.stage');
const play = document.querySelector('#play');
function setPaused(paused) {
  stage.classList.toggle('paused', paused);
  const motion = play.dataset.motion || '動態';
  play.textContent = paused ? '▷　播放' + motion : 'Ⅱ　暫停' + motion;
}
setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);
play.addEventListener('click', () => setPaused(!stage.classList.contains('paused')));
for (const opener of document.querySelectorAll('[data-open]')) {
  opener.addEventListener('click', () => document.getElementById(opener.dataset.open).showModal());
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog && !event.target.closest('button')) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });
}
