(function () {
  if (window.top === window.self) return;
  try { window.top.location.replace(window.self.location.href); } catch (e) {}
  try { document.documentElement.style.display = 'none'; } catch (e) {}
})();
