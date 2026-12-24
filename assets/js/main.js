// Bibek Lama portfolio — small behaviours only.
// 1) Resume download button: turns the stored PDF text back into a file.
// 2) Footer year is not needed; the page is static on purpose.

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

  var buttons = document.querySelectorAll("[data-download-resume]");
  buttons.forEach(function (button) {
    button.addEventListener("click", downloadResume);
  });
})();
