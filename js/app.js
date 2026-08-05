/* Alovera — app.js */
(function () {
  "use strict";

  // FAQ: close other open items when one opens
  var faqList = document.getElementById("faqList");
  if (faqList) {
    faqList.querySelectorAll("details").forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) {
          faqList.querySelectorAll("details[open]").forEach(function (o) {
            if (o !== d) o.open = false;
          });
        }
      });
    });
  }

  // Contact form: success feedback via FormSubmit
  var form = document.querySelector(".contact-form");
  var note = document.getElementById("formNote");
  if (form && note) {
    form.addEventListener("submit", function () {
      note.textContent = "Thanks — we'll be in touch within one business day.";
    });
  }
})();
