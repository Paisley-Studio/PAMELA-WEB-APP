// Applies the theme before first paint. Light is the default; visitors switch to dark with the
// moon button and their choice is remembered on that device.
(function () {
  var t = null;
  try { t = localStorage.getItem('ff.theme'); } catch (e) { /* private mode */ }
  if (t !== 'dark') t = 'light';
  document.documentElement.dataset.theme = t;
  if (t === 'dark') { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#0B1026'); }
})();
