// Texto que se escribe solo: anima cada elemento .typed con su lista data-words.
// Con prefers-reduced-motion se queda fija la primera palabra.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.typed[data-words]').forEach(function (el, i) {
    var words = el.getAttribute('data-words').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!words.length) return;
    el.textContent = words[0];
    if (reduce) return;
    var wi = 0, n = words[0].length, del = true;
    function tick() {
      var delay = 95;
      if (!del) {
        if (n < words[wi].length) { n++; } else { del = true; delay = 1600; }
      } else {
        if (n > 0) { n--; delay = 45; } else { del = false; wi = (wi + 1) % words.length; delay = 320; }
      }
      el.textContent = words[wi].slice(0, n);
      setTimeout(tick, delay);
    }
    setTimeout(tick, 1800 + i * 900);
  });
})();
