/* ==========================================================
   Design 02: Swiss Editorial Interactive Logic
   ========================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("theme-swiss");
    if (!root || !window.PORTFOLIO_DATA) return;

    var DATA = window.PORTFOLIO_DATA;
    var PROJECTS = DATA.projects;
    var SKILL_SETS = DATA.skillSets;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function $(sel, scope) { return (scope || root).querySelector(sel); }
    function $$(sel, scope) { return Array.prototype.slice.call((scope || root).querySelectorAll(sel)); }

    function isSwissActive() {
      return document.documentElement.getAttribute("data-design") === "swiss";
    }

    /* ---------- 1. Curtain Preloader ---------- */
    var preloader = $("#sw-preloader");
    var prePct = $("#sw-pre-pct");
    var preBar = $("#sw-pre-bar-fill");
    var heroEl = $("#sw-hero");
    var preloaderRan = false;

    function finishPreloader() {
      if (heroEl) heroEl.classList.add("hero-ready");
      if (preloader) {
        preloader.classList.add("lifting");
        setTimeout(function () {
          preloader.classList.add("done");
        }, 420);
      }
    }

    function runPreloader(skipCurtain) {
      if (preloaderRan || skipCurtain) {
        preloaderRan = true;
        if (preloader) preloader.classList.add("done");
        if (heroEl) heroEl.classList.add("hero-ready");
        return;
      }
      preloaderRan = true;
      if (!preloader || reduceMotion) {
        if (preloader) preloader.classList.add("done");
        if (heroEl) heroEl.classList.add("hero-ready");
        return;
      }
      var start = performance.now();
      var duration = 520;
      var finished = false;
      function completeOnce() {
        if (finished) return;
        finished = true;
        if (prePct) prePct.textContent = "100%";
        if (preBar) preBar.style.width = "100%";
        finishPreloader();
      }
      function step(now) {
        if (finished) return;
        var p = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - p, 2);
        var pct = Math.round(eased * 100);
        if (prePct) prePct.textContent = String(pct).padStart(2, "0") + "%";
        if (preBar) preBar.style.width = pct + "%";
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          completeOnce();
        }
      }
      requestAnimationFrame(step);
      setTimeout(completeOnce, 750);
    }

    if (preloader) {
      preloader.addEventListener("click", function () {
        if (heroEl) heroEl.classList.add("hero-ready");
        preloader.classList.add("lifting");
        setTimeout(function () {
          preloader.classList.add("done");
        }, 260);
      });
    }

    if (isSwissActive()) {
      runPreloader(false);
    }

    /* ---------- 2. Custom Precision Editorial Cursor ---------- */
    var dot = $("#sw-cursor-dot");
    var ring = $("#sw-cursor-ring");
    var ringLabel = $("#sw-cursor-label");

    if (dot && ring && finePointer && !reduceMotion) {
      var mx = -100, my = -100, rx = -100, ry = -100;
      var cursorVisible = false;

      window.addEventListener("pointermove", function (e) {
        if (!isSwissActive()) {
          dot.style.opacity = "0";
          ring.style.opacity = "0";
          return;
        }
        mx = e.clientX;
        my = e.clientY;
        cursorVisible = true;
        dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
        var target = e.target.closest ? e.target.closest("[data-cursor]") : null;
        var lbl = target ? (target.getAttribute("data-cursor") || "") : "";
        if (lbl) {
          ring.classList.add("has-label");
          if (ringLabel) ringLabel.textContent = lbl;
          dot.style.opacity = "0";
        } else {
          ring.classList.remove("has-label");
          if (ringLabel) ringLabel.textContent = "";
          dot.style.opacity = "1";
        }
        ring.style.opacity = "1";
      }, { passive: true });

      document.addEventListener("mouseleave", function () {
        cursorVisible = false;
        dot.style.opacity = "0";
        ring.style.opacity = "0";
      });

      (function animateRing() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        if (cursorVisible && isSwissActive()) {
          ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        }
        requestAnimationFrame(animateRing);
      })();
    }

    /* ---------- 3. Scroll Progress, Portrait Parallax & Stamps ---------- */
    var progressBar = $("#sw-progress");
    var portraitBox = $("#sw-portrait-box");
    var nmStamp = $("#sw-nm-stamp");
    var stampOffset = { x: 0, y: 0 };

    function onScroll() {
      if (!isSwissActive()) return;
      var y = window.scrollY || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressBar) progressBar.style.transform = "scaleX(" + pct + ")";
      if (portraitBox) {
        var parallax = Math.min(36, y * 0.06);
        portraitBox.style.transform = "translate3d(0," + parallax + "px,0)";
      }
      if (nmStamp) {
        nmStamp.style.transform = "translate3d(" + stampOffset.x + "px," + stampOffset.y + "px,0) rotate(" + (y * 0.12) + "deg)";
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    if (nmStamp) {
      nmStamp.addEventListener("pointermove", function (e) {
        var rect = nmStamp.getBoundingClientRect();
        stampOffset.x = (e.clientX - rect.left - rect.width / 2) * 0.25;
        stampOffset.y = (e.clientY - rect.top - rect.height / 2) * 0.25;
        onScroll();
      });
      nmStamp.addEventListener("pointerleave", function () {
        stampOffset.x = 0;
        stampOffset.y = 0;
        onScroll();
      });
    }

    /* ---------- 4. Mobile Menu & Smooth Navigation ---------- */
    var mobileBtn = $("#sw-menu-btn");
    var mobileDrawer = $("#sw-mobile-drawer");
    var iconMenu = $("#sw-icon-menu");
    var iconClose = $("#sw-icon-close");

    function setMobileMenu(open) {
      if (!mobileDrawer) return;
      mobileDrawer.classList.toggle("open", open);
      if (iconMenu) iconMenu.style.display = open ? "none" : "block";
      if (iconClose) iconClose.style.display = open ? "block" : "none";
    }

    if (mobileBtn) {
      mobileBtn.addEventListener("click", function () {
        setMobileMenu(!mobileDrawer.classList.contains("open"));
      });
    }

    $$("[data-sw-scroll]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMobileMenu(false);
        var id = btn.getAttribute("data-sw-scroll");
        if (id === "top") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    });

    /* ---------- 5. Reveals & Count-Ups ---------- */
    function initRevealsAndCounts() {
      var reveals = $$(".sw-reveal");
      var counts = $$("[data-sw-count]");

      if (reduceMotion || !("IntersectionObserver" in window)) {
        reveals.forEach(function (el) { el.classList.add("visible"); });
        counts.forEach(function (el) {
          el.textContent = el.getAttribute("data-sw-count") + (el.getAttribute("data-sw-suffix") || "");
        });
        return;
      }

      var revObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
      reveals.forEach(function (el) { revObs.observe(el); });

      var countObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !entry.target.dataset.counted) {
            entry.target.dataset.counted = "1";
            var target = parseInt(entry.target.getAttribute("data-sw-count"), 10) || 0;
            var suffix = entry.target.getAttribute("data-sw-suffix") || "";
            var start = performance.now();
            var duration = 1150;
            function tick(now) {
              var p = Math.min(1, (now - start) / duration);
              var eased = 1 - Math.pow(1 - p, 3);
              entry.target.textContent = Math.round(eased * target) + suffix;
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      counts.forEach(function (el) { countObs.observe(el); });
    }

    initRevealsAndCounts();

    /* ---------- 6. Render Archive Index + Filter + View More ---------- */
    var archiveList = $("#sw-archive-list");
    var archiveCount = $("#sw-archive-count");
    var moreWrap = $("#sw-view-more-wrap");
    var filterBtns = $$("[data-sw-filter]");
    var activeFilter = "all";
    var archiveExpanded = false;

    function getArchiveLimit() {
      return window.matchMedia && window.matchMedia("(max-width: 768px)").matches ? 4 : 5;
    }

    function syncMobileArchive() {
      var rows = $$(".sw-archive-row", archiveList);
      var limit = getArchiveLimit();
      var hasMore = rows.length > limit;

      rows.forEach(function (r, idx) {
        r.classList.toggle("sw-mobile-hidden", hasMore && !archiveExpanded && idx >= limit);
      });

      if (!moreWrap) return;
      moreWrap.classList.toggle("has-more", hasMore);
      if (!hasMore) {
        moreWrap.innerHTML = "";
        return;
      }
      var remaining = rows.length - limit;
      moreWrap.innerHTML =
        '<button type="button" class="sw-view-more-btn" id="sw-view-more-btn">' +
        (archiveExpanded ? "SHOW LESS \u2191" : "VIEW MORE PROJECTS (" + remaining + " MORE) \u2193") +
        "</button>";
      var btn = $("#sw-view-more-btn", moreWrap);
      if (btn) {
        btn.addEventListener("click", function () {
          archiveExpanded = !archiveExpanded;
          syncMobileArchive();
          if (!archiveExpanded) {
            var sec = $("#sw-archive-index");
            if (sec) sec.scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    }

    function renderArchive() {
      if (!archiveList) return;
      var filtered = PROJECTS.filter(function (p) {
        return activeFilter === "all" ? true : p.category === activeFilter;
      });
      if (archiveCount) archiveCount.textContent = String(filtered.length);
      archiveList.innerHTML = "";

      filtered.forEach(function (project) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sw-archive-row";
        btn.setAttribute("data-cursor", "VIEW");

        var tagsHtml = project.tags
          .map(function (t) { return '<span class="sw-row-tag">' + t + "</span>"; })
          .join("");

        btn.innerHTML =
          '<div class="sw-row-num-col">' +
          '<span class="sw-font-display sw-row-num">' + project.id + "</span>" +
          '<span class="sw-row-badge ' + (project.category === "my" ? "is-my" : "") + '">' + project.owner + "</span>" +
          "</div>" +
          '<div><h4 class="sw-row-name">' + project.name + "</h4></div>" +
          '<div><p class="sw-row-desc">' + project.description + "</p></div>" +
          '<div class="sw-row-tags">' + tagsHtml + "</div>" +
          '<div class="sw-row-arrow">' +
          "<span>DETAILS</span>" +
          '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5" stroke-linecap="square"/></svg>' +
          "</div>";

        btn.addEventListener("click", function () { openProjectDrawer(project); });
        archiveList.appendChild(btn);
      });

      syncMobileArchive();
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-sw-filter");
        archiveExpanded = false;
        filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        renderArchive();
      });
    });

    renderArchive();
    if (window.matchMedia) {
      var mqSw = window.matchMedia("(max-width: 768px)");
      if (mqSw.addEventListener) mqSw.addEventListener("change", syncMobileArchive);
      else if (mqSw.addListener) mqSw.addListener(syncMobileArchive);
    }

    /* ---------- 7. Featured Work Cards Click -> Project Drawer ---------- */
    $$("[data-sw-project-id]").forEach(function (card) {
      card.addEventListener("click", function () {
        var id = card.getAttribute("data-sw-project-id");
        var found = PROJECTS.find(function (p) { return p.id === id; });
        if (found) openProjectDrawer(found);
      });
    });

    /* ---------- 8. Skill Stack Tab Toggle ---------- */
    var skillChipsWrap = $("#sw-strip-chips");
    var skillTabBtns = $$("[data-sw-skill-tab]");
    var activeSkillTab = "core";

    function renderSkillStrip() {
      if (!skillChipsWrap) return;
      var items = SKILL_SETS[activeSkillTab] || [];
      skillChipsWrap.innerHTML = items
        .map(function (chip) { return '<span class="sw-strip-chip">' + chip + "</span>"; })
        .join("");
    }

    skillTabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeSkillTab = btn.getAttribute("data-sw-skill-tab");
        skillTabBtns.forEach(function (b) {
          b.classList.remove("active-core", "active-team");
          if (b === btn) {
            b.classList.add(activeSkillTab === "core" ? "active-core" : "active-team");
          }
        });
        renderSkillStrip();
      });
    });

    renderSkillStrip();

    /* ---------- 9. Project Detail Drawer ---------- */
    var projDrawer = $("#sw-project-drawer");
    var projDrawerCloseBtns = $$("[data-sw-close-project]");

    function openProjectDrawer(project) {
      if (!projDrawer) return;
      $("#sw-pd-num").textContent = "PROJECT " + project.id;
      var badge = $("#sw-pd-owner");
      badge.textContent = project.owner;
      badge.style.borderColor = project.category === "my" ? "#C81D25" : "#111111";
      badge.style.color = project.category === "my" ? "#C81D25" : "#111111";
      $("#sw-pd-title").textContent = project.name;
      $("#sw-pd-desc").textContent = project.description;
      $("#sw-pd-tags").innerHTML = project.tags
        .map(function (t) {
          return '<span style="padding:4px 12px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;border:1px solid rgba(17,17,17,0.25);color:#111111;">' + t + "</span>";
        })
        .join("");
      var link = $("#sw-pd-link");
      link.href = project.link;
      $("#sw-pd-link-label").textContent = project.linkLabel;
      projDrawer.classList.add("open");
    }

    function closeProjectDrawer() {
      if (projDrawer) projDrawer.classList.remove("open");
    }

    projDrawerCloseBtns.forEach(function (btn) {
      btn.addEventListener("click", closeProjectDrawer);
    });
    if (projDrawer) {
      projDrawer.addEventListener("click", function (e) {
        if (e.target === projDrawer) closeProjectDrawer();
      });
    }

    /* ---------- 10. Contact Drawer & Validation ---------- */
    var contactDrawer = $("#sw-contact-drawer");
    var contactOpenBtns = $$("[data-sw-open-contact]");
    var contactCloseBtns = $$("[data-sw-close-contact]");
    var contactForm = $("#sw-contact-form");
    var contactSuccess = $("#sw-contact-success");

    function openContactDrawer() {
      if (!contactDrawer) return;
      setMobileMenu(false);
      if (contactForm) contactForm.style.display = "block";
      if (contactSuccess) contactSuccess.style.display = "none";
      contactDrawer.classList.add("open");
    }

    function closeContactDrawer() {
      if (contactDrawer) contactDrawer.classList.remove("open");
    }

    contactOpenBtns.forEach(function (btn) {
      btn.addEventListener("click", openContactDrawer);
    });
    contactCloseBtns.forEach(function (btn) {
      btn.addEventListener("click", closeContactDrawer);
    });
    if (contactDrawer) {
      contactDrawer.addEventListener("click", function (e) {
        if (e.target === contactDrawer) closeContactDrawer();
      });
    }

    if (contactForm) {
      contactForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameInput = $("#sw-c-name");
        var emailInput = $("#sw-c-email");
        var msgInput = $("#sw-c-msg");
        var errName = $("#sw-err-name");
        var errEmail = $("#sw-err-email");
        var errMsg = $("#sw-err-msg");

        var valid = true;
        if (nameInput.value.trim().length < 2) {
          errName.textContent = "Please enter your name (at least 2 characters).";
          valid = false;
        } else { errName.textContent = ""; }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())) {
          errEmail.textContent = "Please enter a valid email address.";
          valid = false;
        } else { errEmail.textContent = ""; }

        if (msgInput.value.trim().length < 10) {
          errMsg.textContent = "Please write at least 10 characters.";
          valid = false;
        } else { errMsg.textContent = ""; }

        if (!valid) return;

        var subject = encodeURIComponent("Project enquiry from " + nameInput.value.trim());
        var body = encodeURIComponent("Name: " + nameInput.value.trim() + "\nEmail: " + emailInput.value.trim() + "\n\n" + msgInput.value.trim());
        window.location.href = "mailto:" + DATA.profile.email + "?subject=" + subject + "&body=" + body;

        contactForm.reset();
        contactForm.style.display = "none";
        if (contactSuccess) contactSuccess.style.display = "block";
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeProjectDrawer();
        closeContactDrawer();
        setMobileMenu(false);
      }
    });

    /* ---------- 11. Live Palanpur IST Clock & Copy Email ---------- */
    var istEl = $("#sw-ist-time");
    function updateClock() {
      if (!istEl) return;
      try {
        var formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date());
        istEl.textContent = "PALANPUR, IN — " + formatted.toUpperCase() + " IST";
      } catch (e) {
        istEl.textContent = "PALANPUR, IN — IST (UTC+5:30)";
      }
    }
    updateClock();
    setInterval(updateClock, 1000);

    var copyBtn = $("#sw-copy-email");
    var copyText = $("#sw-copy-text");
    var toast = $("#sw-toast");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(DATA.profile.email).catch(function () {});
        }
        if (copyText) copyText.textContent = "COPIED";
        if (toast) toast.classList.add("show");
        setTimeout(function () {
          if (copyText) copyText.textContent = "COPY";
          if (toast) toast.classList.remove("show");
        }, 2400);
      });
    }

    /* ---------- 12. Re-init on Design Switch ---------- */
    window.addEventListener("portfolio:designchange", function (e) {
      if (e.detail && e.detail.design === "swiss") {
        runPreloader(true);
        initRevealsAndCounts();
        onScroll();
      }
    });
  });
})();
