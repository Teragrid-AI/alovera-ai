/* Alovera — alovera.ai interactions */
(function () {
  "use strict";

  /* ---- Mobile nav ---- */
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

  /* ---- FAQ: only one item open at a time ---- */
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

  /* ---- Currency toggle (MYR / USD) with live FX + fallback ---- */
  var PRICE_MYR = 19;
  var FALLBACK_USD_RATE = 0.2443; // 1 MYR in USD (static fallback if FX API unreachable)
  var usdRate = null; // live rate once fetched
  var sym = document.getElementById("curSym");
  var amt = document.getElementById("curAmt");
  var note = document.getElementById("curNote");
  var toggle = document.getElementById("curToggle");
  var cur = "MYR";

  function render() {
    if (!sym || !amt || !note) return;
    if (cur === "MYR") {
      sym.textContent = "RM";
      amt.textContent = String(PRICE_MYR);
      note.textContent = "Malaysia price · MYR";
    } else {
      var rate = usdRate || FALLBACK_USD_RATE;
      var v = (PRICE_MYR * rate).toFixed(2);
      sym.textContent = "USD";
      amt.textContent = "$" + v;
      note.textContent = usdRate ? "≈ converted · live FX rate (ECB)" : "≈ converted · fixed rate " + (1 / FALLBACK_USD_RATE).toFixed(2);
    }
  }

  function loadFx() {
    if (usdRate !== null) return;
    // try open.er-api.com first, fall back to frankfurter, then static
    fetch("https://open.er-api.com/v6/latest/MYR")
      .then(function (r) { if (!r.ok) throw new Error("er-api"); return r.json(); })
      .then(function (d) {
        if (d.result === "success" && d.rates && d.rates.USD) {
          usdRate = d.rates.USD;
          if (cur === "USD") render();
        }
      })
      .catch(function () {
        return fetch("https://api.frankfurter.app/latest?from=MYR&to=USD", { redirect: "follow" })
          .then(function (r) { if (!r.ok) throw new Error("frankfurter"); return r.json(); })
          .then(function (d) {
            if (d.rates && d.rates.USD) { usdRate = d.rates.USD; if (cur === "USD") render(); }
          })
          .catch(function () { /* keep fallback rate */ });
      });
  }

  if (toggle) {
    toggle.querySelectorAll(".cur-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cur = btn.getAttribute("data-cur");
        toggle.querySelectorAll(".cur-btn").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        render();
        loadFx(); // fetch live rate lazily (and re-render once loaded)
      });
    });
  }

  /* ---- Lead form: AJAX to FormSubmit, graceful fallback to normal POST ---- */
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (ev) {
      var fnote = document.getElementById("formNote");
      if (!fnote || !window.fetch) return; // no JS support -> native POST
      ev.preventDefault();
      var btn = form.querySelector("button[type=submit]");
      var data = new FormData(form);

      btn.disabled = true;
      btn.textContent = "Sending…";
      fnote.textContent = "One moment…";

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
          fnote.textContent = "Something went wrong — please email agentic@aiteragrid.com and we'll help directly.";
        });
    });
  }
})();
