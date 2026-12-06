// Photo gallery: filter by group + lightbox viewer
(function () {
  var pills = document.querySelectorAll('.pill');
  var secs = Array.prototype.slice.call(document.querySelectorAll('.gsec'));
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  function pick(cat) {
    pills.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === cat); });
    secs.forEach(function (s) { s.hidden = !(cat === 'all' || s.dataset.cat === cat); });
    if (history.replaceState) history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
  }
  pills.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.filter); }); });
  if (location.hash && document.querySelector('.pill[data-filter="' + location.hash.slice(1) + '"]')) pick(location.hash.slice(1));

  var dlg = document.getElementById('lightbox'), img = dlg.querySelector('img'), cap = dlg.querySelector('.lb-cap'), idx = 0;
  function visible() { return shots.filter(function (s) { return !s.closest('.gsec').hidden; }); }
  function show(i) {
    var l = visible(); idx = (i + l.length) % l.length;
    var b = l[idx].querySelector('button'); img.src = b.dataset.full; img.alt = b.dataset.alt; cap.textContent = b.dataset.alt;
  }
  shots.forEach(function (s) {
    s.querySelector('button').addEventListener('click', function () { show(visible().indexOf(s)); dlg.showModal(); });
  });
  dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
})();
