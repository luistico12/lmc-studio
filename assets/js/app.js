/* LMC Studio — app.js (vanilla, no dependencies) */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var body = document.body;
  var PAGE = body ? (body.getAttribute('data-page') || 'index') : 'index';
  var COOKIE_KEY = 'lmc-cookie-choice-v1';
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var GAMES = {
    'antwars': {
      title: 'Ant Wars',
      kicker: 'Browsergame · Strategiespiel',
      desc: 'Ameisenkolonie bauen und die Weltkarte erobern: Art wählen, Startgebiet sichern und Truppen gegen bis zu sieben Gegner in Marsch setzen.',
      image: 'assets/img/games/antwars.webp',
      url: 'https://luistico12.github.io/antwars/',
      repo: 'https://github.com/luistico12/antwars',
      tags: ['Strategie', 'Aufbau', 'Eroberung'],
      playLabel: 'Ant Wars spielen',
      dot: '#ff2a55',
      preview: false,
      blocked: true,
      blockedText: 'Ant Wars lässt sich nicht in einem Fenster auf dieser Seite einbetten. Das Spiel öffnet sich deshalb in einem neuen Tab – dort läuft es ohne Einschränkungen.'
    },
    'venus-sweepers': {
      title: 'Venus Sweepers',
      kicker: 'Browsergame · 3D-Aufbau',
      desc: 'Dustronauts: Auf der Venus Staub saugen, in Kapseln packen und als Fracht verkaufen – Basis und Fahrzeuge ausbauen und fünf Regionen freischalten.',
      image: 'assets/img/games/venus-sweepers.webp',
      url: 'https://luistico12.github.io/VSW/',
      repo: 'https://github.com/luistico12/VSW',
      tags: ['3D', 'Aufbau', 'Saugen'],
      playLabel: 'Venus Sweepers spielen',
      embedUrl: 'https://luistico12.github.io/VSW/',
      dot: '#59e0ff',
      preview: true,
      blocked: false
    },
    'mine-the-asteroids': {
      title: 'Mine the Asteroids',
      kicker: 'Browsergame · 3D-Mining',
      desc: 'Als Frachtpilot auf Station MTA-01 mit dem Rover ins Abbaufeld fahren, Erzadern abbauen, an die Handelsrakete verkaufen und die Ausrüstung aufrüsten.',
      image: 'assets/img/games/mine-the-asteroids.webp',
      url: 'https://luistico12.github.io/mine-the-asteroids/',
      repo: 'https://github.com/luistico12/mine-the-asteroids',
      tags: ['3D', 'Mining', 'Weltraum'],
      playLabel: 'Mine the Asteroids spielen',
      embedUrl: 'https://luistico12.github.io/mine-the-asteroids/',
      dot: '#ffb454',
      preview: true,
      blocked: false
    }
  };

  var PAGES = { index: 'index.html', datenschutz: 'datenschutz.html', impressum: 'impressum.html' };
  var GAME_ALIASES = { 'letzter-brocken': 'mine-the-asteroids' };
  var HASH_ALIASES = { 'projekt-letzter-brocken': 'projekt-mine-the-asteroids' };

  var SEARCH_INDEX = [
    { title: 'LMC Studio – Start', desc: 'Drei Freunde, kostenlose Browsergames, Minecraft-Plugins und Mods.', cat: 'Bereich', catLabel: 'Start', icon: 'i-sparkles', href: '#start', page: 'index' },
    { title: 'Projekte', desc: 'Alle Browsergames, Paper-Plugins und NeoForge-Mods im Überblick.', cat: 'Bereich', catLabel: 'Übersicht', icon: 'i-folder', href: '#projekte', page: 'index' },
    { title: 'Ant Wars', desc: 'Browsergame: Ameisenkolonie bauen und die Weltkarte erobern.', cat: 'Browsergame', catLabel: 'Spiel', icon: 'i-gamepad', href: '#projekt-antwars', page: 'index', quick: true },
    { title: 'Venus Sweepers', desc: 'Browsergame: Dustronauts – Venus Sweepers. 3D-Saug- und Aufbauspiel auf der Venus: Staub saugen, Kapseln packen, Basis ausbauen.', cat: 'Browsergame', catLabel: 'Spiel', icon: 'i-gamepad', href: '#projekt-venus-sweepers', page: 'index', quick: true },
    { title: 'Mine the Asteroids', desc: 'Browsergame: 3D-Mining im All – Erzadern abbauen, Fracht verkaufen, Ausrüstung aufrüsten.', cat: 'Browsergame', catLabel: 'Spiel', icon: 'i-gamepad', href: '#projekt-mine-the-asteroids', page: 'index', quick: true },
    { title: 'FancyEggs', desc: 'Paper-Plugin: Eier mit individuellen Fähigkeiten und Effekten.', cat: 'Plugin', catLabel: 'Plugin', icon: 'i-plug', href: '#projekt-fancyeggs', page: 'index' },
    { title: 'FancyCrystal', desc: 'Paper-Plugin: Kristalle mit besonderen Kräften für deinen Server.', cat: 'Plugin', catLabel: 'Plugin', icon: 'i-plug', href: '#projekt-fancycrystal', page: 'index' },
    { title: 'FancyClicker', desc: 'Paper-Plugin: Klick-Mechaniken und Belohnungen für Spieler.', cat: 'Plugin', catLabel: 'Plugin', icon: 'i-plug', href: '#projekt-fancyclicker', page: 'index' },
    { title: 'FancyTutorial', desc: 'Paper-Plugin: geführte Tutorials für neue Spieler auf dem Server.', cat: 'Plugin', catLabel: 'Plugin', icon: 'i-plug', href: '#projekt-fancytutorial', page: 'index' },
    { title: 'FancyTagsGUI', desc: 'Paper-Plugin: Tags und Präfixe bequem über ein GUI verwalten.', cat: 'Plugin', catLabel: 'Plugin', icon: 'i-plug', href: '#projekt-fancytagsgui', page: 'index', quick: true },
    { title: 'LMC KeyAll', desc: 'Paper-Plugin: KeyAll-Belohnungen für alle Spieler gleichzeitig.', cat: 'Plugin', catLabel: 'Plugin', icon: 'i-plug', href: '#projekt-lmc-keyall', page: 'index' },
    { title: 'Freelook NeoForge', desc: 'NeoForge-Mod: frei umsehen, ohne die Blickrichtung zu ändern.', cat: 'Mod', catLabel: 'Mod', icon: 'i-puzzle', href: '#projekt-freelook-neoforge', page: 'index', quick: true },
    { title: 'JobHighlight NeoForge', desc: 'NeoForge-Mod: markiert Blöcke und Jobs übersichtlich.', cat: 'Mod', catLabel: 'Mod', icon: 'i-puzzle', href: '#projekt-jobhighlight-neoforge', page: 'index' },
    { title: 'Team', desc: 'Luis D., Eliah Z. und Leander H. – die Gründer hinter LMC Studio.', cat: 'Bereich', catLabel: 'Team', icon: 'i-users', href: '#team', page: 'index' },
    { title: 'Immer kostenlos & Open Source', desc: 'Unser Versprechen: kostenlos, werbefrei, offen und nachvollziehbar.', cat: 'Bereich', catLabel: 'Versprechen', icon: 'i-heart', href: '#opensource', page: 'index', quick: true },
    { title: 'Häufige Fragen', desc: 'Antworten zu Kosten, Accounts, Datenschutz, Nutzung und Technik.', cat: 'Bereich', catLabel: 'FAQ', icon: 'i-info', href: '#faq', page: 'index' },
    { title: 'Kontakt', desc: 'Folge uns auf WhatsApp oder schreib uns über GitHub und Discord.', cat: 'Bereich', catLabel: 'Kontakt', icon: 'i-chat', href: '#kontakt', page: 'index' },
    { title: 'Datenschutzerklärung', desc: 'Informationen zur Verarbeitung personenbezogener Daten.', cat: 'Rechtliches', catLabel: 'Seite', icon: 'i-file', href: 'datenschutz.html', page: '_link' },
    { title: 'Impressum', desc: 'Anbieterkennzeichnung und Kontaktangaben.', cat: 'Rechtliches', catLabel: 'Seite', icon: 'i-file', href: 'impressum.html', page: '_link' },
    { title: 'Verantwortlicher', desc: 'Wer für die Verarbeitung personenbezogener Daten verantwortlich ist.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-users', href: '#verantwortlich', page: 'datenschutz' },
    { title: 'Hosting bei GitHub Pages', desc: 'Wie die Website gehostet wird und welche Daten dabei anfallen.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-server', href: '#hosting', page: 'datenschutz' },
    { title: 'Cookies & lokaler Speicher', desc: 'Welche Cookies und Speicher-Einträge verwendet werden.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-cookie', href: '#cookies', page: 'datenschutz' },
    { title: 'Eingebettete Spiele', desc: 'Spiele laufen auf GitHub Pages; es werden keine externen Tracker geladen.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-gamepad', href: '#spiele', page: 'datenschutz' },
    { title: 'Externe Links', desc: 'GitHub, WhatsApp und Discord – was beim Klick auf externe Links passiert.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-external', href: '#links', page: 'datenschutz' },
    { title: 'Deine Rechte', desc: 'Auskunft, Berichtigung, Löschung, Widerspruch und Beschwerde.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-scale', href: '#rechte', page: 'datenschutz' },
    { title: 'Sicherheit', desc: 'Technische und organisatorische Maßnahmen zum Schutz der Website.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-shield', href: '#sicherheit', page: 'datenschutz' },
    { title: 'Aktualität dieser Erklärung', desc: 'Stand und versionierte Änderungen der Datenschutzerklärung.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-clock', href: '#aktualitaet', page: 'datenschutz' },
    { title: 'Angaben gemäß § 5 DDG', desc: 'Anbieterkennzeichnung für dieses private Projekt.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-file', href: '#angaben', page: 'impressum' },
    { title: 'Kontakt', desc: 'Kontakt über E-Mail, WhatsApp, GitHub und Discord.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-chat', href: '#kontakt', page: 'impressum' },
    { title: 'Anschrift', desc: 'Anschrift für rechtliche Anliegen.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-info', href: '#anschrift', page: 'impressum' },
    { title: 'Inhalt & Haftung', desc: 'Haftung für eigene und fremde Inhalte.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-file', href: '#inhalt', page: 'impressum' },
    { title: 'Links', desc: 'Haftung für Inhalte externer Links.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-external', href: '#links', page: 'impressum' },
    { title: 'Urheberrecht', desc: 'Rechte an Inhalten, Code und Markenzeichen.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-lock', href: '#urheberrecht', page: 'impressum' }
  ];

  function safeStorageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function safeStorageSet(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

  /* ---------- Loader ---------- */
  function initLoader() {
    var root = document.documentElement;
    var loader = $('.loader');
    if (!loader) { root.classList.remove('js-loading'); return; }
    var done = false;
    var hide = function () {
      if (done) return;
      done = true;
      root.classList.remove('js-loading');
      loader.classList.add('is-done');
      window.setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 500);
    };
    var start = Date.now();
    var finish = function () {
      var wait = Math.max(0, 420 - (Date.now() - start));
      window.setTimeout(hide, reduceMotion ? 0 : wait);
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    window.setTimeout(hide, 2600);
  }

  /* ---------- Image fade ---------- */
  function initImages() {
    $$('.game-card__media img').forEach(function (img) {
      var show = function () { img.classList.add('is-loaded'); };
      if (img.complete && img.naturalWidth > 0) { show(); return; }
      img.classList.add('img-fade-ready');
      img.addEventListener('load', show, { once: true });
      img.addEventListener('error', show, { once: true });
    });
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    items.forEach(function (el) { el.classList.add('reveal-init'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Header, progress, rail, back-to-top ---------- */
  function initScrollUi() {
    var header = $('.site-header');
    var bar = $('.scroll-progress span');
    var topBtn = $('.float-top');
    var railFill = $('.section-rail__fill');
    var railDots = $$('.rail-dot');
    var sections = $$('main section[id], .legal-card[id]');
    var navLinks = $$('.nav-link[href^="#"], .mobile-nav a[href^="#"]');
    var ticking = false;

    var getDocHeight = function () {
      return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    var update = function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var ratio = Math.min(1, Math.max(0, y / getDocHeight()));
      if (header) header.classList.toggle('is-scrolled', y > 12);
      if (bar) bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      if (topBtn) topBtn.hidden = y < 520;
      if (railFill) railFill.style.transform = 'scaleY(' + ratio.toFixed(4) + ')';
      if (sections.length) {
        var activeId = sections[0].id;
        var probe = 170;
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top <= probe) activeId = sections[i].id;
        }
        railDots.forEach(function (dot) {
          var on = dot.getAttribute('href') === '#' + activeId;
          dot.classList.toggle('is-active', on);
          if (on) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
        });
        navLinks.forEach(function (link) {
          var target = link.getAttribute('href');
          var on = target === '#' + activeId;
          link.classList.toggle('is-active', on);
          if (on) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
        });
      }
    };
    var onScroll = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', update);
    update();
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    var toggle = $('.menu-toggle');
    var menu = $('#mobile-menu');
    if (!toggle || !menu) return;
    var lastFocus = null;
    var open = function () {
      lastFocus = document.activeElement;
      menu.hidden = false;
      window.requestAnimationFrame(function () { menu.classList.add('is-open'); });
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Menü schließen');
      document.documentElement.classList.add('menu-open');
      var first = $('.mobile-nav a', menu);
      if (first) first.focus();
    };
    var close = function (restore) {
      if (!menu.classList.contains('is-open')) return;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Menü öffnen');
      document.documentElement.classList.remove('menu-open');
      window.setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 320);
      if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus();
    };
    toggle.addEventListener('click', function () {
      if (menu.classList.contains('is-open')) close(); else open();
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { close(false); });
    });
    var backdrop = $('.mobile-menu__backdrop', menu);
    if (backdrop) backdrop.addEventListener('click', function () { close(); });
    document.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        var items = [toggle].concat($$('a[href], button:not([disabled])', menu));
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        var idx = items.indexOf(document.activeElement);
        if (e.shiftKey) {
          if (idx <= 0) { e.preventDefault(); last.focus(); }
        } else if (idx === -1 || idx === items.length - 1) {
          e.preventDefault(); first.focus();
        }
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1060) close(false);
    }, { passive: true });
  }

  /* ---------- Filters ---------- */
  function initFilters() {
    var buttons = $$('.filter-btn');
    if (!buttons.length) return;
    var cards = $$('[data-category]');
    var groups = $$('.project-group');
    var status = $('.filter-status');
    var labels = { all: 'Alle Projekte', games: 'Browsergames', plugins: 'Paper-Plugins', mods: 'NeoForge-Mods' };
    var apply = function (filter) {
      var count = 0;
      cards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !show;
        if (show) count++;
      });
      groups.forEach(function (group) {
        var visible = $$('[data-category]', group).some(function (c) { return !c.hidden; });
        group.hidden = !visible;
      });
      buttons.forEach(function (btn) {
        var on = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (status) status.textContent = count + ' von ' + cards.length + ' Projekten · ' + (labels[filter] || filter);
    };
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.getAttribute('data-filter')); });
    });
    apply('all');
  }

  /* ---------- Hero launcher tabs ---------- */
  function initHeroTabs() {
    var tabs = $$('.hero-tab');
    if (!tabs.length) return;
    var img = $('#hero-preview');
    var kicker = $('#hero-kicker');
    var title = $('#hero-title');
    var desc = $('#hero-desc');
    var play = $('#hero-play');
    var external = $('#hero-external');
    var active = 'mine-the-asteroids';
    tabs.forEach(function (tab) {
      if (tab.getAttribute('aria-selected') === 'true') active = tab.getAttribute('data-game-tab') || active;
    });
    var render = function (slug, focusTab) {
      var g = GAMES[slug];
      if (!g) return;
      active = slug;
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-game-tab') === slug;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (on && focusTab) tab.focus();
      });
      if (kicker) kicker.textContent = g.kicker;
      if (title) title.textContent = g.title;
      if (desc) desc.textContent = g.desc;
      var heroPanel = document.getElementById('hero-panel');
      if (heroPanel) heroPanel.setAttribute('aria-labelledby', 'hero-tab-' + slug);
      if (img && g.image && img.getAttribute('src') !== g.image) {
        img.classList.add('is-swapping');
        window.setTimeout(function () {
          img.src = g.image;
          img.alt = 'Vorschau des Spiels ' + g.title;
          img.classList.remove('is-swapping');
        }, reduceMotion ? 0 : 160);
      }
      if (play) {
        play.setAttribute('data-game', slug);
        var label = $('.btn__label', play);
        if (label) label.textContent = g.playLabel; else play.textContent = g.playLabel;
        play.setAttribute('aria-label', g.playLabel + ' – Vorschau öffnen');
      }
      if (external) external.href = g.repo;
    };
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { render(tab.getAttribute('data-game-tab')); });
      tab.addEventListener('keydown', function (e) {
        var idx = tabs.indexOf(tab);
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          render(next.getAttribute('data-game-tab'), true);
        }
      });
    });
    render(active, false);
  }

  /* ---------- Copy buttons ---------- */
  function initCopy() {
    var toast = $('#toast');
    var toastTimer = null;
    var showToast = function (msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2200);
    };
    var fallbackCopy = function (text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    };
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy') || '';
        var done = function (ok) {
          if (!ok) { showToast('Kopieren hat nicht geklappt – bitte markiere den Text von Hand.'); return; }
          btn.classList.add('is-copied');
          var label = btn.getAttribute('data-copy-label');
          if (label) showToast(label + ' kopiert');
          window.setTimeout(function () { btn.classList.remove('is-copied'); }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
        } else {
          done(fallbackCopy(text));
        }
      });
    });
  }

  /* ---------- Cookie banner ---------- */
  function initCookies() {
    var banner = $('#cookie-banner');
    if (!banner) return;
    var root = document.documentElement;
    var adjust = function () {
      if (!banner.classList.contains('is-visible')) {
        root.style.removeProperty('--banner-offset');
        return;
      }
      var h = banner.offsetHeight || 0;
      root.style.setProperty('--banner-offset', (h + 26) + 'px');
    };
    var show = function () {
      banner.hidden = false;
      window.requestAnimationFrame(function () {
        banner.classList.add('is-visible');
        adjust();
      });
    };
    var hide = function () {
      banner.classList.remove('is-visible');
      root.style.removeProperty('--banner-offset');
      window.setTimeout(function () { banner.hidden = true; }, 320);
    };
    var saved = safeStorageGet(COOKIE_KEY);
    if (!saved) {
      window.setTimeout(show, 800);
    } else {
      banner.hidden = true;
    }
    var accept = $('[data-cookie-accept]', banner);
    if (accept) accept.addEventListener('click', function () {
      safeStorageSet(COOKIE_KEY, 'accepted');
      hide();
    });
    $$('[data-cookie-settings]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        safeStorageSet(COOKIE_KEY, 'settings');
        show();
      });
    });
    window.addEventListener('resize', adjust, { passive: true });
    window.addEventListener('load', function () { window.setTimeout(adjust, 50); });
  }

  /* ---------- FAQ print helpers ---------- */
  function initFaq() {
    var items = $$('.faq-item');
    if (!items.length) return;
    var opened = [];
    window.addEventListener('beforeprint', function () {
      opened = items.filter(function (d) { return d.open; });
      items.forEach(function (d) { d.open = true; });
    });
    window.addEventListener('afterprint', function () {
      items.forEach(function (d) { d.open = opened.indexOf(d) !== -1; });
    });
  }

  /* ---------- Search ---------- */
  function initSearch() {
    var dialog = $('#search-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var input = $('#search-input');
    var resultsEl = $('#search-results');
    var countEl = $('#search-count');
    var emptyEl = $('#search-empty');
    var emptyQuery = $('#search-empty-query');
    var suggest = $('#search-suggest');
    var chipsWrap = $('#search-chips');
    var openers = $$('[data-search-open]');
    var closeBtn = $('[data-search-close]', dialog);
    var current = [];
    var activeIndex = -1;
    var quick = SEARCH_INDEX.filter(function (item) { return item.quick && item.page === 'index'; });

    var resolveHref = function (item) {
      if (item.href.charAt(0) !== '#') return item.href;
      if (item.page === PAGE) return item.href;
      var file = PAGES[item.page] || 'index.html';
      return file + item.href;
    };

    var makeResult = function (item, query, idx) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.className = 'search-result';
      a.href = resolveHref(item);
      a.setAttribute('data-index', String(idx));
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      if (item.page === PAGE && item.href.indexOf('#') === 0) a.setAttribute('data-hash-link', '1');
      var iconWrap = document.createElement('span');
      iconWrap.className = 'search-result__icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'icon');
      var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', 'assets/img/icons.svg#' + item.icon);
      svg.appendChild(use);
      iconWrap.appendChild(svg);
      var bodyEl = document.createElement('span');
      bodyEl.className = 'search-result__body';
      var top = document.createElement('span');
      top.className = 'search-result__top';
      var cat = document.createElement('span');
      cat.className = 'search-result__cat';
      cat.textContent = item.catLabel;
      var title = document.createElement('span');
      title.className = 'search-result__title';
      appendHighlighted(title, item.title, query);
      top.appendChild(cat);
      top.appendChild(title);
      var desc = document.createElement('span');
      desc.className = 'search-result__desc';
      appendHighlighted(desc, item.desc, query);
      bodyEl.appendChild(top);
      bodyEl.appendChild(desc);
      var arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arrow.setAttribute('class', 'icon search-result__arrow');
      arrow.setAttribute('aria-hidden', 'true');
      var arrowUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      arrowUse.setAttribute('href', 'assets/img/icons.svg#i-arrow-right');
      arrow.appendChild(arrowUse);
      a.appendChild(iconWrap);
      a.appendChild(bodyEl);
      a.appendChild(arrow);
      li.setAttribute('role', 'presentation');
      li.appendChild(a);
      return li;
    };

    var appendHighlighted = function (el, text, query) {
      if (!query) { el.textContent = text; return; }
      var lower = text.toLowerCase();
      var q = query.toLowerCase();
      var pos = 0;
      var idx;
      while ((idx = lower.indexOf(q, pos)) !== -1) {
        if (idx > pos) el.appendChild(document.createTextNode(text.slice(pos, idx)));
        var mark = document.createElement('mark');
        mark.textContent = text.slice(idx, idx + q.length);
        el.appendChild(mark);
        pos = idx + q.length;
      }
      if (pos < text.length) el.appendChild(document.createTextNode(text.slice(pos)));
    };

    var setActive = function (index, scroll) {
      if (!current.length) return;
      activeIndex = (index + current.length) % current.length;
      $$('.search-result', resultsEl).forEach(function (a, i) {
        var on = i === activeIndex;
        a.classList.toggle('is-active', on);
        a.setAttribute('aria-selected', on ? 'true' : 'false');
        if (on) {
          input.setAttribute('aria-activedescendant', a.id);
          if (scroll && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' });
        }
      });
      if (activeIndex < 0) input.removeAttribute('aria-activedescendant');
    };

    var render = function (query) {
      var q = (query || '').trim().toLowerCase();
      if (!q) {
        current = SEARCH_INDEX.slice(0, 8);
      } else {
        var titleHits = [];
        var otherHits = [];
        SEARCH_INDEX.forEach(function (item) {
          var hay = (item.title + ' ' + item.desc + ' ' + item.cat + ' ' + item.catLabel).toLowerCase();
          if (hay.indexOf(q) === -1) return;
          if (item.title.toLowerCase().indexOf(q) !== -1) titleHits.push(item); else otherHits.push(item);
        });
        current = titleHits.concat(otherHits);
      }
      resultsEl.textContent = '';
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');
      if (suggest) suggest.hidden = !!q;
      if (countEl) {
        countEl.hidden = false;
        countEl.textContent = q ? current.length + ' Treffer' : 'Schnellzugriff';
      }
      if (emptyEl) emptyEl.hidden = current.length !== 0;
      if (emptyQuery) emptyQuery.textContent = query || '';
      current.forEach(function (item, i) {
        var node = makeResult(item, q, i);
        var a = node.firstChild;
        a.id = 'search-result-' + i;
        resultsEl.appendChild(node);
      });
      if (current.length) setActive(0, false);
    };

    var open = function (preset) {
      if (!dialog.open) dialog.showModal();
      document.documentElement.classList.add('dialog-open');
      input.value = preset || '';
      render(input.value);
      window.setTimeout(function () { input.focus(); input.select(); }, 30);
    };
    var close = function () {
      if (dialog.open) dialog.close();
    };
    var go = function (item) {
      close();
      if (item.href.charAt(0) === '#' && item.page === PAGE) {
        goToHash(item.href.slice(1));
      } else {
        window.location.href = resolveHref(item);
      }
    };

    if (chipsWrap) {
      quick.forEach(function (item) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'search-chip';
        chip.textContent = item.title;
        chip.addEventListener('click', function () { input.value = item.title; render(input.value); input.focus(); });
        chipsWrap.appendChild(chip);
      });
    }

    openers.forEach(function (btn) {
      btn.addEventListener('click', function () { open(); });
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) close();
    });
    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('dialog-open');
    });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (!current.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIndex + 1, true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIndex - 1, true); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeIndex >= 0 && current[activeIndex]) go(current[activeIndex]);
      }
    });
    input.addEventListener('input', function () { render(input.value); });
    resultsEl.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('.search-result') : null;
      if (!link) return;
      if (link.hasAttribute('data-hash-link')) {
        e.preventDefault();
        var idx = parseInt(link.getAttribute('data-index'), 10);
        if (current[idx]) go(current[idx]);
      } else {
        close();
      }
    });
    resultsEl.addEventListener('mousemove', function (e) {
      var link = e.target.closest ? e.target.closest('.search-result') : null;
      if (!link) return;
      var idx = parseInt(link.getAttribute('data-index'), 10);
      if (!isNaN(idx) && idx !== activeIndex) setActive(idx, false);
    });
    document.addEventListener('keydown', function (e) {
      var target = e.target;
      var typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        open();
        return;
      }
      if (e.key === '/' && !typing && !dialog.open && !(document.documentElement.classList.contains('menu-open'))) {
        e.preventDefault();
        open();
      }
    });
    var params = null;
    try { params = new URLSearchParams(window.location.search); } catch (e) {}
    if (params && params.get('q')) {
      var preset = params.get('q');
      window.setTimeout(function () { open(preset); }, 350);
    }
  }

  /* ---------- Game player ---------- */
  function initGamePlayer() {
    var dialog = $('#game-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var panelTitle = $('#game-title');
    var panelKicker = $('#game-kicker');
    var stage = $('#game-stage');
    var loading = $('#player-loading');
    var loadingTitle = $('#player-loading-title');
    var blocked = $('#player-blocked');
    var blockedTitle = $('#player-blocked-title');
    var blockedText = $('#player-blocked-text');
    var infoDesc = $('#game-desc');
    var infoTags = $('#game-tags');
    var directLink = $('#game-direct');
    var externalLink = $('#game-external');
    var repoLink = $('#game-repo');
    var copyBtn = $('#game-copy');
    var frame = $('#game-frame');
    var closeBtn = $('[data-game-close]', dialog);
    var currentSlug = null;
    var loadTimer = null;
    var closedByUs = false;

    var setLink = function (el, href) { if (el) el.href = href; };

    var configure = function (slug) {
      var g = GAMES[slug];
      if (!g) return null;
      currentSlug = slug;
      if (panelTitle) panelTitle.textContent = g.title;
      if (panelKicker) panelKicker.textContent = g.kicker;
      if (infoDesc) infoDesc.textContent = g.desc;
      if (infoTags) {
        infoTags.textContent = '';
        g.tags.forEach(function (t) {
          var li = document.createElement('li');
          li.className = 'tag';
          li.textContent = t;
          infoTags.appendChild(li);
        });
      }
      setLink(directLink, g.url);
      setLink(externalLink, g.url);
      setLink(repoLink, g.repo);
      var loadFallback = $('#game-load-fallback');
      if (loadFallback) loadFallback.href = g.url;
      var blockedOpen = $('#game-blocked-open');
      if (blockedOpen) blockedOpen.href = g.url;
      var blockedCopy = $('#game-blocked-copy');
      if (blockedCopy) {
        blockedCopy.setAttribute('data-copy', g.url);
        blockedCopy.setAttribute('data-copy-label', g.title + '-Link');
      }
      if (copyBtn) {
        copyBtn.setAttribute('data-copy', g.url);
        copyBtn.setAttribute('data-copy-label', g.title + '-Link');
        copyBtn.setAttribute('aria-label', 'Direkten Link zu ' + g.title + ' kopieren');
      }
      var isBlocked = !!g.blocked || !g.embedUrl;
      stage.hidden = false;
      frame.hidden = isBlocked;
      if (loading) loading.hidden = true;
      if (blocked) blocked.hidden = !isBlocked;
      if (isBlocked) {
        if (blockedTitle) blockedTitle.textContent = g.title + ' läuft im eigenen Tab';
        if (blockedText) blockedText.textContent = g.blockedText;
        frame.removeAttribute('src');
        frame.setAttribute('title', 'Spielbereich');
        return g;
      }
      if (loadingTitle) loadingTitle.textContent = g.title + ' wird geladen …';
      if (loading) loading.hidden = false;
      frame.setAttribute('title', g.title + ' – spielbares Browsergame');
      frame.setAttribute('allow', 'fullscreen; autoplay; gamepad');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock');
      frame.setAttribute('src', g.url);
      window.clearTimeout(loadTimer);
      loadTimer = window.setTimeout(function () { if (loading) loading.hidden = true; }, 6000);
      return g;
    };

    var show = function (slug, fromHash) {
      var g = GAMES[slug];
      if (!g) return;
      configure(slug);
      if (!dialog.open) dialog.showModal();
      document.documentElement.classList.add('dialog-open');
      if (!fromHash) {
        var hash = '#game/' + slug;
        if (window.location.hash !== hash) {
          try { history.pushState({ game: slug }, '', hash); } catch (e) { window.location.hash = hash; }
        }
      }
    };

    var hide = function (updateHash) {
      if (!dialog.open) return;
      closedByUs = true;
      dialog.close();
      closedByUs = false;
      if (updateHash && window.location.hash.indexOf('#game/') === 0) {
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { window.location.hash = ''; }
      }
    };

    var cleanup = function () {
      window.clearTimeout(loadTimer);
      frame.removeAttribute('src');
      frame.setAttribute('title', 'Spielbereich');
      currentSlug = null;
    };

    if (frame) {
      frame.addEventListener('load', function () {
        if (currentSlug && loading) {
          window.clearTimeout(loadTimer);
          loading.hidden = true;
        }
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', function () { hide(true); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) hide(true);
    });
    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      hide(true);
    });
    dialog.addEventListener('close', function () {
      cleanup();
      document.documentElement.classList.remove('dialog-open');
    });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); hide(true); }
    });

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest ? e.target.closest('[data-game]') : null;
      if (!trigger) return;
      var slug = trigger.getAttribute('data-game');
      if (!GAMES[slug]) return;
      if (trigger.tagName === 'A' && trigger.target === '_blank') return;
      e.preventDefault();
      show(slug, false);
    });

    var syncFromHash = function () {
      var h = window.location.hash || '';
      var m = h.match(/^#game\/([a-z0-9-]+)$/);
      var slug = m ? (GAME_ALIASES[m[1]] || m[1]) : null;
      if (slug && GAMES[slug]) {
        if (m[1] !== slug) {
          try { history.replaceState({ game: slug }, '', '#game/' + slug); } catch (e) {}
        }
        show(slug, true);
      } else if (dialog.open && !closedByUs) {
        hide(false);
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    syncFromHash();
  }

  /* ---------- Global hash navigation ---------- */
  function goToHash(id, opts) {
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    var menuOpen = document.documentElement.classList.contains('menu-open');
    if (menuOpen) document.documentElement.classList.remove('menu-open');
    var openSearch = document.getElementById('search-dialog');
    if (openSearch && openSearch.open) openSearch.close();
    var options = opts || {};
    window.requestAnimationFrame(function () {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (options.focus && target.focus) target.focus({ preventScroll: true });
      if (!options.skip) {
        target.classList.remove('is-flash');
        void target.offsetWidth;
        target.classList.add('is-flash');
        window.setTimeout(function () { target.classList.remove('is-flash'); }, 1900);
      }
      if (!options.noHistory) {
        try { history.replaceState(null, '', '#' + id); } catch (e) {}
      }
    });
  }
  function initHashLinks() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || href === '#' || href.indexOf('#game/') === 0) return;
      if (link.hasAttribute('data-game') || link.hasAttribute('data-search-open') || link.getAttribute('data-cookie-settings') !== null) return;
      var id = HASH_ALIASES[href.slice(1)] || href.slice(1);
      if (!document.getElementById(id)) return;
      e.preventDefault();
      var isSkip = link.classList.contains('skip-link');
      goToHash(id, { skip: isSkip, noHistory: isSkip, focus: isSkip });
    });
    if (window.location.hash && window.location.hash.indexOf('#game/') !== 0) {
      var rawId = window.location.hash.slice(1);
      var id = HASH_ALIASES[rawId] || rawId;
      window.setTimeout(function () {
        var el = document.getElementById(id);
        if (el) {
          if (rawId !== id) { try { history.replaceState(null, '', '#' + id); } catch (e) {} }
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
          el.classList.add('is-flash');
          window.setTimeout(function () { el.classList.remove('is-flash'); }, 1900);
        }
      }, 350);
    }
  }

  /* ---------- Legal TOC scrollspy ---------- */
  function initLegalToc() {
    var tocLinks = $$('.legal-toc a[href^="#"]');
    if (!tocLinks.length) return;
    var ids = tocLinks.map(function (a) { return a.getAttribute('href').slice(1); });
    var cards = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!cards.length) return;
    var ticking = false;
    var update = function () {
      ticking = false;
      var activeId = cards[0].id;
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getBoundingClientRect().top <= 168) activeId = cards[i].id;
      }
      var atBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 8);
      if (atBottom) activeId = cards[cards.length - 1].id;
      tocLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + activeId;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    };
    var onScroll = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', update);
    update();
  }

  /* ---------- Footer year ---------- */
  function initFooter() {
    $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  function init() {
    initLoader();
    initImages();
    initReveal();
    initScrollUi();
    initMobileMenu();
    initFilters();
    initHeroTabs();
    initCopy();
    initCookies();
    initFaq();
    initSearch();
    initGamePlayer();
    initHashLinks();
    initLegalToc();
    initFooter();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
