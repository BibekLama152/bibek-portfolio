// Bibek Lama portfolio — small behaviours only.
// 1) Resume download button: turns the stored PDF text back into a file.
// 2) Tabs: show one section at a time, hash in the URL (#projects etc.).
// 3) Demo swipe: swipe left/right on the page content to change tab.

(function () {
  "use strict";

  function downloadResume() {
    var base64 = window.RESUME_PDF_BASE64;
    if (!base64) {
      window.location.href = "resume.pdf";
      return;
    }
    var binary = atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    var blob = new Blob([bytes], { type: "application/pdf" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "Bibek_Lama_Resume.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }


  // --- Tabs -------------------------------------------------------------
  // Home holds hero + About + Background. Other tabs hold one section each.
  var TABS = ["home", "skills", "projects", "resume", "contact"];
  var ALIASES = { top: "home", about: "home", background: "home" };

  function tabFromHash() {
    var name = window.location.hash.replace("#", "").toLowerCase();
    if (ALIASES[name]) name = ALIASES[name];
    return TABS.indexOf(name) >= 0 ? name : "home";
  }

  function showTab(name) {
    document.querySelectorAll("[data-panel]").forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-panel") !== name;
    });
    document.querySelectorAll("[data-tab-link]").forEach(function (link) {
      var isActive = link.getAttribute("data-tab-link") === name;
      link.classList.toggle("active", isActive);
      if (link.getAttribute("role") === "tab") {
        link.setAttribute("aria-selected", isActive ? "true" : "false");
      }
    });
    window.scrollTo(0, 0);
    // Keep the active tab visible in the sideways phone nav, scrolling
    // only the smallest amount needed (nearest edge). Never centre it:
    // centring pushed the nav to its end and looked out of sync.
    var nav = document.querySelector(".site-nav");
    var active = nav && nav.querySelector("[data-tab-link].active");
    if (nav && active && nav.scrollWidth > nav.clientWidth) {
      var navBox = nav.getBoundingClientRect();
      var tabBox = active.getBoundingClientRect();
      var pad = 24; // clear of the edge fade
      if (tabBox.left < navBox.left + pad) {
        nav.scrollLeft -= (navBox.left + pad) - tabBox.left;
      } else if (tabBox.right > navBox.right - pad) {
        nav.scrollLeft += tabBox.right - (navBox.right - pad);
      }
      // Fully visible already: leave nav exactly where it is.
    }
  }

  // --- Swipe between tabs (demo) ---------------------------------------
  // Swipe left = next tab, swipe right = previous tab, in TABS order.
  // Guards so it never fights normal use:
  // - touches starting in the header/tab nav are ignored (nav scrolls itself)
  // - touches starting inside a sideways-scrolling area are ignored
  // - the swipe must be mostly horizontal: at least 60px across, clearly
  //   wider than tall, and quick — vertical page scrolling never triggers it
  var swipe = null;
  var suppressClickUntil = 0;

  function startsInSidewaysScroller(el) {
    while (el && el !== document.body) {
      if (el.scrollWidth > el.clientWidth + 4) {
        var overflowX = window.getComputedStyle(el).overflowX;
        if (overflowX === "auto" || overflowX === "scroll") return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  document.addEventListener("touchstart", function (event) {
    swipe = null;
    if (event.touches.length !== 1) return;
    var target = event.target;
    if (target.closest && target.closest(".site-header")) return;
    if (startsInSidewaysScroller(target)) return;
    var touch = event.touches[0];
    swipe = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  }, { passive: true });

  document.addEventListener("touchend", function (event) {
    if (!swipe || event.changedTouches.length !== 1) { swipe = null; return; }
    var touch = event.changedTouches[0];
    var dx = touch.clientX - swipe.x;
    var dy = touch.clientY - swipe.y;
    var dt = Date.now() - swipe.time;
    swipe = null;
    if (dt > 600) return;
    if (Math.abs(dx) < 60) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.8) return;
    var index = TABS.indexOf(tabFromHash());
    var next = dx < 0 ? index + 1 : index - 1;
    if (next < 0 || next >= TABS.length) return;
    // A swipe that started on a link/button must not also tap it.
    suppressClickUntil = Date.now() + 400;
    window.location.hash = TABS[next];
  }, { passive: true });

  document.addEventListener("click", function (event) {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  window.addEventListener("hashchange", function () { showTab(tabFromHash()); });
  showTab(tabFromHash());

  var buttons = document.querySelectorAll("[data-download-resume]");
  buttons.forEach(function (button) {
    button.addEventListener("click", downloadResume);
  });
})();
