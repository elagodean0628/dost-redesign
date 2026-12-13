(function () {
  'use strict';
  var root = document.documentElement;

  // para sa idle scheduling, fallback na setTimeout kung walang requestIdleCallback
  function when_idle(fn) {
    if ('requestIdleCallback' in window) { window.requestIdleCallback(fn, { timeout: 500 }); }
    else { setTimeout(fn, 150); }
  }

  // clock (Asia/Manila), start pag idle na para hindi humarang sa first paint
  var clock_el = document.getElementById('pst-clock');
  when_idle(function () {
    var fmt = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    function tick() { clock_el.textContent = fmt.format(new Date()); }
    tick();
    setInterval(tick, 1000);
  });

  // accessibility toggle (large text + high contrast)
  var a11y_btn = document.getElementById('a11y-toggle');
  a11y_btn.addEventListener('click', function () {
    var on = root.classList.toggle('a11y');
    a11y_btn.setAttribute('aria-pressed', String(on));
  });

  // mobile drawer + search toggle
  var menu_btn = document.getElementById('menu-toggle');
  var menu_label = menu_btn.querySelector('span');
  var drawer = document.getElementById('mobile-drawer');
  var search_btn = document.getElementById('search-toggle');
  var form = document.getElementById('search-form');

  function set_menu(open) {
    drawer.classList.toggle('open', open);
    menu_btn.setAttribute('aria-expanded', String(open));
    menu_label.textContent = open ? 'Close' : 'Menu';
  }
  function set_search(open) {
    form.classList.toggle('open', open);
    search_btn.setAttribute('aria-expanded', String(open));
  }
  menu_btn.addEventListener('click', function () {
    var open = !drawer.classList.contains('open');
    set_menu(open);
    if (open) set_search(false);
  });
  search_btn.addEventListener('click', function () {
    var open = !form.classList.contains('open');
    set_search(open);
    if (open) { set_menu(false); document.getElementById('q').focus(); }
  });
  drawer.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') set_menu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('open')) { set_menu(false); menu_btn.focus(); }
      else if (form.classList.contains('open') && window.innerWidth < 1024) { set_search(false); search_btn.focus(); }
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) { set_menu(false); set_search(false); }
  });

  // live filter: news rows + quick services
  var items = document.querySelectorAll('.news-row, .svc');
  var input = document.getElementById('q');
  var status = document.getElementById('search-status');
  var empty_box = document.getElementById('search-empty');       // cached, isang query lang
  var empty_msg = document.getElementById('search-empty-msg');
  function run_filter() {
    var term = input.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (el) {
      var hay = (el.getAttribute('data-search') + ' ' + el.textContent).toLowerCase();
      var match = term === '' || hay.indexOf(term) !== -1;
      el.hidden = !match;
      if (match) shown++;
    });
    var show_empty = term !== '' && shown === 0;
    empty_box.hidden = !show_empty;
    if (show_empty) empty_msg.textContent = 'No matching services or news found for "' + input.value.trim() + '"';
    status.textContent = term === '' ? '' : (shown === 0 ? 'No results for ' + term : shown + ' result' + (shown === 1 ? '' : 's') + ' found in services and news');
  }
  input.addEventListener('input', run_filter);
  document.getElementById('search-reset').addEventListener('click', function () {
    input.value = '';
    run_filter();
    input.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    run_filter();
    var first = document.querySelector('.svc:not([hidden]), .news-row:not([hidden])');
    if (input.value.trim() !== '' && first) first.scrollIntoView({ block: 'center' });
  });

  // nav active state: click + scroll spy
  var nav_links = drawer.querySelectorAll('a');
  var lock_until = 0;
  function set_active(link) {
    nav_links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    if (link) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }
  }
  function link_for(id) {
    for (var i = 0; i < nav_links.length; i++) {
      if (nav_links[i].getAttribute('href') === '#' + id) return nav_links[i];
    }
    return null;
  }
  nav_links.forEach(function (a) {
    a.addEventListener('click', function () {
      lock_until = Date.now() + 900; // para di mag-override si observer habang nagsscroll
      set_active(a);
    });
  });
  // scroll-spy setup, idle na muna bago i-observe
  when_idle(function () {
    if (!('IntersectionObserver' in window)) return;
    var spy_ids = { 'hero': 'main-content', 'quick-services': 'quick-services', 'programs': 'programs', 'news': 'news', 'resources': 'resources', 'impact': 'impact' };
    var spy = new IntersectionObserver(function (entries) {
      if (Date.now() < lock_until) return;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var key = en.target.id || 'hero';
        var link = link_for(spy_ids[key]);
        if (link) set_active(link);
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.hero, #quick-services, #programs, #news, #resources, #impact').forEach(function (sec) { spy.observe(sec); });
  });
})();
