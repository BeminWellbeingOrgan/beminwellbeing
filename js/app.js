/* ============================================================
   Wellbeing Hub — shared app behaviour
   - renders the same navbar + footer on every page
   - mobile menu, active-link highlighting, scroll reveals
   - tiny toast + localStorage helpers for later features
   ============================================================ */

(function () {
  "use strict";

  // Marks that JavaScript is available (CSS uses this for reveal animations).
  document.documentElement.classList.add("js");

  /* The single source of truth for navigation.
     When a new feature page is ready, only this list needs updating. */
  var NAV_ITEMS = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "strengths", label: "Strengths", href: "strengths.html" },
    { key: "hobbies", label: "Hobbies", href: "hobbies.html" },
    { key: "good", label: "Do Good", href: "good.html" },
    { key: "games", label: "Games", href: "games.html" },
    {
      key: "more",
      label: "More",
      href: "#",
      children: [
        { key: "bingo", label: "Kindness Bingo", href: "bingo.html" },
        { key: "mood", label: "Mood & Gratitude", href: "mood.html" },
        { key: "avatar", label: "My Character", href: "avatar.html" },
        { key: "leaderboard", label: "Leaderboard", href: "leaderboard.html" }
      ]
    },
    { key: "progress", label: "My Progress", href: "progress.html", cta: true }
  ];

  function navLinksHTML() {
    return NAV_ITEMS.map(function (item) {
      if (item.children) {
        return (
          '<li class="nav__item--more">' +
          '<button class="nav__link nav__more-toggle" type="button" ' +
          'aria-expanded="false" aria-controls="moreMenu" data-more-toggle>' +
          item.label +
          ' <span aria-hidden="true">▾</span></button>' +
          '<ul class="nav__dropdown" id="moreMenu" data-more-menu>' +
          item.children
            .map(function (child) {
              return (
                '<li><a class="nav__link nav__dropdown-link" href="' +
                child.href +
                '" data-nav="' +
                child.key +
                '">' +
                child.label +
                "</a></li>"
              );
            })
            .join("") +
          "</ul></li>"
        );
      }
      return (
        '<li><a class="nav__link' +
        (item.cta ? " nav__link--cta" : "") +
        '" href="' +
        item.href +
        '" data-nav="' +
        item.key +
        '">' +
        item.label +
        "</a></li>"
      );
    }).join("");
  }

  function allNavItems() {
    return NAV_ITEMS.reduce(function (list, item) {
      return list.concat(item.children ? item.children : [item]);
    }, []);
  }

  // Shared brand lockup: official Bemin logo + the hub name.
  function brandHTML() {
    return (
      '<a class="brand" href="index.html" aria-label="Wellbeing Hub home">' +
      '<img class="brand__logo" src="assets/bemin-logo.png" alt="" width="104" height="35">' +
      '<span class="brand__divider" aria-hidden="true"></span>' +
      '<span class="brand__text">Wellbeing<span>Hub</span></span>' +
      "</a>"
    );
  }

  function renderHeader() {
    var mount = document.getElementById("site-header");
    if (!mount) return;

    mount.innerHTML =
      '<nav class="nav container" aria-label="Main navigation">' +
      brandHTML() +
      '<ul class="nav__list" id="primaryNav">' +
      navLinksHTML() +
      "</ul>" +
      '<div class="nav__actions">' +
      '<div class="nav__auth" id="navAuth"></div>' +
      '<button class="nav__toggle" id="navToggle" type="button" ' +
      'aria-label="Open menu" aria-expanded="false" aria-controls="primaryNav">' +
      "<span></span><span></span><span></span>" +
      "</button>" +
      "</div>" +
      "</nav>";
  }

  function renderFooter() {
    var mount = document.getElementById("site-footer");
    if (!mount) return;

    mount.innerHTML =
      '<div class="container footer__grid">' +
      "<div>" +
      brandHTML() +
      "<p>A friendly space for Year 7–9 students to discover strengths, try new hobbies and do a little more good each day.</p>" +
      "</div>" +
      "<div>" +
      "<h3>Explore</h3>" +
      '<ul class="footer__links">' +
      allNavItems()
        .filter(function (item) {
          return item.href !== "#";
        })
        .map(function (item) {
          return '<li><a href="' + item.href + '">' + item.label + "</a></li>";
        })
        .join("") +
      "</ul>" +
      "</div>" +
      "<div>" +
      "<h3>Remember</h3>" +
      '<p class="footer__note">“Everyone has different strengths. Yours are enough.”</p>' +
      "</div>" +
      "</div>" +
      '<div class="container footer__bottom">' +
      "<p>© <span id=\"year\"></span> Wellbeing Hub · Year 7–9 Passion Project</p>" +
      "<p>Built for curious minds.</p>" +
      "</div>";
  }

  renderHeader();
  renderFooter();

  function escHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAuthButton() {
    var mount = document.getElementById("navAuth");
    if (!mount) return;
    var hub = window.WellbeingHub;
    var user = hub && hub.auth && typeof hub.auth.get === "function" ? hub.auth.get() : null;
    // Before auth.js finishes loading, fall back to the remembered account so
    // the button doesn't flash the wrong state.
    if (!user && hub && hub.storage && typeof hub.storage.get === "function") {
      user = hub.storage.get("authUser", null);
    }
    if (!user) {
      try {
        var raw = window.localStorage.getItem("wellbeingHub:authUser");
        user = raw ? JSON.parse(raw) : null;
      } catch (error) {
        user = null;
      }
    }
    if (user && user.username) {
      mount.innerHTML =
        '<span class="nav__user" title="Signed in">' + escHtml(user.username) + '</span>' +
        '<button class="btn btn--danger btn--small nav__signout" type="button" id="navSignOut">Sign out</button>';
    } else {
      mount.innerHTML =
        '<button class="btn btn--ghost btn--small nav__signin" type="button" id="navSignIn">Sign in</button>';
    }
  }

  document.addEventListener("click", function (event) {
    var hub = window.WellbeingHub;
    if (event.target.closest("#navSignOut")) {
      if (hub && hub.auth && typeof hub.auth.signOut === "function") hub.auth.signOut();
      return;
    }
    if (event.target.closest("#navSignIn")) {
      if (hub && hub.auth && typeof hub.auth.open === "function") hub.auth.open("login");
    }
  });

  document.addEventListener("wellbeinghub:auth", renderAuthButton);
  // In case auth.js has already initialised before this listener was attached.
  window.addEventListener("load", renderAuthButton);
  // Render once now (may show sign-in until auth confirms).
  renderAuthButton();

  // Footer year.
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Active navigation link (including pages tucked inside the More menu).
  var currentPage = document.body.dataset.page || "home";
  document.querySelectorAll(".nav__link").forEach(function (link) {
    if (link.dataset.nav === currentPage) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });
  var moreToggle = document.querySelector("[data-more-toggle]");
  var moreMenu = document.querySelector("[data-more-menu]");
  if (moreToggle && moreMenu) {
    var childActive = Array.prototype.some.call(
      moreMenu.querySelectorAll("a"),
      function (link) {
        return link.dataset.nav === currentPage;
      }
    );
    if (childActive) moreToggle.classList.add("is-active");

    function closeMore() {
      moreMenu.classList.remove("is-open");
      moreToggle.setAttribute("aria-expanded", "false");
    }

    moreToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = moreMenu.classList.toggle("is-open");
      moreToggle.setAttribute("aria-expanded", String(open));
      if (open && list) list.classList.add("is-open");
    });

    moreMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMore();
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".nav__item--more")) closeMore();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMore();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMore();
    });
  }

  // Mobile menu.
  var toggle = document.getElementById("navToggle");
  var list = document.getElementById("primaryNav");

  if (toggle && list) {
    function closeMenu() {
      list.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }

    toggle.addEventListener("click", function () {
      var isOpen = list.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    list.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  // Scroll reveal animations (with graceful fallback).
  var revealItems = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("in-view");
    });
  }

  // Small toast helper used by later surveys and games.
  var toastTimer;

  function showToast(message, type) {
    var toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.className = "toast toast--" + (type || "info") + " is-visible";

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  /* Private-by-design storage.
     Everything is saved on THIS device only, with a shared prefix so the
     Progress page can read results from every feature later on.

     Progress belongs to an account, not to the device. Once someone is
     signed in their data is stored under "u:<account id>:", so signing out
     and creating a new account on the same device starts that account at
     zero. A returning account gets its own saved progress back. */
  var PREFIX = "wellbeingHub:";
  var SCOPE_PREFIX = "u:";

  // These keys describe the browser session rather than a player's progress.
  var GLOBAL_KEYS = {
    authUser: true,
    authToken: true,
    leaderboardSynced: true
  };

  var currentScope = null; // null when signed out, otherwise "u:<id>:"

  function rawGet(physicalKey) {
    try {
      return window.localStorage.getItem(physicalKey);
    } catch (error) {
      return null;
    }
  }

  function rawSet(physicalKey, value) {
    try {
      window.localStorage.setItem(physicalKey, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function rawRemove(physicalKey) {
    try {
      window.localStorage.removeItem(physicalKey);
    } catch (error) {
      /* Storage may be disabled — fail quietly. */
    }
  }

  function physicalKey(key) {
    if (!currentScope || GLOBAL_KEYS[key]) return PREFIX + key;
    return PREFIX + currentScope + key;
  }

  function isScopedKey(rest) {
    return rest.indexOf(SCOPE_PREFIX) === 0;
  }

  // Progress saved before accounts were scoped lives at the old unscoped keys.
  function legacyKeys() {
    var keys = [];
    try {
      Object.keys(window.localStorage).forEach(function (key) {
        if (key.indexOf(PREFIX) !== 0) return;
        var rest = key.slice(PREFIX.length);
        if (GLOBAL_KEYS[rest] || isScopedKey(rest)) return;
        keys.push(rest);
      });
    } catch (error) {
      /* Storage may be disabled — fail quietly. */
    }
    return keys;
  }

  var storage = {
    get: function (key, fallback) {
      var raw = rawGet(physicalKey(key));
      if (raw === null) return fallback === undefined ? null : fallback;
      try {
        return JSON.parse(raw);
      } catch (error) {
        return fallback === undefined ? null : fallback;
      }
    },
    set: function (key, value) {
      return rawSet(physicalKey(key), JSON.stringify(value));
    },
    remove: function (key) {
      rawRemove(physicalKey(key));
    },
    clearAll: function () {
      try {
        Object.keys(window.localStorage)
          .filter(function (key) {
            return key.indexOf(PREFIX) === 0;
          })
          .forEach(function (key) {
            window.localStorage.removeItem(key);
          });
        currentScope = null;
      } catch (error) {
        /* Storage may be disabled — fail quietly. */
      }
    },
    // Point the storage helper at an account (or back at signed-out storage).
    setScope: function (user) {
      var id = typeof user === "string" ? user : user && user.id;
      currentScope = id ? SCOPE_PREFIX + id + ":" : null;
    },
    // Move data from the old device-wide keys into this account's own space.
    // Anything the account already saved wins, so this can never overwrite
    // real progress.
    claimLegacy: function (user) {
      var id = typeof user === "string" ? user : user && user.id;
      if (!id) return;
      var target = SCOPE_PREFIX + id + ":";
      legacyKeys().forEach(function (rest) {
        var from = PREFIX + rest;
        var to = PREFIX + target + rest;
        if (rawGet(to) === null) {
          var value = rawGet(from);
          if (value !== null) rawSet(to, value);
        }
        rawRemove(from);
      });
    },
    // A brand-new account must never inherit another player's device data.
    dropLegacy: function () {
      legacyKeys().forEach(function (rest) {
        rawRemove(PREFIX + rest);
      });
    }
  };

  // The cached account lets every page use the right storage space from the
  // very first script, before /api/me has answered.
  (function initStorageScope() {
    var cached = storage.get("authUser", null);
    if (!cached || !cached.id) return;
    storage.setScope(cached.id);
    storage.claimLegacy(cached.id);
  })();

  // Public API for the feature scripts we add in later steps.
  window.WellbeingHub = {
    nav: NAV_ITEMS,
    storage: storage,
    showToast: showToast,
    escapeHTML: function (value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }
  };
})();
