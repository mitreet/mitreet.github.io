// Loaded in <head> without defer, so a saved night choice applies before the page first shows.
(() => {
  const root = document.documentElement;
  try { root.dataset.theme = localStorage.getItem('theme') === 'night' ? 'night' : 'day'; } catch { root.dataset.theme = 'day'; }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sky-toggle';
    button.innerHTML = '<img src="files/moon.svg" alt="">';
    const label = () => button.setAttribute('aria-label', root.dataset.theme === 'night' ? 'Switch to day' : 'Switch to night');
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night';
      try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage blocked: lasts for this page only */ }
      label();
    });
    label();
    document.body.append(button);
  });
})();
