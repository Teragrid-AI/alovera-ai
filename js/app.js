/* Alovera — app.js */
(function () {
  "use strict";

  // Mobile nav toggle
  var burger = document.getElementById("navBurger");
  var mobile = document.getElementById("navMobile");
  if (burger && mobile) {
    burger.addEventListener("click", function () {
      var open = mobile.hidden;
      mobile.hidden = !open;
      burger.setAttribute("aria-expanded", String(open));
    });
    mobile.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobile.hidden = true;
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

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

  // Contact form: success feedback via FormSubmit's _next redirect-less flow
  var form = document.querySelector(".contact-form");
  var note = document.getElementById("formNote");
  if (form && note) {
    form.addEventListener("submit", function () {
      note.textContent = "Thanks — we'll be in touch within one business day.";
    });
  }
})();
