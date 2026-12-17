/* ==========================================================================
   LMC Studio – Interaktionen
   Kein Framework, keine Abhängigkeiten: Theme, Navigation, Suche,
   Projektfilter, Spiel-Player, FAQ-Akkordeon und kleine UI-Effekte.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var storage = {
    get: function (key) {
      try { return window.localStorage.getItem(key); } catch (err) { return null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, value); } catch (err) { /* Speicher nicht verfügbar */ }
    }
  };

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* -----------------------------------------------------------------------
     Theme (hell / dunkel)
     ----------------------------------------------------------------------- */
  var THEME_KEY = 'lmc-theme';
  var themeMeta = $('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#f4f1e8' : '#0d0f16');
    var icon = theme === 'light' ? '#i-moon' : '#i-sun';
    $$('[data-theme-toggle] .icon use').forEach(function (use) {
      use.setAttribute('href', 'assets/img/icons.svg' + icon);
    });
  }

  function initTheme() {
    var saved = storage.get(THEME_KEY);
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = (saved === 'light' || saved === 'dark') ? saved : (prefersLight ? 'light' : 'dark');
    applyTheme(theme);
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(next);
        storage.set(THEME_KEY, next);
      });
    });
  }

  /* -----------------------------------------------------------------------
     Mobile Navigation
     ----------------------------------------------------------------------- */
  function initMobileNav() {
    var toggle = $('[data-nav-toggle]');
    var menu = $('#mobile-menu');
    if (!toggle || !menu) return;
    var supportsInert = 'inert' in menu;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      menu.hidden = !open;
      doc.body.classList.toggle('nav-open', open);
      if (supportsInert) {
        if (open) menu.removeAttribute('inert');
        else menu.setAttribute('inert', '');
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', menu).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
    });
    setOpen(false);
  }

  /* -----------------------------------------------------------------------
     Header-Zustand beim Scrollen + Zurück-nach-oben-Button
     ----------------------------------------------------------------------- */
  function initScrollUi() {
    var header = $('.site-header');
    var topBtn = $('.float-top');
    var ticking = false;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 12);
      if (topBtn) topBtn.hidden = y < 500;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });
    onScroll();

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* -----------------------------------------------------------------------
     Reveal-Animationen
     ----------------------------------------------------------------------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* -----------------------------------------------------------------------
     Aktive Navigation beim Scrollen
     ----------------------------------------------------------------------- */
  function initScrollSpy() {
    var links = $$('.site-nav a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = doc.getElementById(id);
      if (section) map[id] = link;
    });
    var ids = Object.keys(map);
    if (!ids.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.classList.remove('is-active'); link.removeAttribute('aria-current'); });
        var active = map[entry.target.id];
        if (active) { active.classList.add('is-active'); active.setAttribute('aria-current', 'location'); }
        var parentMenu = entry.target.closest('.mobile-menu');
        if (parentMenu) {
          $$('.mobile-menu > a').forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
          if (active) { active.classList.add('is-active'); active.setAttribute('aria-current', 'location'); }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(function (id) { observer.observe(doc.getElementById(id)); });
  }

  /* -----------------------------------------------------------------------
     Hero-Launcher: Tabs, Tastatur, Spiel-Dialog
     ----------------------------------------------------------------------- */
  var GAMES = {
    'antwars': {
      title: 'Ant Wars',
      kicker: 'Browsergame · Echtzeit-Strategie',
      desc: 'Ein schnelles Echtzeit-Strategiespiel im Ameisenreich: Sammle Ressourcen, baue dein Nest aus und schicke deine Kolonien in den Kampf gegen gegnerische Ameisenvölker.',
      tags: ['Strategie', 'Echtzeit', 'Kostenlos'],
      icon: 'i-gamepad',
      version: 'v1.0',
      status: 'Beta · spielbar',
      statusClass: 'is-open',
      image: 'assets/img/games/antwars.jpg',
      alt: 'Ant Wars – Ameisen-Strategiespiel im Browser',
      playLabel: 'Ant Wars spielen',
      playUrl: 'https://luistico12.github.io/antwars/',
      repoUrl: 'https://github.com/luistico12/antwars',
      cta: 'Kostenlos spielen'
    },
    'venus-sweepers': {
      title: 'Venus Sweepers',
      kicker: 'Browsergame · Arcade-Action',
      desc: 'Ein Arcade-Browsergame im Neon-Retro-Look: Du fliegst ein Schiff durch endlose, immer dichtere Asteroidenfelder, weichst aus und jagst nach dem Highscore.',
      tags: ['Arcade', 'Action', 'Highscore'],
      icon: 'i-gamepad',
      version: 'v1.0',
      status: 'Beta · spielbar',
      statusClass: 'is-open',
      image: 'assets/img/games/venus-sweepers.webp',
      alt: 'Venus Sweepers – Arcade-Weltraumspiel im Browser',
      playLabel: 'Venus Sweepers spielen',
      playUrl: 'https://luistico12.github.io/VSW/',
      repoUrl: 'https://github.com/luistico12/VSW',
      cta: 'Kostenlos spielen'
    },
    'mine-the-asteroids': {
      title: 'Mine the Asteroids',
      kicker: 'Browsergame · 3D-Mining',
      desc: 'Ein 3D-Browsergame im Low-Poly-Look: Du fliegst mit deinem Schiff zu Asteroiden, baust Erze ab und verbesserst dein Schiff Stück für Stück.',
      tags: ['3D', 'Weltraum', 'Mining'],
      icon: 'i-gamepad',
      version: 'v1.0',
      status: 'Beta · spielbar',
      statusClass: 'is-open',
      image: 'assets/img/games/mine-the-asteroids.webp',
      alt: 'Mine the Asteroids – 3D-Mining-Spiel im Browser',
      playLabel: 'Mine the Asteroids spielen',
      playUrl: 'https://luistico12.github.io/mine-the-asteroids/',
      repoUrl: 'https://github.com/luistico12/mine-the-asteroids',
      cta: 'Kostenlos spielen'
    }
  };

  var gameDialog = $('#game-dialog');
  var activeGame = 'mine-the-asteroids';

  function setHeroPanel(key, animate) {
    var game = GAMES[key];
    if (!game) return;
    activeGame = key;

    $$('[data-game-tab]').forEach(function (tab) {
      var selected = tab.getAttribute('data-game-tab') === key;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    var panel = $('#hero-panel');
    if (panel) {
      panel.setAttribute('data-active-game', key);
      if (animate && !reduceMotion) {
        panel.classList.remove('is-switching');
        void panel.offsetWidth;
        panel.classList.add('is-switching');
      }
    }

    var title = $('#hero-title');
    if (title) title.textContent = game.title;
    var kicker = $('#hero-kicker');
    if (kicker) kicker.textContent = game.kicker;
    $$('[data-hero-desc]').forEach(function (desc) {
      desc.hidden = desc.getAttribute('data-hero-desc') !== key;
    });
    var img = $('#hero-image');
    if (img) {
      img.src = game.image;
      img.alt = game.alt;
      img.setAttribute('width', '640');
      img.setAttribute('height', '400');
    }
    var play = $('#hero-play');
    if (play) play.setAttribute('data-game', key);
    var playLabel = $('#hero-play-label');
    if (playLabel) playLabel.textContent = game.playLabel;
    var repo = $('#hero-repo');
    if (repo) repo.href = game.repoUrl;

    $$('[data-hero-meta="version"]').forEach(function (el) { el.textContent = game.version; });
    $$('[data-hero-meta="status"]').forEach(function (el) {
      el.textContent = game.status;
      el.classList.remove('is-open', 'is-beta');
      if (game.statusClass) el.classList.add(game.statusClass);
    });
  }

  function initHeroTabs() {
    var tabs = $$('[data-game-tab]');
    if (!tabs.length) return;

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        setHeroPanel(tab.getAttribute('data-game-tab'), true);
      });
    });

    $$('[data-game-tab]').forEach(function (tab) {
      tab.addEventListener('keydown', function (e) {
        var dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0);
        if (!dir) return;
        e.preventDefault();
        var next = tabs[(tabs.indexOf(tab) + dir + tabs.length) % tabs.length];
        next.focus();
        setHeroPanel(next.getAttribute('data-game-tab'), true);
      });
    });

    setHeroPanel(activeGame, false);
  }

  /* -----------------------------------------------------------------------
     Spiel-Dialog (iframe-Player mit Ladezustand und Fallback)
     ----------------------------------------------------------------------- */
  function initGameDialog() {
    if (!gameDialog) return;
    var frame = $('#game-frame');
    var stage = $('#game-stage');
    var loading = $('#player-loading');
    var blocked = $('#player-blocked');
    var title = $('#game-title');
    var desc = $('#game-desc');
    var tags = $('#game-tags');
    var direct = $('#game-direct');
    var repo = $('#game-repo');
    var copyBtn = $('#game-copy');
    var fallback = $('#game-load-fallback');
    var blockedOpen = $('#game-blocked-open');
    var blockedCopy = $('#game-blocked-copy');
    var loadTimer = null;
    var blockTimer = null;
    var lastFocus = null;

    function setDialogState(state) {
      if (stage) stage.setAttribute('data-state', state);
      if (loading) loading.hidden = state !== 'loading';
      if (blocked) blocked.hidden = state !== 'blocked';
      if (frame) frame.hidden = state !== 'ready';
    }

    function openGame(key) {
      var game = GAMES[key];
      if (!game) return;
      lastFocus = doc.activeElement;
      title.textContent = game.title;
      desc.textContent = game.desc;
      tags.innerHTML = '';
      game.tags.forEach(function (tag) {
        var li = doc.createElement('li');
        li.className = 'chip';
        li.textContent = tag;
        tags.appendChild(li);
      });
      direct.href = game.playUrl;
      repo.href = game.repoUrl;
      if (copyBtn) { copyBtn.setAttribute('data-copy', game.playUrl); copyBtn.setAttribute('data-copy-label', 'Spiel-Link'); }
      if (fallback) fallback.href = game.playUrl;
      if (blockedOpen) blockedOpen.href = game.playUrl;
      if (blockedCopy) { blockedCopy.setAttribute('data-copy', game.playUrl); blockedCopy.setAttribute('data-copy-label', 'Spiel-Link'); }
      if (doc.title) doc.title = game.title + ' spielen – LMC Studio';

      window.clearTimeout(loadTimer);
      window.clearTimeout(blockTimer);
      setDialogState('loading');
      frame.removeAttribute('src');
      if (typeof gameDialog.showModal === 'function') gameDialog.showModal();
      else gameDialog.setAttribute('open', '');
      frame.src = game.playUrl;

      loadTimer = window.setTimeout(function () {
        if (gameDialog.open && stage && stage.getAttribute('data-state') === 'loading') {
          frame.hidden = false;
          if (loading) loading.hidden = true;
          stage.setAttribute('data-state', 'ready');
        }
      }, 9000);

      blockTimer = window.setTimeout(function () {
        try {
          if (frame.contentDocument && frame.contentDocument.body && frame.contentDocument.body.childElementCount === 0 && (!frame.contentDocument.body.textContent || !frame.contentDocument.body.textContent.trim())) {
            setDialogState('blocked');
          }
        } catch (err) { /* Cross-Origin: Inhalt ist geladen */ }
      }, 4000);
    }

    function closeGame() {
      window.clearTimeout(loadTimer);
      window.clearTimeout(blockTimer);
      if (typeof gameDialog.close === 'function') gameDialog.close();
      else gameDialog.removeAttribute('open');
    }

    frame.addEventListener('load', function () {
      if (!frame.getAttribute('src')) return;
      window.clearTimeout(loadTimer);
      window.setTimeout(function () {
        if (stage && stage.getAttribute('data-state') === 'loading') setDialogState('ready');
      }, 350);
    });

    gameDialog.addEventListener('click', function (e) {
      var rect = gameDialog.getBoundingClientRect();
      var inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      if (!inside) closeGame();
    });

    gameDialog.addEventListener('close', function () {
      window.clearTimeout(loadTimer);
      window.clearTimeout(blockTimer);
      frame.removeAttribute('src');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    });

    $$('[data-game]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openGame(btn.getAttribute('data-game'));
      });
    });

    $$('[data-game-close]').forEach(function (btn) {
      btn.addEventListener('click', closeGame);
    });
  }

  /* -----------------------------------------------------------------------
     Kopieren (Clipboard mit Fallback)
     ----------------------------------------------------------------------- */
  var toastTimer = null;
  function showToast(message) {
    var toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var area = doc.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = doc.execCommand('copy'); } catch (err) { ok = false; }
    doc.body.removeChild(area);
    return ok;
  }

  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-copy');
        var label = btn.getAttribute('data-copy-label') || 'Link';
        copyText(value).then(function (ok) {
          showToast(ok ? label + ' kopiert' : 'Kopieren nicht möglich – bitte manuell markieren');
        });
      });
    });
  }

  /* -----------------------------------------------------------------------
     Projektfilter
     ----------------------------------------------------------------------- */
  function initProjectFilter() {
    var buttons = $$('[data-filter]');
    var cards = $$('[data-project]');
    var status = $('#projects-status');
    if (!buttons.length || !cards.length) return;

    function apply(filter) {
      var visible = 0;
      cards.forEach(function (card) {
        var cats = (card.getAttribute('data-project') || '').split(' ');
        var show = filter === 'all' || cats.indexOf(filter) !== -1;
        card.hidden = !show;
        if (show) visible++;
      });
      buttons.forEach(function (btn) {
        var selected = btn.getAttribute('data-filter') === filter;
        btn.setAttribute('aria-pressed', String(selected));
        btn.classList.toggle('is-active', selected);
      });
      if (status) status.textContent = visible + (visible === 1 ? ' Projekt angezeigt' : ' Projekte angezeigt');
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.getAttribute('data-filter')); });
    });
    apply('all');
  }

  /* -----------------------------------------------------------------------
     Suche
     ----------------------------------------------------------------------- */
  var SEARCH_INDEX = [
    { title: 'Mine the Asteroids', desc: '3D-Browsergame im Low-Poly-Look: Asteroiden abbauen und das Schiff verbessern.', cat: 'Browsergame', catLabel: 'Browsergame', icon: 'i-gamepad', href: '#projekte-games', page: 'index', keywords: 'mine asteroids mining 3d weltraum low poly asteroiden erze raumschiff' },
    { title: 'Ant Wars', desc: 'Echtzeit-Strategiespiel im Ameisenreich: Ressourcen sammeln, Nest ausbauen, Kolonien in den Kampf schicken.', cat: 'Browsergame', catLabel: 'Browsergame', icon: 'i-gamepad', href: '#projekte-games', page: 'index', keywords: 'ant wars ameisen strategie echtzeit nest kolonien ressourcen' },
    { title: 'Venus Sweepers', desc: 'Arcade-Browsergame im Neon-Retro-Look: durch Asteroidenfelder fliegen und Highscores jagen.', cat: 'Browsergame', catLabel: 'Browsergame', icon: 'i-gamepad', href: '#projekte-games', page: 'index', keywords: 'venus sweepers arcade retro neon highscore asteroiden' },
    { title: 'Paper-Plugins', desc: 'Minecraft-Plugins für Paper-Server: LootDrop, CartLift, SlimeBounds, PicoHop und TNT-Tag.', cat: 'Paper-Plugin', catLabel: 'Paper-Plugin', icon: 'i-plug', href: '#projekte-plugins', page: 'index', keywords: 'minecraft paper plugin plugins bukkit spigot server lootdrop cartlift slimebounds picohop tnt tag' },
    { title: 'NeoForge-Mods', desc: 'Mods für NeoForge: Backrooms Portal, CoordRemover, Custom Trades und Unbreakable Mod.', cat: 'NeoForge-Mod', catLabel: 'NeoForge-Mod', icon: 'i-puzzle', href: '#projekte-mods', page: 'index', keywords: 'minecraft neoforge forge mod mods backrooms coordremover custom trades unbreakable' },
    { title: 'LootDrop', desc: 'Lässt Blöcke und Mobs in Minecraft individuelle Beute fallen.', cat: 'Paper-Plugin', catLabel: 'Paper-Plugin', icon: 'i-plug', href: '#projekte-plugins', page: 'index', keywords: 'loot drop paper plugin minecraft beute' },
    { title: 'CartLift', desc: 'Transportiert einen Spieler in einer Lore durch die Welt.', cat: 'Paper-Plugin', catLabel: 'Paper-Plugin', icon: 'i-plug', href: '#projekte-plugins', page: 'index', keywords: 'cart lift lore minecart paper plugin' },
    { title: 'SlimeBounds', desc: 'Legt fest, wo Slimes spawnen dürfen.', cat: 'Paper-Plugin', catLabel: 'Paper-Plugin', icon: 'i-plug', href: '#projekte-plugins', page: 'index', keywords: 'slime bounds paper plugin spawn' },
    { title: 'PicoHop', desc: 'Kleines Sprung-Plugin für Paper-Server.', cat: 'Paper-Plugin', catLabel: 'Paper-Plugin', icon: 'i-plug', href: '#projekte-plugins', page: 'index', keywords: 'pico hop paper plugin springen' },
    { title: 'TNT-Tag', desc: 'Führt Spieler über die Runde an ein Ziel.', cat: 'Paper-Plugin', catLabel: 'Paper-Plugin', icon: 'i-plug', href: '#projekte-plugins', page: 'index', keywords: 'tnt tag paper plugin' },
    { title: 'Backrooms Portal', desc: 'NeoForge-Mod mit einem Portal in die Backrooms.', cat: 'NeoForge-Mod', catLabel: 'NeoForge-Mod', icon: 'i-puzzle', href: '#projekte-mods', page: 'index', keywords: 'backrooms portal neoforge mod' },
    { title: 'CoordRemover', desc: 'Blendet Koordinaten in Minecraft aus.', cat: 'NeoForge-Mod', catLabel: 'NeoForge-Mod', icon: 'i-puzzle', href: '#projekte-mods', page: 'index', keywords: 'coordremover koordinaten neoforge mod' },
    { title: 'Custom Trades', desc: 'Eigene Tauschgeschäfte für Dorfbewohner.', cat: 'NeoForge-Mod', catLabel: 'NeoForge-Mod', icon: 'i-puzzle', href: '#projekte-mods', page: 'index', keywords: 'custom trades handel dorfbewohner villager neoforge mod' },
    { title: 'Unbreakable Mod', desc: 'Macht Werkzeuge und Rüstung unzerbrechlich.', cat: 'NeoForge-Mod', catLabel: 'NeoForge-Mod', icon: 'i-puzzle', href: '#projekte-mods', page: 'index', keywords: 'unbreakable unzerstörbar neoforge mod' },
    { title: 'Projekte', desc: 'Alle Browsergames, Paper-Plugins und NeoForge-Mods im Überblick – filterbar nach Kategorie.', cat: 'Bereich', catLabel: 'Bereich', icon: 'i-grid', href: '#projekte', page: 'index' },
    { title: 'Team', desc: 'Luis, Eliah und Leander bauen gemeinsam Browsergames; Luis zusätzlich Paper-Plugins und NeoForge-Mods.', cat: 'Bereich', catLabel: 'Bereich', icon: 'i-users', href: '#team', page: 'index' },
    { title: 'Open Source', desc: 'Unsere Projekte sind quelloffen auf GitHub – MIT-Lizenz, forken und anpassen erlaubt. Lizenz-Übersicht.', cat: 'Bereich', catLabel: 'Bereich', icon: 'i-code', href: '#opensource', page: 'index' },
    { title: 'Häufige Fragen', desc: 'Kosten, Konto, Datenschutz, Nutzung, Fehler melden und neue Projekte – kurz beantwortet.', cat: 'Bereich', catLabel: 'Bereich', icon: 'i-help', href: '#faq', page: 'index' },
    { title: 'Kontakt', desc: 'Folge uns auf WhatsApp oder schreib uns über GitHub und Discord.', cat: 'Bereich', catLabel: 'Kontakt', icon: 'i-chat', href: '#kontakt', page: 'index' },
    { title: 'Datenschutz', desc: 'Datenschutzerklärung: Hosting über GitHub Pages, lokale Spielstände, einwilligungsfreie Cookies.', cat: 'Bereich', catLabel: 'Rechtliches', icon: 'i-lock', href: 'datenschutz.html', page: 'index' },
    { title: 'Impressum', desc: 'Anbieterkennzeichnung und Kontakt laut § 5 DDG.', cat: 'Bereich', catLabel: 'Rechtliches', icon: 'i-file', href: 'impressum.html', page: 'index' },
    { title: 'LMC Studio – Start', desc: 'Browsergames und Minecraft-Projekte von drei Freunden – kostenlos, ohne Tracking, Open Source.', cat: 'Startseite', catLabel: 'Startseite', icon: 'i-home', href: '#start', page: 'index' },
    { title: 'Spiel-Player', desc: 'LMC Studio Spiel-Player: Spiele direkt auf der Website im Fenster starten oder in einem neuen Tab öffnen.', cat: 'Spiel-Player', catLabel: 'Spiel-Player', icon: 'i-gamepad', href: '#projekte-games', page: 'index', keywords: 'player iframe vollbild spielen spiel' },
    { title: 'Startseite – Kurzübersicht', desc: 'Browsergames, Plugins und Mods von LMC Studio – kostenlos, ohne Tracking, Open Source.', cat: 'Startseite', catLabel: 'Startseite', icon: 'i-home', href: 'index.html#start', page: 'impressum' },
    { title: 'Kontakt', desc: 'Kontakt über GitHub, Discord, E-Mail oder die unten stehende Anschrift.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-chat', href: '#kontakt', page: 'impressum' },
    { title: 'Haftung für Inhalte & Links', desc: 'Haftungsausschluss für eigene Inhalte, externe Links und Urheberrecht.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-file', href: '#haftung', page: 'impressum' },
    { title: 'Urheberrecht', desc: 'Urheber- und Leistungsschutzrechte an Inhalten dieser Website.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-file', href: '#urheberrecht', page: 'impressum' },
    { title: 'Startseite – Kurzübersicht', desc: 'Browsergames, Plugins und Mods von LMC Studio – kostenlos, ohne Tracking, Open Source.', cat: 'Startseite', catLabel: 'Startseite', icon: 'i-home', href: 'index.html#start', page: 'datenschutz' },
    { title: 'Verantwortlicher', desc: 'Verantwortlich für die Datenverarbeitung auf dieser Website.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-lock', href: '#verantwortlicher', page: 'datenschutz' },
    { title: 'Hosting über GitHub Pages', desc: 'Die Website wird bei GitHub Pages gehostet. GitHub verarbeitet technisch notwendige Verbindungsdaten.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-lock', href: '#hosting', page: 'datenschutz' },
    { title: 'Cookies & lokale Speicherung', desc: 'Keine Tracking-Cookies. Lokaler Speicher für Theme, Cookie-Hinweis und Spielstände.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-cookie', href: '#cookies', page: 'datenschutz' },
    { title: 'Eingebettete Spiele', desc: 'Eigene Anwendungen: Venus Sweepers und Mine the Asteroids lokal, Ant Wars mit eigenem Backend.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-gamepad', href: '#spiele', page: 'datenschutz' },
    { title: 'Externe Links', desc: 'GitHub, WhatsApp und Discord – was beim Klick auf externe Links passiert.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-external', href: '#links', page: 'datenschutz' },
    { title: 'Rechte & Beschwerde', desc: 'Auskunft, Berichtigung, Löschung, Widerspruch und Beschwerderecht.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-lock', href: '#rechte', page: 'datenschutz' },
    { title: 'Aktualität', desc: 'Stand der Datenschutzerklärung und Änderungshinweis.', cat: 'Datenschutz', catLabel: 'Datenschutz', icon: 'i-lock', href: '#aktualitaet', page: 'datenschutz' },
    { title: 'Kontakt', desc: 'Kontakt über E-Mail, WhatsApp, GitHub und Discord.', cat: 'Impressum', catLabel: 'Impressum', icon: 'i-chat', href: '#kontakt', page: 'impressum' }
  ];

  function initSearch() {
    var dialog = $('#search-dialog');
    var input = $('#search-input');
    var results = $('#search-results');
    var empty = $('#search-empty');
    var emptyQuery = $('#search-empty-query');
    var count = $('#search-count');
    var chipsWrap = $('#search-chips');
    var suggest = $('#search-suggest');
    if (!dialog || !input || !results) return;

    var currentPage = doc.body.getAttribute('data-page') || 'index';
    var lastFocus = null;
    var activeIndex = -1;

    function normalize(text) {
      return (text || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim();
    }

    var entries = SEARCH_INDEX.map(function (item) {
      return {
        item: item,
        haystack: normalize([item.title, item.desc, item.cat, item.catLabel, item.keywords || ''].join(' '))
      };
    });

    function pageLabel(page) {
      return page === 'index' ? 'Startseite' : (page === 'impressum' ? 'Impressum' : 'Datenschutz');
    }

    function pageUrl(item) {
      if (item.href.charAt(0) === '#') {
        return item.page === currentPage ? item.href : (item.page === 'index' ? 'index.html' : item.page + '.html') + item.href;
      }
      return item.page === currentPage ? item.href : (item.page === 'index' ? '' : item.page + '.html');
    }

    function renderSuggestions() {
      if (!chipsWrap) return;
      var picks = ['Mine the Asteroids', 'Ant Wars', 'Paper-Plugin', 'NeoForge-Mod', 'WhatsApp'];
      chipsWrap.innerHTML = '';
      picks.forEach(function (label) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'search-chip';
        btn.textContent = label;
        btn.addEventListener('click', function () {
          input.value = label;
          runSearch(label);
        });
        chipsWrap.appendChild(btn);
      });
    }

    function runSearch(raw) {
      var query = normalize(raw);
      var words = query ? query.split(' ') : [];
      var matched = [];
      results.innerHTML = '';
      activeIndex = -1;

      if (!query) {
        if (suggest) suggest.hidden = false;
        if (empty) empty.hidden = true;
        if (count) count.textContent = '';
        input.setAttribute('aria-expanded', 'false');
        return;
      }

      entries.forEach(function (entry) {
        var ok = words.every(function (w) { return entry.haystack.indexOf(w) !== -1; });
        if (ok) matched.push(entry.item);
      });

      matched.sort(function (a, b) {
        var aTitle = normalize(a.title).indexOf(query) !== -1 ? 0 : 1;
        var bTitle = normalize(b.title).indexOf(query) !== -1 ? 0 : 1;
        return aTitle - bTitle;
      });

      if (suggest) suggest.hidden = true;
      if (empty) empty.hidden = matched.length > 0;
      if (emptyQuery) emptyQuery.textContent = raw.trim();
      if (count) count.textContent = matched.length === 0 ? 'Keine Treffer' : matched.length + (matched.length === 1 ? ' Treffer' : ' Treffer');
      input.setAttribute('aria-expanded', matched.length ? 'true' : 'false');

      matched.forEach(function (item) {
        var li = doc.createElement('li');
        li.className = 'search-result';
        li.setAttribute('role', 'option');
        li.id = 'search-result-' + Math.random().toString(36).slice(2, 9);
        li.setAttribute('aria-selected', 'false');

        var a = doc.createElement('a');
        a.className = 'search-result__link';
        a.href = pageUrl(item);

        var icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('class', 'icon');
        icon.setAttribute('aria-hidden', 'true');
        var use = doc.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', 'assets/img/icons.svg#' + item.icon);
        icon.appendChild(use);

        var body = doc.createElement('span');
        body.className = 'search-result__body';
        var title = doc.createElement('strong');
        title.textContent = item.title;
        var desc = doc.createElement('span');
        desc.className = 'search-result__desc';
        desc.textContent = item.desc;
        body.appendChild(title);
        body.appendChild(desc);

        var meta = doc.createElement('span');
        meta.className = 'search-result__meta';
        meta.textContent = item.catLabel + ' · ' + pageLabel(item.page);

        a.appendChild(icon);
        a.appendChild(body);
        a.appendChild(meta);
        li.appendChild(a);
        results.appendChild(li);
      });
    }

    function setActive(index) {
      var items = $$('.search-result', results);
      if (!items.length) return;
      if (index < 0) index = items.length - 1;
      if (index >= items.length) index = 0;
      items.forEach(function (li, i) {
        var on = i === index;
        li.setAttribute('aria-selected', String(on));
        li.classList.toggle('is-active', on);
      });
      activeIndex = index;
      var link = $('.search-result__link', items[index]);
      if (link) {
        input.setAttribute('aria-activedescendant', items[index].id);
        link.scrollIntoView({ block: 'nearest' });
      }
    }

    function open() {
      lastFocus = doc.activeElement;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      doc.body.classList.add('search-open');
      var headerSearch = $('.search-open, [data-search-open]');
      input.value = '';
      renderSuggestions();
      runSearch('');
      window.setTimeout(function () { input.focus(); }, 20);
    }

    function close() {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      doc.body.classList.remove('search-open');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    $$('[data-search-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        open();
      });
    });

    $$('[data-search-close]', dialog).forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        if (btn.tagName === 'A') {
          close();
          return;
        }
        e.preventDefault();
        close();
      });
    });

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) close();
    });

    dialog.addEventListener('close', function () {
      doc.body.classList.remove('search-open');
      input.removeAttribute('aria-activedescendant');
    });

    input.addEventListener('input', function () { runSearch(input.value); });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(activeIndex - 1);
      } else if (e.key === 'Enter') {
        var items = $$('.search-result__link', results);
        if (items.length) {
          e.preventDefault();
          var target = items[activeIndex >= 0 ? activeIndex : 0];
          target.click();
          close();
        }
      }
    });

    results.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('.search-result__link') : null;
      if (link) close();
    });

    doc.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      }
    });
  }

  /* -----------------------------------------------------------------------
     Cookie-Hinweis (nur lokale Speicherung, keine Tracking-Cookies)
     ----------------------------------------------------------------------- */
  var COOKIE_KEY = 'lmc-cookie-notice';
  function initCookies() {
    var banner = $('#cookie-banner');
    if (!banner) return;
    if (storage.get(COOKIE_KEY) !== '1') {
      banner.hidden = false;
      window.setTimeout(function () { banner.classList.add('is-visible'); }, 60);
    }
    $$('[data-cookie-accept]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        storage.set(COOKIE_KEY, '1');
        banner.classList.remove('is-visible');
        window.setTimeout(function () { banner.hidden = true; }, 220);
      });
    });
    $$('[data-cookie-settings]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        banner.hidden = false;
        window.requestAnimationFrame(function () { banner.classList.add('is-visible'); });
        var accept = $('[data-cookie-accept]', banner);
        if (accept) accept.focus();
      });
    });
  }

  /* -----------------------------------------------------------------------
     Aktuelles Jahr & kleine Helfer
     ----------------------------------------------------------------------- */
  function initMisc() {
    $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* -----------------------------------------------------------------------
     Start
     ----------------------------------------------------------------------- */
  function init() {
    initTheme();
    initMobileNav();
    initScrollUi();
    initReveal();
    initScrollSpy();
    initHeroTabs();
    initGameDialog();
    initCopy();
    initProjectFilter();
    initSearch();
    initCookies();
    initMisc();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
