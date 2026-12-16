(function () {
  var root = document.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  root.classList.remove('no-js');
  root.classList.add('js');
  if (!reduce) root.classList.add('js-loading');
  window.setTimeout(function () {
    if (root.classList.contains('js-loading')) root.classList.remove('js-loading');
  }, 3200);
})();
