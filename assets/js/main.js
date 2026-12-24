// Bibek Lama portfolio — small behaviours only.
// 1) Resume download button: turns the stored PDF text back into a file.
// 2) Tabs: show one section at a time, hash in the URL (#projects etc.).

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
  }

  window.addEventListener("hashchange", function () { showTab(tabFromHash()); });
  showTab(tabFromHash());

  var buttons = document.querySelectorAll("[data-download-resume]");
  buttons.forEach(function (button) {
    button.addEventListener("click", downloadResume);
  });
})();
