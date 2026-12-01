/* ==========================================================
   Design 04: Editorial Lookbook Interactive Logic
   ========================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("theme-lookbook");
    if (!root || !window.PORTFOLIO_DATA) return;

    var DATA = window.PORTFOLIO_DATA;
    var PROJECTS = DATA.projects;
    var META = DATA.lookbookMeta || {};
    var TECH_STACK = DATA.lookbookTechStack || { my: [], team: [] };
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function $(sel, scope) { return (scope || root).querySelector(sel); }
    function $$(sel, scope) { return Array.prototype.slice.call((scope || root).querySelectorAll(sel)); }

    function isActive() {
      return document.documentElement.getAttribute("data-design") === "lookbook";
    }

    /* ---------- 1. Scroll Progress & Parallax ---------- */
    var progressBar = $("#lb-progress");
    var archWrap = $("#lb-arch-wrap");
    var botanical = $("#lb-botanical");

    function onScroll() {
      if (!isActive()) return;
      var y = window.scrollY || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressBar) progressBar.style.transform = "scaleX(" + pct + ")";
      if (!reduceMotion) {
        var offset = Math.min(28, y * 0.06);
        if (archWrap) archWrap.style.transform = "translate3d(0," + (offset * 0.45) + "px,0)";
        if (botanical) botanical.style.transform = "translate3d(0," + (offset * 0.6) + "px,0)";
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- 2. Mobile Menu & Smooth Jump Navigation ---------- */
    var mobBtn = $("#lb-menu-btn");
    var mobDrawer = $("#lb-mobile-drawer");
    var iconMenu = $("#lb-icon-menu");
    var iconClose = $("#lb-icon-close");

    function setMobile(open) {
      if (!mobDrawer) return;
      mobDrawer.classList.toggle("open", open);
      if (iconMenu) iconMenu.style.display = open ? "none" : "block";
      if (iconClose) iconClose.style.display = open ? "block" : "none";
    }

    if (mobBtn) {
      mobBtn.addEventListener("click", function () {
        setMobile(!mobDrawer.classList.contains("open"));
      });
    }

    $$("[data-lb-scroll]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMobile(false);
        var id = btn.getAttribute("data-lb-scroll");
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    });

    /* ---------- 3. Scroll Reveals ---------- */
    function initReveals() {
      var els = $$(".lb-reveal");
      if (reduceMotion || !("IntersectionObserver" in window)) {
        els.forEach(function (el) { el.classList.add("visible"); });
        return;
      }
      var obs = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
      els.forEach(function (el) { obs.observe(el); });
    }
    initReveals();

    /* ---------- 4. Featured Cards Click ---------- */
    $$("[data-lb-project-id]").forEach(function (card) {
      function open() {
        var id = card.getAttribute("data-lb-project-id");
        var found = PROJECTS.find(function (p) { return p.id === id; });
        if (found) openProjectDrawer(found);
      }
      card.addEventListener("click", open);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    /* ---------- 5. Archive Index + Filter + View More ---------- */
    var archiveList = $("#lb-archive-list");
    var moreWrap = $("#lb-view-more-wrap");
    var filterBtns = $$("[data-lb-filter]");
    var activeFilter = "all";
    var archiveExpanded = false;

    function getArchiveLimit() {
      return window.matchMedia && window.matchMedia("(max-width: 768px)").matches ? 4 : 5;
    }

    function syncMobileArchive() {
      var rows = $$(".lb-archive-row", archiveList);
      var limit = getArchiveLimit();
      var hasMore = rows.length > limit;

      rows.forEach(function (r, idx) {
        r.classList.toggle("lb-mobile-hidden", hasMore && !archiveExpanded && idx >= limit);
      });

      if (!moreWrap) return;
      moreWrap.classList.toggle("has-more", hasMore);
      if (!hasMore) {
        moreWrap.innerHTML = "";
        return;
      }
      var remaining = rows.length - limit;
      moreWrap.innerHTML =
        '<button type="button" class="lb-view-more-btn" id="lb-view-more-btn">' +
        (archiveExpanded ? "Show Less \u2191" : "View More Projects (" + remaining + " more) \u2193") +
        "</button>";
      var btn = $("#lb-view-more-btn", moreWrap);
      if (btn) {
        btn.addEventListener("click", function () {
          archiveExpanded = !archiveExpanded;
          syncMobileArchive();
          if (!archiveExpanded) {
            var wrap = archiveList.parentElement;
            if (wrap) wrap.scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    }

    function renderArchive() {
      if (!archiveList) return;
      var items = PROJECTS.filter(function (p) {
        return activeFilter === "all" ? true : p.category === activeFilter;
      });
      archiveList.innerHTML = "";
      items.forEach(function (proj) {
        var row = document.createElement("div");
        row.className = "lb-archive-row";
        row.setAttribute("role", "button");
        row.setAttribute("tabindex", "0");

        var tagsHtml = proj.tags.map(function (t) {
          return '<span class="lb-tag">' + t + '</span>';
        }).join("");

        row.innerHTML =
          '<div class="lb-row-left">' +
            '<span class="lb-row-num">' + proj.id + '</span>' +
            '<div>' +
              '<div class="lb-row-title-line">' +
                '<h4>' + proj.name + '</h4>' +
                '<span class="lb-owner-tag ' + (proj.category === "my" ? "is-my" : "") + '">' + proj.owner + '</span>' +
              '</div>' +
              '<p class="lb-row-desc">' + proj.description + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="lb-row-right">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + tagsHtml + '</div>' +
            '<span class="lb-inspect-txt">Inspect &rarr;</span>' +
          '</div>';

        row.addEventListener("click", function () { openProjectDrawer(proj); });
        row.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openProjectDrawer(proj);
          }
        });
        archiveList.appendChild(row);
      });
      syncMobileArchive();
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-lb-filter");
        archiveExpanded = false;
        filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        renderArchive();
      });
    });
    renderArchive();
    if (window.matchMedia) {
      var mqLb = window.matchMedia("(max-width: 768px)");
      if (mqLb.addEventListener) mqLb.addEventListener("change", syncMobileArchive);
      else if (mqLb.addListener) mqLb.addListener(syncMobileArchive);
    }

    /* ---------- 6. Tech Stack Toggle ---------- */
    var stackGrid = $("#lb-stack-grid");
    var stackBtns = $$("[data-lb-stack-tab]");
    var activeStack = "my";

    function renderStack() {
      if (!stackGrid) return;
      var groups = TECH_STACK[activeStack] || [];
      stackGrid.innerHTML = groups.map(function (g) {
        var chips = g.items.map(function (item) {
          return '<span class="lb-stack-chip">' + item + '</span>';
        }).join("");
        return (
          '<div style="padding:12px 16px;display:flex;flex-direction:column;align-items:center;">' +
            '<p style="font-size:9.5px;letter-spacing:0.28em;text-transform:uppercase;color:var(--lb-rosegold);margin:0 0 8px;">' + g.category + '</p>' +
            '<p class="lb-cinzel" style="font-size:1.35rem;letter-spacing:0.18em;color:rgba(42,17,17,0.85);margin:0 0 4px;">' + g.wordmark + '</p>' +
            '<p style="font-size:9.5px;letter-spacing:0.26em;text-transform:uppercase;color:var(--lb-muted);margin:0 0 14px;">' + g.sub + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;">' + chips + '</div>' +
          '</div>'
        );
      }).join("");
    }

    stackBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeStack = btn.getAttribute("data-lb-stack-tab");
        stackBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        renderStack();
      });
    });
    renderStack();

    /* ---------- 7. Case Study Drawer ---------- */
    var projDrawer = $("#lb-project-drawer");
    var closeProjBtns = $$("[data-lb-close-project]");

    function openProjectDrawer(proj) {
      if (!projDrawer) return;
      var meta = META[proj.id] || { subtitle: proj.owner, year: "2026" };
      $("#lb-cs-no").textContent = "CASE STUDY · NO. " + proj.id;
      var ownerBadge = $("#lb-cs-owner");
      ownerBadge.textContent = proj.owner;
      ownerBadge.style.background = proj.category === "my" ? "#2A1111" : "#FAF6F0";
      ownerBadge.style.color = proj.category === "my" ? "#F2ECE4" : "#381616";
      ownerBadge.style.borderColor = proj.category === "my" ? "#2A1111" : "rgba(168,123,108,0.6)";

      $("#lb-cs-title").textContent = proj.name;
      $("#lb-cs-sub").textContent = meta.subtitle + " · " + meta.year;
      $("#lb-cs-desc").textContent = proj.description;
      $("#lb-cs-tags").innerHTML = proj.tags.map(function (t) {
        return '<span style="font-size:10.5px;letter-spacing:0.18em;text-transform:uppercase;padding:6px 14px;background:#FAF6F0;border:1px solid rgba(42,17,17,0.15);color:#2A1111;">' + t + '</span>';
      }).join("");
      var link = $("#lb-cs-link");
      link.href = proj.link;
      link.textContent = proj.linkLabel + " →";
      projDrawer.classList.add("open");
    }

    function closeProjectDrawer() {
      if (projDrawer) projDrawer.classList.remove("open");
    }
    closeProjBtns.forEach(function (btn) { btn.addEventListener("click", closeProjectDrawer); });
    if (projDrawer) {
      projDrawer.addEventListener("click", function (e) {
        if (e.target === projDrawer) closeProjectDrawer();
      });
    }

    /* ---------- 8. Contact Correspondence Drawer ---------- */
    var contactDrawer = $("#lb-contact-drawer");
    var openContactBtns = $$("[data-lb-open-contact]");
    var closeContactBtns = $$("[data-lb-close-contact]");
    var contactForm = $("#lb-contact-form");
    var sentBanner = $("#lb-sent-banner");

    function openContactDrawer() {
      if (!contactDrawer) return;
      if (sentBanner) sentBanner.style.display = "none";
      contactDrawer.classList.add("open");
    }
    function closeContactDrawer() {
      if (contactDrawer) contactDrawer.classList.remove("open");
    }

    openContactBtns.forEach(function (btn) { btn.addEventListener("click", openContactDrawer); });
    closeContactBtns.forEach(function (btn) { btn.addEventListener("click", closeContactDrawer); });
    if (contactDrawer) {
      contactDrawer.addEventListener("click", function (e) {
        if (e.target === contactDrawer) closeContactDrawer();
      });
    }

    if (contactForm) {
      contactForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameInput = $("#lb-d-name");
        var emailInput = $("#lb-d-email");
        var msgInput = $("#lb-d-msg");
        var errName = $("#lb-err-name");
        var errEmail = $("#lb-err-email");
        var errMsg = $("#lb-err-msg");

        var ok = true;
        if (nameInput.value.trim().length < 2) { errName.textContent = "Please enter your name."; ok = false; }
        else errName.textContent = "";

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())) { errEmail.textContent = "Please enter a valid email address."; ok = false; }
        else errEmail.textContent = "";

        if (msgInput.value.trim().length < 10) { errMsg.textContent = "Please include at least 10 characters."; ok = false; }
        else errMsg.textContent = "";

        if (!ok) return;

        var subject = encodeURIComponent("Portfolio Inquiry from " + nameInput.value.trim());
        var body = encodeURIComponent("Name: " + nameInput.value.trim() + "\nEmail: " + emailInput.value.trim() + "\n\n" + msgInput.value.trim());
        window.location.href = "mailto:" + DATA.profile.email + "?subject=" + subject + "&body=" + body;
        if (sentBanner) sentBanner.style.display = "block";
        contactForm.reset();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeProjectDrawer();
        closeContactDrawer();
        setMobile(false);
      }
    });

    /* ---------- 9. Copy Email & Toast ---------- */
    var copyBtns = $$("[data-lb-copy-email]");
    var toast = $("#lb-toast");

    copyBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(DATA.profile.email).catch(function () {});
        }
        if (toast) toast.classList.add("show");
        setTimeout(function () {
          if (toast) toast.classList.remove("show");
        }, 2600);
      });
    });

    /* ---------- 10. Re-init on Design Switch ---------- */
    window.addEventListener("portfolio:designchange", function (e) {
      if (e.detail && e.detail.design === "lookbook") {
        initReveals();
        onScroll();
      }
    });
  });
})();
