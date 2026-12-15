(() => {
  const header = document.querySelector('.bh-header');
  const toggle = header.querySelector('.bh-menu');
  const compact = matchMedia('(max-width: 1099px)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }

  function syncLayout() {
    toggle.hidden = !compact.matches;
    setOpen(false);
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  const closeOutside = event => {
    if (!header.contains(event.target)) setOpen(false);
  };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  compact.addEventListener('change', syncLayout);
  window.addEventListener('pageshow', syncLayout);
  syncLayout();
})();
