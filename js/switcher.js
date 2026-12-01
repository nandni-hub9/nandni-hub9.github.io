/* ==========================================================================
   Header Design Switcher — Manages active portfolio theme across all 3 designs
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "nandni_portfolio_design";
  var DESIGNS = (window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.designs) || [
    { id: "swiss", number: "01", name: "Swiss Editorial", shortName: "Swiss", tagline: "Poster Grid & Archive", colors: ["#F3EFE6", "#C81D25", "#111111"], themeColor: "#F3EFE6" },
    { id: "scrapbook", number: "02", name: "Scrapbook", shortName: "Scrapbook", tagline: "Warm Editorial & Polaroids", colors: ["#FBF7F0", "#4C362E", "#D1E0EE"], themeColor: "#4C362E" },
    { id: "lookbook", number: "03", name: "Lookbook", shortName: "Lookbook", tagline: "Luxury Magazine & Arch", colors: ["#F2ECE4", "#2A1111", "#A87B6C"], themeColor: "#F2ECE4" },
    { id: "navy", number: "04", name: "Navy & Gold", shortName: "Navy & Gold", tagline: "Classic Editorial & Bento", colors: ["#0b1a33", "#c9a227", "#f7f4ec"], themeColor: "#0b1a33" },
  ];

  var validIds = DESIGNS.map(function (d) { return d.id; });

  function getDesignMeta(id) {
    for (var i = 0; i < DESIGNS.length; i++) {
      if (DESIGNS[i].id === id) return DESIGNS[i];
    }
    return DESIGNS[0];
  }

  function getInitialDesign() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("design");
      if (q && validIds.indexOf(q) !== -1) return q;
    } catch (e) {}

    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && validIds.indexOf(saved) !== -1) return saved;
    } catch (e) {}

    return "swiss";
  }

  function setActiveDesign(id, options) {
    options = options || {};
    if (validIds.indexOf(id) === -1) id = "swiss";
    var meta = getDesignMeta(id);

    document.documentElement.setAttribute("data-design", id);

    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", meta.themeColor);

    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (e) {}

    try {
      var url = new URL(window.location.href);
      if (url.searchParams.get("design")) {
        url.searchParams.set("design", id);
        window.history.replaceState({}, "", url.toString());
      }
    } catch (e) {}

    renderAllSwitchers(id);
    closeAllMenus();

    if (options.scrollToTop !== false) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    try {
      window.dispatchEvent(new CustomEvent("portfolio:designchange", { detail: { design: id } }));
    } catch (e) {}
  }

  function closeAllMenus() {
    var wraps = document.querySelectorAll("[data-design-switcher]");
    wraps.forEach(function (wrap) {
      wrap.classList.remove("open");
      var btn = wrap.querySelector(".ds-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function createSwatchSvg() {
    return (
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
      '<rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1"/>' +
      '<rect x="9" y="1.5" width="5.5" height="5.5" rx="1"/>' +
      '<rect x="1.5" y="9" width="5.5" height="5.5" rx="1"/>' +
      '<rect x="9" y="9" width="5.5" height="5.5" rx="1"/>' +
      "</svg>"
    );
  }

  function createChevronSvg() {
    return (
      '<svg class="ds-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
      '<path d="M2.5 4.5L6 8l3.5-3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function createCheckSvg() {
    return (
      '<svg class="ds-check" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path d="M3 8.5l3.2 3.2L13 4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function renderAllSwitchers(activeId) {
    var active = getDesignMeta(activeId);
    var wraps = document.querySelectorAll("[data-design-switcher]");
    wraps.forEach(function (wrap) {
      var listHtml = DESIGNS.map(function (d) {
        var isCurrent = d.id === activeId;
        var dots = d.colors
          .map(function (c) {
            return '<span class="ds-dot" style="background:' + c + '"></span>';
          })
          .join("");
        return (
          '<button type="button" class="ds-option' +
          (isCurrent ? " is-active" : "") +
          '" data-design-choice="' +
          d.id +
          '" role="menuitemradio" aria-checked="' +
          (isCurrent ? "true" : "false") +
          '">' +
          '<span class="ds-dots" aria-hidden="true">' +
          dots +
          "</span>" +
          '<span class="ds-opt-text">' +
          '<span class="ds-opt-title">' +
          d.number +
          " &middot; " +
          d.name +
          "</span>" +
          '<span class="ds-opt-sub">' +
          d.tagline +
          "</span>" +
          "</span>" +
          '<span class="ds-opt-mark">' +
          (isCurrent ? createCheckSvg() : "") +
          "</span>" +
          "</button>"
        );
      }).join("");

      wrap.innerHTML =
        '<button type="button" class="ds-trigger" aria-haspopup="menu" aria-expanded="false" title="Switch portfolio design">' +
        '<span class="ds-icon">' +
        createSwatchSvg() +
        "</span>" +
        '<span class="ds-label-full">Design: ' +
        active.name +
        "</span>" +
        '<span class="ds-label-short">' +
        active.shortName +
        "</span>" +
        createChevronSvg() +
        "</button>" +
        '<div class="ds-menu" role="menu" aria-label="Choose portfolio design">' +
        '<div class="ds-menu-head">Switch Portfolio Design</div>' +
        listHtml +
        "</div>";

      var trigger = wrap.querySelector(".ds-trigger");
      trigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var isOpen = wrap.classList.contains("open");
        closeAllMenus();
        if (!isOpen) {
          wrap.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });

      var options = wrap.querySelectorAll("[data-design-choice]");
      options.forEach(function (opt) {
        opt.addEventListener("click", function (e) {
          e.stopPropagation();
          var targetId = opt.getAttribute("data-design-choice");
          setActiveDesign(targetId, { scrollToTop: true });
        });
      });
    });
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-design-switcher]")) {
      closeAllMenus();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAllMenus();
  });

  window.PORTFOLIO_SWITCHER = {
    getActive: function () {
      return document.documentElement.getAttribute("data-design") || "swiss";
    },
    setActive: setActiveDesign,
  };

  document.addEventListener("DOMContentLoaded", function () {
    var initial = getInitialDesign();
    setActiveDesign(initial, { scrollToTop: false });
  });
})();
