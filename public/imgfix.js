(function () {
  var P = 'https://images.weserv.nl/?url=';
  function fix(el) {
    var s = el.getAttribute('src');
    if (s && s.indexOf('anixmirai') > -1 && s.indexOf('weserv') < 0) {
      if (s.indexOf('http') === 0) el.setAttribute('src', P + encodeURIComponent(s));
    }
  }
  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.tagName === 'IMG') { fix(node); return; }
    if (node.querySelectorAll) {
      var l = node.querySelectorAll('img');
      for (var i = 0; i < l.length; i++) fix(l[i]);
    }
  }
  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var added = ms[i].addedNodes;
      for (var j = 0; j < added.length; j++) scan(added[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el.tagName === 'IMG' && el.src.indexOf('weserv') < 0) fix(el);
  }, true);
})();
