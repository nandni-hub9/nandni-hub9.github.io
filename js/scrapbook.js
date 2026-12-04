/* ==========================================================
   Design 03: Editorial Scrapbook Interactive Logic
   ========================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("theme-scrapbook");
    if (!root || !window.PORTFOLIO_DATA) return;

    var DATA = window.PORTFOLIO_DATA;
    var PROJECTS = DATA.projects;
    var JOURNEY = DATA.scrapbookJourney || [];
    var SKILL_GROUPS = DATA.scrapbookSkillGroups || { core: [], team: [] };
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function $(sel, scope) { return (scope || root).querySelector(sel); }
    function $$(sel, scope) { return Array.prototype.slice.call((scope || root).querySelectorAll(sel)); }

    function isActive() {
      return document.documentElement.getAttribute("data-design") === "scrapbook";
    }

    /* ---------- 1. Scroll Progress ---------- */
    var progressBar = $("#sb-progress");
    function onScroll() {
      if (!isActive() || !progressBar) return;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = "scaleX(" + pct + ")";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- 2. Hero Polaroid Subtle Desktop Tilt ---------- */
    var tiltArea = $("#sb-hero-tilt-area");
    var tiltCard = $("#sb-hero-polaroid-wrap");
    if (tiltArea && tiltCard && !reduceMotion) {
      tiltArea.addEventListener("pointermove", function (e) {
        var rect = tiltArea.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        var y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
        tiltCard.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      });
      tiltArea.addEventListener("pointerleave", function () {
        tiltCard.style.transform = "translate3d(0,0,0)";
      });
    }

    /* ---------- 3. Mobile Menu & Smooth Scroll ---------- */
    var mobBtn = $("#sb-menu-btn");
    var mobDrawer = $("#sb-mobile-drawer");
    var iconMenu = $("#sb-icon-menu");
    var iconClose = $("#sb-icon-close");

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

    $$("[data-sb-scroll]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMobile(false);
        var id = btn.getAttribute("data-sb-scroll");
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    });

    /* ---------- 4. Scroll Reveals ---------- */
    function initReveals() {
      var els = $$(".sb-reveal");
      if (reduceMotion || !("IntersectionObserver" in window)) {
        els.forEach(function (el) { el.classList.add("is-revealed"); });
        return;
      }
      var obs = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
      els.forEach(function (el) { obs.observe(el); });
    }

    /* ---------- 5. Render Journey Steps ---------- */
    var journeyList = $("#sb-journey-list");
    if (journeyList && JOURNEY.length) {
      journeyList.innerHTML = "";
      JOURNEY.forEach(function (step, idx) {
        var isLeft = step.align === "left";
        var rowWrap = document.createElement("div");
        rowWrap.className = "sb-reveal";
        rowWrap.style.transitionDelay = (idx * 70) + "ms";
        rowWrap.innerHTML =
          '<div class="sb-journey-row ' + (isLeft ? "" : "is-right") + '">' +
            '<div class="sb-j-photo">' +
              '<div style="position:relative;width:100%;max-width:250px;">' +
                '<svg width="32" height="32" viewBox="0 0 36 36" fill="none" style="position:absolute;top:-24px;' + (isLeft ? "left:-20px;" : "right:-20px;") + 'z-index:10;transform:rotate(' + (isLeft ? -16 : 16) + 'deg);" aria-hidden="true">' +
                  '<path d="M7 16L13 6M15 21L25 11M20 29L31 24" stroke="#2B1F1B" stroke-width="1.6" stroke-linecap="round" class="sb-draw-path" />' +
                '</svg>' +
                '<div class="sb-polaroid" style="--base-tilt:' + step.tilt + ';">' +
                  '<div class="sb-polaroid-frame sb-aspect-4-3">' +
                    '<img src="' + step.photo + '" alt="' + step.photoAlt + '" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';" />' +
                    '<div class="sb-polaroid-fallback">' +
                      '<span class="sb-pf-title">' + step.num + '</span>' +
                      '<span class="sb-pf-rule"></span>' +
                      '<span class="sb-pf-sub">' + step.fallbackLabel + '</span>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="sb-j-text">' +
              '<div class="sb-j-line">' +
                '<span class="sb-j-dot" aria-hidden="true"></span>' +
                '<p class="sb-j-stage">' + step.num + ' &middot; ' + step.stage + '</p>' +
                '<p class="sb-j-script">' + step.script + '</p>' +
                '<p class="sb-j-body">' + step.body + '</p>' +
              '</div>' +
            '</div>' +
          '</div>';
        journeyList.appendChild(rowWrap);
      });
    }

    initReveals();

    /* ---------- 6. Projects Filter, Modal & View More ---------- */
    var projGrid = $("#sb-proj-grid");
    var moreWrap = $("#sb-view-more-wrap");
    var filterBtns = $$("[data-sb-filter]");
    var activeFilter = "all";
    var projExpanded = false;

    function getProjectLimit() {
      if (!window.matchMedia) return 6;
      if (window.matchMedia("(max-width: 768px)").matches) return 3;
      if (window.matchMedia("(max-width: 1024px)").matches) return 4;
      return 6;
    }

    function syncMobileProjects() {
      var cards = $$(".sb-proj-card", projGrid);
      var limit = getProjectLimit();
      var hasMore = cards.length > limit;

      cards.forEach(function (c, idx) {
        c.classList.toggle("sb-mobile-hidden", hasMore && !projExpanded && idx >= limit);
      });

      if (!moreWrap) return;
      moreWrap.classList.toggle("has-more", hasMore);
      if (!hasMore) {
        moreWrap.innerHTML = "";
        return;
      }
      var remaining = cards.length - limit;
      moreWrap.innerHTML =
        '<button type="button" class="sb-view-more-btn" id="sb-view-more-btn">' +
        (projExpanded ? "Show Less \u2191" : "View More Projects (" + remaining + " more) \u2193") +
        "</button>";
      var btn = $("#sb-view-more-btn", moreWrap);
      if (btn) {
        btn.addEventListener("click", function () {
          projExpanded = !projExpanded;
          syncMobileProjects();
          if (!projExpanded) {
            var sec = $("#sb-projects");
            if (sec) sec.scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    }

    function renderProjects() {
      if (!projGrid) return;
      var list = PROJECTS.filter(function (p) {
        return activeFilter === "all" ? true : p.category === activeFilter;
      });
      projGrid.innerHTML = "";
      list.forEach(function (project) {
        var card = document.createElement("article");
        card.className = "sb-proj-card";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");

        var tagsHtml = project.tags.map(function (t) {
          return '<span class="sb-tag">' + t + '</span>';
        }).join("");

        card.innerHTML =
          '<div>' +
            '<div class="sb-proj-top">' +
              '<span class="sb-owner-pill ' + (project.category === "my" ? "is-my" : "is-team") + '">' + project.owner + '</span>' +
              '<span class="sb-script" style="font-size:1.25rem;color:var(--sb-muted);">#' + project.id + '</span>' +
            '</div>' +
            '<h3>' + project.name + '</h3>' +
            '<p class="sb-proj-desc">' + project.description + '</p>' +
          '</div>' +
          '<div>' +
            '<div class="sb-tags">' + tagsHtml + '</div>' +
            '<div class="sb-proj-foot">' +
              '<span class="sb-proj-details">' +
                '<span>View details</span>' +
                '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
              '</span>' +
              '<a href="' + project.link + '" target="_blank" rel="noopener noreferrer" class="sb-proj-ext" data-sb-ext>' +
                '<span>Open</span>' +
                '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10" stroke-linecap="round" stroke-linejoin="round" /></svg>' +
              '</a>' +
            '</div>' +
          '</div>';

        var ext = card.querySelector("[data-sb-ext]");
        if (ext) {
          ext.addEventListener("click", function (e) { e.stopPropagation(); });
        }
        card.addEventListener("click", function () { openModal(project); });
        card.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openModal(project);
          }
        });
        projGrid.appendChild(card);
      });
      syncMobileProjects();
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-sb-filter");
        projExpanded = false;
        filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        renderProjects();
      });
    });
    renderProjects();
    if (window.matchMedia) {
      ["(max-width: 768px)", "(max-width: 1024px)"].forEach(function (q) {
        var mqSb = window.matchMedia(q);
        if (mqSb.addEventListener) mqSb.addEventListener("change", syncMobileProjects);
        else if (mqSb.addListener) mqSb.addListener(syncMobileProjects);
      });
    }

    /* ---------- 7. Project Modal ---------- */
    var modal = $("#sb-modal");
    var closeBtns = $$("[data-sb-close-modal]");

    function openModal(project) {
      if (!modal) return;
      var pill = $("#sb-m-owner");
      pill.textContent = project.owner;
      pill.className = "sb-owner-pill " + (project.category === "my" ? "is-my" : "is-team");
      $("#sb-m-num").textContent = "Project #" + project.id;
      $("#sb-m-title").textContent = project.name;
      $("#sb-m-desc").textContent = project.description;
      $("#sb-m-tags").innerHTML = project.tags.map(function (t) {
        return '<span class="sb-skill-pill">' + t + '</span>';
      }).join("");
      var link = $("#sb-m-link");
      link.href = project.link;
      $("#sb-m-link-label").textContent = project.linkLabel;
      modal.classList.add("open");
    }

    function closeModal() {
      if (modal) modal.classList.remove("open");
    }

    closeBtns.forEach(function (btn) { btn.addEventListener("click", closeModal); });
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeModal();
        setMobile(false);
      }
    });

    /* ---------- 8. Skills Toggle ---------- */
    var skillCards = $("#sb-skill-cards");
    var skillTabBtns = $$("[data-sb-skill-tab]");
    var activeSkillTab = "core";

    function renderSkills() {
      if (!skillCards) return;
      var groups = SKILL_GROUPS[activeSkillTab] || [];
      skillCards.innerHTML = groups.map(function (g) {
        var pills = g.items.map(function (item) {
          return '<span class="sb-skill-pill">' + item + '</span>';
        }).join("");
        return '<div class="sb-skill-card"><h3>' + g.title + '</h3><div class="sb-skill-pills">' + pills + '</div></div>';
      }).join("");
    }

    skillTabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeSkillTab = btn.getAttribute("data-sb-skill-tab");
        skillTabBtns.forEach(function (b) {
          b.classList.remove("active-core", "active-team");
          if (b === btn) {
            b.classList.add(activeSkillTab === "core" ? "active-core" : "active-team");
          }
        });
        renderSkills();
      });
    });
    renderSkills();

    /* ---------- 9. Copy Email & Contact Form ---------- */
    var copyBtn = $("#sb-copy-email");
    var copyText = $("#sb-copy-text");
    var toast = $("#sb-toast");

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(DATA.profile.email).catch(function () {});
        }
        if (copyText) copyText.textContent = "Copied";
        if (toast) toast.classList.add("show");
        setTimeout(function () {
          if (copyText) copyText.textContent = "Copy";
          if (toast) toast.classList.remove("show");
        }, 2400);
      });
    }

    var form = $("#sb-contact-form");
    var sentNote = $("#sb-sent-note");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameInput = $("#sb-c-name");
        var emailInput = $("#sb-c-email");
        var msgInput = $("#sb-c-msg");
        var errName = $("#sb-err-name");
        var errEmail = $("#sb-err-email");
        var errMsg = $("#sb-err-msg");

        var ok = true;
        if (nameInput.value.trim().length < 2) {
          errName.textContent = "Please enter your name.";
          ok = false;
        } else { errName.textContent = ""; }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())) {
          errEmail.textContent = "Please enter a valid email address.";
          ok = false;
        } else { errEmail.textContent = ""; }

        if (msgInput.value.trim().length < 10) {
          errMsg.textContent = "Please write at least 10 characters.";
          ok = false;
        } else { errMsg.textContent = ""; }

        if (!ok) return;

        var subject = encodeURIComponent("Project enquiry from " + nameInput.value.trim());
        var body = encodeURIComponent("Name: " + nameInput.value.trim() + "\nEmail: " + emailInput.value.trim() + "\n\n" + msgInput.value.trim());
        window.location.href = "mailto:" + DATA.profile.email + "?subject=" + subject + "&body=" + body;
        if (sentNote) sentNote.style.display = "block";
        form.reset();
      });
    }

    /* ---------- 10. Connect with Nandni Popover ---------- */
    var connectWidget = $("#sb-connect-widget");
    var connectFab = $("#sb-connect-fab");
    var connectPanel = $("#sb-connect-panel");
    var connectClose = $("#sb-connect-close");
    var connectCopyBtn = $("#sb-connect-copy");

    function setConnectOpen(open) {
      if (!connectWidget || !connectFab || !connectPanel) return;
      connectWidget.classList.toggle("open", open);
      connectFab.setAttribute("aria-expanded", open ? "true" : "false");
      connectPanel.setAttribute("aria-hidden", open ? "false" : "true");
    }

    if (connectFab) {
      connectFab.addEventListener("click", function (e) {
        e.stopPropagation();
        setConnectOpen(!connectWidget.classList.contains("open"));
      });
    }
    if (connectClose) {
      connectClose.addEventListener("click", function () {
        setConnectOpen(false);
      });
    }
    if (connectCopyBtn) {
      connectCopyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(DATA.profile.email).catch(function () {});
        }
        var labelEl = connectCopyBtn.querySelector("span");
        if (labelEl) labelEl.textContent = "Copied!";
        if (toast) toast.classList.add("show");
        setTimeout(function () {
          if (labelEl) labelEl.textContent = "Copy Email";
          if (toast) toast.classList.remove("show");
        }, 2200);
      });
    }
    document.addEventListener("click", function (e) {
      if (connectWidget && connectWidget.classList.contains("open") && !connectWidget.contains(e.target)) {
        setConnectOpen(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setConnectOpen(false);
    });

    /* ---------- 11. Re-init on Design Switch ---------- */
    window.addEventListener("portfolio:designchange", function (e) {
      if (e.detail && e.detail.design === "scrapbook") {
        initReveals();
        onScroll();
      }
    });
  });
})();
