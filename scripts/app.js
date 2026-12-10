(function () {
  'use strict';

  var RELEASES_API = 'https://api.github.com/repos/munnighosh965-droid/multimovies/releases/latest';
  var header = document.getElementById('siteHeader');
  var heroBg = document.getElementById('heroBgLayer');
  var heroTitle = document.getElementById('heroTitleLayer');
  var heroFg = document.getElementById('heroForeground');
  var playerBg = document.getElementById('playerBgLayer');
  var playerFrame = document.getElementById('playerDeviceFrame');
  var toastEl = document.getElementById('toastEl');
  var mobileDockItems = document.querySelectorAll('.mobile-dock-item');
  var mobileDockLens = document.getElementById('mobileDockLens');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function setActiveMobileDock(idx) {
    mobileDockItems.forEach(function (item, i) {
      item.classList.toggle('is-active', i === idx);
    });
    if (mobileDockLens) {
      mobileDockLens.style.transform = 'translateX(' + (idx * 100) + '%)';
    }
  }

  // Smooth anchor scrolling via window.scrollTo
  document.querySelectorAll('[data-scroll-target]').forEach(function (link) {
    link.addEventListener('click', function (ev) {
      var targetId = link.getAttribute('data-scroll-target');
      var target = document.getElementById(targetId);
      if (!target) return;
      ev.preventDefault();
      var top = targetId === 'top' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - 62);
      window.scrollTo({
        top: top,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    });
  });

  // Track active section in mobile Liquid Glass dock
  var sectionIds = ['top', 'sources', 'playback', 'release'];
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var idx = sectionIds.indexOf(entry.target.id);
          if (idx !== -1) setActiveMobileDock(idx);
        }
      });
    }, { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 });
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  // Multi-plane scroll and subtle pointer parallax
  var pointerX = 0;
  var pointerY = 0;
  var ticking = false;

  function updateDepth() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      if (y > 32) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }
    if (reducedMotion) return;

    var vh = window.innerHeight || 800;
    var heroRatio = Math.min(1.25, y / vh);
    if (heroBg) {
      heroBg.style.transform = 'translate3d(' + (pointerX * -6).toFixed(1) + 'px,' + (y * 0.14 + pointerY * -4).toFixed(1) + 'px,0)';
    }
    if (heroTitle) {
      heroTitle.style.transform = 'translate3d(0,' + (y * -0.06).toFixed(1) + 'px,0)';
      heroTitle.style.opacity = String(Math.max(0.08, 1 - heroRatio * 1.15));
    }
    if (heroFg) {
      heroFg.style.transform = 'translate3d(' + (pointerX * 4).toFixed(1) + 'px,' + (y * -0.05 + pointerY * 3).toFixed(1) + 'px,0)';
    }

    if (playerBg && playerFrame) {
      var rect = playerFrame.getBoundingClientRect();
      var centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      playerBg.style.transform = 'translate3d(0,' + (centerOffset * -24).toFixed(1) + 'px,0)';
      playerFrame.style.transform = 'translate3d(0,' + (centerOffset * 14).toFixed(1) + 'px,0)';
    }
  }

  function scheduleUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateDepth);
    }
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('pointermove', function (ev) {
    if (reducedMotion || ev.pointerType === 'touch') return;
    pointerX = (ev.clientX / (window.innerWidth || 1)) - 0.5;
    pointerY = (ev.clientY / (window.innerHeight || 1)) - 0.5;
    scheduleUpdate();
  }, { passive: true });
  updateDepth();

  // Interactive source switcher
  var SOURCE_DATA = {
    mm: {
      title: 'MultiMovies Catalog',
      desc: 'Full hero carousel, streaming network collections, TMDB sorting, multi-season episode lists, and optional cloud library sync across devices.',
      facts: [
        'Sorted browse by Latest updates, TMDB Rating, Most Viewed, and Title',
        'Personalized recommendations based on your watch history',
        'Season and episode selector with stored server preferences'
      ]
    },
    movienation: {
      title: 'MovieNation Catalog',
      desc: 'Latest Bollywood, Hollywood Hindi dubbed, South Hindi, and Web Series releases parsed directly from movienation.bond with editable mirror support.',
      facts: [
        'Direct stream resolution through BollyDrive R2, episode hubs, and IMDb players',
        'Zero file downloads required to start watching any movie or episode',
        'Automatic VAST, ad script, and popunder blocking built into the player'
      ]
    }
  };

  var sourceBtns = document.querySelectorAll('[data-source]');
  var sourceTitle = document.getElementById('sourcePanelTitle');
  var sourceDesc = document.getElementById('sourcePanelDesc');
  var sourceList = document.getElementById('sourcePanelList');

  sourceBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-source');
      var entry = SOURCE_DATA[key];
      if (!entry) return;
      sourceBtns.forEach(function (other) {
        var active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (sourceTitle) sourceTitle.textContent = entry.title;
      if (sourceDesc) sourceDesc.textContent = entry.desc;
      if (sourceList) {
        sourceList.innerHTML = '';
        entry.facts.forEach(function (fact) {
          var li = document.createElement('li');
          li.textContent = fact;
          sourceList.appendChild(li);
        });
      }
    });
  });

  // Interactive Liquid Glass Navigator dock preview
  var DOCK_DATA = [
    {
      title: 'Home',
      desc: 'Full-bleed rotating hero posters sit cleanly behind the floating MultiMovies wordmark, followed by network hubs, Continue Watching, and curated shelves.'
    },
    {
      title: 'Explore',
      desc: 'Swipeable catalog grid filtering by genre, OTT network, language, sort order, and paginated MovieNation categories.'
    },
    {
      title: 'Search',
      desc: 'Debounced instant query lookup across both sources, smart suggestions from recent releases, and a one-tap Surprise Me random picker.'
    },
    {
      title: 'Library',
      desc: 'Local-first My List, Favorites, History, custom Playlists, content source switching with mirror URL editing, and in-app GitHub Releases updates.'
    }
  ];

  var dockTabs = document.querySelectorAll('[data-dock-index]');
  var glassLens = document.getElementById('glassLens');
  var dockTitle = document.getElementById('dockTabTitle');
  var dockDesc = document.getElementById('dockTabDesc');

  dockTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var idx = parseInt(tab.getAttribute('data-dock-index'), 10) || 0;
      dockTabs.forEach(function (other) {
        var active = other === tab;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (glassLens) {
        glassLens.style.transform = 'translateX(' + (idx * 100) + '%)';
      }
      if (dockTitle && DOCK_DATA[idx]) dockTitle.textContent = DOCK_DATA[idx].title;
      if (dockDesc && DOCK_DATA[idx]) dockDesc.textContent = DOCK_DATA[idx].desc;
    });
  });

  // Playback architecture accordion
  var layerItems = document.querySelectorAll('.layer-item');
  layerItems.forEach(function (btn) {
    btn.addEventListener('click', function () {
      layerItems.forEach(function (other) {
        other.setAttribute('aria-expanded', other === btn ? 'true' : 'false');
      });
    });
  });

  // Reveal observer
  if ('IntersectionObserver' in window && !reducedMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04 });
    document.querySelectorAll('.reveal').forEach(function (el) {
      io.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  // Copy SHA-256 checksum
  var copyBtn = document.getElementById('copyShaBtn');
  var shaValue = document.getElementById('shaValue');
  if (copyBtn && shaValue) {
    copyBtn.addEventListener('click', function () {
      var text = shaValue.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('SHA-256 checksum copied');
        }).catch(function () {
          showToast('Checksum: ' + text.slice(0, 16) + '...');
        });
      } else {
        showToast('Checksum: ' + text.slice(0, 16) + '...');
      }
    });
  }

  // Sync latest release info directly from GitHub Releases API
  fetch(RELEASES_API)
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (data) {
      if (!data || !data.assets || !data.assets.length) return;
      var apk = data.assets[0];
      for (var i = 0; i < data.assets.length; i++) {
        if (data.assets[i].name && data.assets[i].name.toLowerCase().indexOf('.apk') !== -1) {
          apk = data.assets[i];
          break;
        }
      }
      var tag = data.tag_name || 'v2.7';
      var dlUrl = apk.browser_download_url;
      if (dlUrl) {
        ['headerDownloadLink', 'heroDownloadBtn', 'releaseDownloadBtn'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.setAttribute('href', dlUrl);
        });
      }
      var hdrLbl = document.getElementById('headerDownloadLink');
      if (hdrLbl) hdrLbl.textContent = 'Get ' + tag;
      var heroLbl = document.getElementById('heroDownloadLabel');
      if (heroLbl) heroLbl.textContent = 'Download APK ' + tag;
      var relLbl = document.getElementById('releaseDownloadLabel');
      if (relLbl) relLbl.textContent = 'Download ' + (apk.name || 'MultiMovies.apk');
      var specVer = document.getElementById('specVersion');
      if (specVer && tag) specVer.textContent = tag;
      var specSize = document.getElementById('specSize');
      if (specSize && apk.size) {
        var kb = Math.round(apk.size / 1024);
        specSize.textContent = kb + ' KB (' + apk.size.toLocaleString('en-US') + ' bytes)';
      }
    })
    .catch(function () {});
})();
