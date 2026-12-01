/* ==========================================================
   Design 01: Navy & Gold Interactive Logic
   ========================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("theme-navy");
    if (!root || !window.PORTFOLIO_DATA) return;

    var DATA = window.PORTFOLIO_DATA;
    var PROJECTS = DATA.projects;
    var SKILL_GROUPS = DATA.skillGroups;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function $(sel, scope) { return (scope || root).querySelector(sel); }
    function $$(sel, scope) { return Array.prototype.slice.call((scope || root).querySelectorAll(sel)); }

    /* ---------- Render Projects ---------- */
    (function renderProjects() {
      var grid = $("#navy-project-grid");
      if (!grid) return;
      PROJECTS.forEach(function (p, i) {
        var card = document.createElement("article");
        card.className = "bento-card reveal d" + (i % 3) + (p.featured ? " big" : "");
        card.setAttribute("data-spot", "");

        var spot = document.createElement("div");
        spot.className = "spot";

        var by = document.createElement("span");
        by.className = "by";
        by.textContent = p.legacyOwner === "Nandni" ? "My project" : (p.legacyOwner || p.owner);

        var icon = document.createElement("div");
        icon.className = "icon";
        icon.textContent = p.featured ? "</>" : "\u2605";

        var h = document.createElement("h3");
        h.textContent = p.name;

        var d = document.createElement("p");
        d.textContent = p.description;

        card.appendChild(spot);
        card.appendChild(by);
        card.appendChild(icon);
        card.appendChild(h);
        card.appendChild(d);

        var tagsToUse = p.legacyTags !== undefined ? p.legacyTags : p.tags;
        if (tagsToUse && tagsToUse.length) {
          var tags = document.createElement("div");
          tags.className = "tags";
          tags.style.marginTop = "6px";
          tagsToUse.forEach(function (t) {
            var chip = document.createElement("span");
            chip.className = "chip";
            chip.textContent = t;
            tags.appendChild(chip);
          });
          card.appendChild(tags);
        }

        var a = document.createElement("a");
        a.className = "project-link";
        a.href = p.link;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.style.marginTop = "auto";
        a.textContent = (p.legacyLinkText || p.linkLabel) + " \u2192";
        card.appendChild(a);
        grid.appendChild(card);
      });

      /* View More / Show Less toggle across all screens (4 mobile, 6 tablet/desktop) */
      var moreWrap = $("#navy-view-more-wrap");
      var expanded = false;

      function getProjectLimit() {
        return window.matchMedia && window.matchMedia("(max-width: 768px)").matches ? 4 : 6;
      }

      function syncMobileViewMore() {
        var cards = $$(".bento-card", grid);
        var limit = getProjectLimit();
        var hasMore = cards.length > limit;

        cards.forEach(function (c, idx) {
          var hide = hasMore && !expanded && idx >= limit;
          c.classList.toggle("navy-mobile-hidden", hide);
          if (!hide && expanded) c.classList.add("in");
        });

        if (!moreWrap) return;
        moreWrap.classList.toggle("has-more", hasMore);
        if (!hasMore) {
          moreWrap.innerHTML = "";
          return;
        }
        var remaining = cards.length - limit;
        moreWrap.innerHTML =
          '<button type="button" class="btn btn-ink" id="navy-view-more-btn">' +
          (expanded ? "Show Less \u2191" : "View More Projects (" + remaining + " more) \u2193") +
          "</button>";
        var btn = $("#navy-view-more-btn", moreWrap);
        if (btn) {
          btn.addEventListener("click", function () {
            expanded = !expanded;
            syncMobileViewMore();
            if (!expanded) {
              var sec = $("#navy-projects");
              if (sec) sec.scrollIntoView({ behavior: "smooth" });
            }
          });
        }
      }

      syncMobileViewMore();
      if (window.matchMedia) {
        var mq = window.matchMedia("(max-width: 768px)");
        if (mq.addEventListener) mq.addEventListener("change", syncMobileViewMore);
        else if (mq.addListener) mq.addListener(syncMobileViewMore);
      }
    })();

    /* ---------- Render Skills ---------- */
    (function renderSkills() {
      var grid = $("#navy-skill-grid");
      if (!grid) return;
      SKILL_GROUPS.forEach(function (g, i) {
        var block = document.createElement("div");
        block.className = "skill-block reveal" + (i % 3 ? " d" + (i % 3) : "");
        var h = document.createElement("h3");
        h.textContent = g.title;
        var owner = document.createElement("span");
        owner.className = "by-small";
        owner.textContent = g.owner;
        var chips = document.createElement("div");
        chips.className = "chips";
        g.items.forEach(function (it) {
          var c = document.createElement("span");
          c.className = "chip";
          c.textContent = it;
          chips.appendChild(c);
        });
        block.appendChild(owner);
        block.appendChild(h);
        block.appendChild(chips);
        grid.appendChild(block);
      });
    })();

    /* ---------- Footer year ---------- */
    var year = $("#navy-year");
    if (year) year.textContent = new Date().getFullYear();

    /* ---------- Visitor counter (when supported) ---------- */
    (function visitorCounter() {
      var out = $("#navy-visit-count");
      var wrap = $("#navy-visit-wrap");
      if (!out) return;
      function hide() { if (wrap) wrap.style.display = "none"; }
      function show(n) { out.textContent = Number(n).toLocaleString("en-IN"); }
      Promise.resolve(window.claude && window.claude.use ? window.claude.use("db") : null)
        .then(function (db) {
          if (!db) { hide(); return null; }
          return Promise.resolve(window.claude.use("user")).then(function (user) {
            if (!user) { hide(); return null; }
            return user.id().then(function (me) {
              var mine = db.doc("visitors/" + me);
              var visitors = db.collection("visitors");
              return mine.get().then(function (snap) {
                if (snap.exists) return null;
                return mine.set({ counted: true });
              }).then(function () {
                visitors.onSnapshot(function (s) { show(s.size); }, function () { hide(); });
              });
            });
          });
        })
        .catch(function () { hide(); });
    })();

    /* ---------- Scroll progress + header state ---------- */
    var progress = $("#navy-progress");
    var header = $("#navy-header");
    function onScroll() {
      if (document.documentElement.getAttribute("data-design") !== "navy") return;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? window.scrollY / max : 0;
      if (progress) progress.style.transform = "scaleX(" + pct + ")";
      if (header) header.classList.toggle("scrolled", window.scrollY > 40);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("portfolio:designchange", onScroll);
    onScroll();

    /* ---------- Mobile menu ---------- */
    var toggle = $("#navy-nav-toggle");
    var links = $("#navy-nav-links");
    function setMenu(open) {
      if (!toggle || !links) return;
      toggle.classList.toggle("open", open);
      links.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    if (toggle && links) {
      toggle.addEventListener("click", function () {
        setMenu(!links.classList.contains("open"));
      });
      $$("a", links).forEach(function (a) {
        a.addEventListener("click", function () { setMenu(false); });
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setMenu(false);
      });
    }

    /* ---------- Active nav link on scroll ---------- */
    var navAnchors = $$('.nav-links a[href^="#"]');
    var sections = $$("main section[id]");
    if ("IntersectionObserver" in window && sections.length) {
      var navObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = "#" + entry.target.id;
          navAnchors.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach(function (s) { navObs.observe(s); });
    }

    /* ---------- Typing role line ---------- */
    var typedEl = $("#navy-typed");
    var roles = ["Web Developer", "Developer & Student", "Building Projects"];
    if (typedEl) {
      if (reduceMotion) {
        typedEl.textContent = roles[0];
      } else {
        var r = 0, c = 0, deleting = false;
        (function tick() {
          var word = roles[r];
          typedEl.textContent = word.substring(0, c);
          var delay = deleting ? 40 : 85;
          if (!deleting && c === word.length) { delay = 1800; deleting = true; }
          else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
          else { c += deleting ? -1 : 1; }
          setTimeout(tick, delay);
        })();
      }
    }

    /* ---------- Animated counters ---------- */
    function runCounters() {
      $$("[data-count]").forEach(function (el) {
        var target = parseInt(el.getAttribute("data-count"), 10) || 0;
        if (reduceMotion) { el.textContent = target; return; }
        var start = null, dur = 1400;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }
    runCounters();

    /* ---------- Scroll reveal ---------- */
    function initReveals() {
      var revealEls = $$(".reveal");
      if ("IntersectionObserver" in window) {
        var revObs = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        revealEls.forEach(function (el) { revObs.observe(el); });
      } else {
        revealEls.forEach(function (el) { el.classList.add("in"); });
      }
    }
    initReveals();

    window.addEventListener("portfolio:designchange", function (e) {
      if (e.detail && e.detail.design === "navy") {
        runCounters();
        initReveals();
        onScroll();
      }
    });

    /* ---------- Spotlight effect on cards ---------- */
    $$("[data-spot]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top) + "px");
      });
    });

    /* ---------- Subtle tilt on hero tiles (desktop) ---------- */
    if (finePointer && !reduceMotion) {
      $$(".hero-bento .tile").forEach(function (tile) {
        tile.addEventListener("pointermove", function (e) {
          var rect = tile.getBoundingClientRect();
          var x = (e.clientX - rect.left) / rect.width - 0.5;
          var y = (e.clientY - rect.top) / rect.height - 0.5;
          tile.style.transform = "perspective(800px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 6) + "deg) translateY(-4px)";
        });
        tile.addEventListener("pointerleave", function () { tile.style.transform = ""; });
      });
    }

    /* ---------- Cursor glow (desktop) ---------- */
    var glow = $("#navy-glow");
    if (glow && finePointer && !reduceMotion) {
      window.addEventListener("pointermove", function (e) {
        if (document.documentElement.getAttribute("data-design") !== "navy") return;
        glow.style.left = e.clientX + "px";
        glow.style.top = e.clientY + "px";
        glow.classList.add("on");
      }, { passive: true });
    }

    /* ---------- Magnetic buttons (desktop) ---------- */
    if (finePointer && !reduceMotion) {
      $$(".magnetic").forEach(function (btn) {
        btn.addEventListener("pointermove", function (e) {
          var rect = btn.getBoundingClientRect();
          var x = e.clientX - rect.left - rect.width / 2;
          var y = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = "translate(" + x * 0.2 + "px, " + y * 0.25 + "px)";
        });
        btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
      });
    }

    /* ---------- Contact form ---------- */
    var form = $("#navy-contact-form");
    var note = $("#navy-form-note");
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var rules = {
      name: { ok: function (v) { return v.trim().length >= 2; }, msg: "Please enter your name." },
      email: { ok: function (v) { return EMAIL.test(v.trim()); }, msg: "Please enter a valid email." },
      message: { ok: function (v) { return v.trim().length >= 10; }, msg: "Please share at least 10 characters." }
    };

    function checkField(input) {
      var wrap = input.closest("[data-field]");
      var rule = rules[input.name];
      var valid = rule ? rule.ok(input.value) : true;
      wrap.classList.toggle("invalid", !valid);
      wrap.classList.toggle("filled", input.value.trim().length > 0);
      $("[data-error]", wrap).textContent = valid ? "" : rule.msg;
      return valid;
    }

    if (form) {
      var inputs = $$("input, textarea", form);
      inputs.forEach(function (input) {
        input.addEventListener("blur", function () { checkField(input); });
        input.addEventListener("input", function () {
          if (input.closest("[data-field]").classList.contains("invalid")) checkField(input);
          else input.closest("[data-field]").classList.toggle("filled", input.value.trim().length > 0);
        });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var allValid = inputs.map(checkField).every(Boolean);
        if (!allValid) {
          note.textContent = "";
          note.classList.remove("ok");
          var bad = $(".field.invalid input, .field.invalid textarea", form);
          if (bad) bad.focus();
          return;
        }
        var name = $("#navy-name").value.trim();
        var email = $("#navy-email").value.trim();
        var message = $("#navy-message").value.trim();
        var subject = encodeURIComponent("Project enquiry from " + name);
        var body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\n" + message);
        window.location.href = "mailto:" + DATA.profile.email + "?subject=" + subject + "&body=" + body;
        note.textContent = "Thank you! Your email app will open with the message ready to send.";
        note.classList.add("ok");
        form.reset();
        $$("[data-field]", form).forEach(function (w) { w.classList.remove("filled", "invalid"); });
      });
    }
  });
})();
