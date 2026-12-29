// Capture the original target before a button opens another panel.
(() => {
  const dialog = document.querySelector('dialog');
  const receipt = document.querySelector('#receipt');
  function backdrop(event) {
    if (!dialog?.open || event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom;
  }

  let startedOutside = false;
  document.addEventListener('pointerdown', event => {
    startedOutside = backdrop(event);
  }, true);

  function collapse(except) {
    for (const panel of document.querySelectorAll('details[open]')) {
      if (except && panel.contains(except)) continue;
      if (panel.contains(document.activeElement)) panel.querySelector('summary').focus({preventScroll:true});
      panel.open = false;
    }
    if (receipt && !receipt.hidden && !(except && receipt.contains(except))) {
      receipt.hidden = true;
      document.querySelector('#request').hidden = false;
    }
  }

  document.addEventListener('click', event => {
    if (dialog?.open) {
      if (startedOutside && backdrop(event)) dialog.close();
      startedOutside = false;
      return;
    }
    collapse(event.target);
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !dialog?.open) collapse(null);
  });
})();
