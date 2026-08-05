/* Alovera — alovera.ai interactions */
(function () {
  "use strict";

  /* ---- Mobile nav ---- */
  var burger = document.getElementById("navBurger");
  var mobile = document.getElementById("navMobile");
  if (burger && mobile) {
    burger.addEventListener("click", function () {
      var open = mobile.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobile.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { mobile.classList.remove("open"); });
    });
  }

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll(".section-head, .feature, .pain-list li, .steps li, .roadmap-item, .plan, .faq-list details, .phone");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---- Lead form (FormSubmit AJAX, graceful fallback to normal POST) ---- */
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var btn = form.querySelector("button[type=submit]");
      var note = document.getElementById("formNote");
      if (!note) return;
      var data = new FormData(form);
      data.append("_subject", "Alovera demo request — new lead");

      btn.disabled = true;
      btn.textContent = "Sending…";
      note.textContent = "One moment…";

      fetch("https://formsubmit.co/ajax/agentic@aiteragrid.com", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: data
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success === "true" || res.success === true) {
            form.innerHTML = "";
            var done = document.createElement("div");
            done.className = "form-done";
            done.innerHTML = "<h3>Thank you — we've got it.</h3><p class=\"section-sub\">We'll reply within one business day with a short demo tailored to your business.</p>";
            form.appendChild(done);
          } else {
            throw new Error("FormSubmit rejected");
          }
        })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = "Book my demo";
          note.textContent = "Something went wrong — please email agentic@aiteragrid.com and we'll help directly.";
        });
    });
  }
})();
