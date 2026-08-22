/* Alovera — alovera.ai interactions (v5) */
(function () {
  "use strict";

  /* ---- i18n helper (dictionary lives in js/i18n.js, loaded before app.js) ---- */
  var I18N = window.AloveraI18n || { t: function (k) { return k; }, onChange: function () {} };
  function T(key) { return I18N.t(key); }

  /* ---- Mobile nav ---- */
  var burger = document.getElementById("navBurger");
  var mobile = document.getElementById("navMobile");
  if (burger && mobile) {
    burger.addEventListener("click", function () {
      var open = mobile.hidden;
      mobile.hidden = !open;
      mobile.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    mobile.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobile.hidden = true;
        mobile.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---- Sticky nav scrolled state ---- */
  var nav = document.getElementById("nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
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

  /* ============================================================
     Live chat demo — scripted loop + clickable quick actions
     ============================================================ */
  var body = document.getElementById("demoBody");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function now() {
    var d = new Date();
    var h = d.getHours() % 12 || 12;
    var m = ("0" + d.getMinutes()).slice(-2);
    return h + ":" + m + (d.getHours() < 12 ? " AM" : " PM");
  }
  function msgEl(cls, inner) {
    var el = document.createElement("div");
    el.className = cls;
    el.innerHTML = inner;
    var t = document.createElement("span");
    t.className = "msg-time";
    t.textContent = now();
    el.appendChild(t);
    return el;
  }
  function addMsg(cls, inner) {
    body.appendChild(msgEl(cls, inner));
    body.scrollTop = body.scrollHeight;
  }
  function addTyping(cb) {
    var el = document.createElement("div");
    el.className = "typing";
    el.innerHTML = "<i></i><i></i><i></i>";
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
    setTimeout(function () { el.remove(); cb(); }, reduced ? 250 : 1100);
  }
  function resetDemo() {
    if (!body) return;
    body.innerHTML = "";
    addMsg("msg msg-in", "<p>" + T("demo.msg0") + "</p>");
    addTyping(function () {
      addMsg("msg msg-out", "<p><span class=\"msg-check\" aria-hidden=\"true\">✓</span> " + T("demo.msg1") + "</p><p class=\"msg-sub\">" + T("demo.msg1sub") + "</p>");
      scheduleNext(3000);
    });
  }
  function demoText(key, which) {
    return T("demo.actions." + key + "." + which);
  }
  var actions = {
    invoice: { user: function () { return demoText("invoice", "user"); }, ai: function () { return demoText("invoice", "ai"); } },
    chase: { user: function () { return demoText("chase", "user"); }, ai: function () { return demoText("chase", "ai"); } },
    student: { user: function () { return demoText("student", "user"); }, ai: function () { return demoText("student", "ai"); } },
    report: { user: function () { return demoText("report", "user"); }, ai: function () { return demoText("report", "ai"); } }
  };
  var order = ["invoice", "chase", "student", "report"];
  var idx = 0;
  var timer = null;

  function scheduleNext(delay) {
    timer = setTimeout(function () {
      var key = order[idx % order.length];
      idx++;
      addMsg("msg msg-in", "<p>" + actions[key].user() + "</p>");
      addTyping(function () {
        addMsg("msg msg-out", "<p>" + actions[key].ai() + "</p>");
        scheduleNext(4200);
      });
    }, delay);
  }

  if (body) {
    resetDemo();
    var chips = document.getElementById("demoChips");
    if (chips) {
      chips.querySelectorAll(".demo-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
          if (timer) clearTimeout(timer);
          var key = chip.getAttribute("data-action");
          addMsg("msg msg-in", "<p>" + actions[key].user() + "</p>");
          addTyping(function () {
            addMsg("msg msg-out", "<p>" + actions[key].ai() + "</p>");
            scheduleNext(4200);
          });
        });
      });
    }
  }

  /* ============================================================
     Currency toggle (MYR / USD) with live FX + fallback
     ============================================================ */
  var PRICE_MYR = 19;
  var FALLBACK_USD_RATE = 0.2443;
  var usdRate = null;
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
      note.textContent = T("cur.noteMYR");
    } else {
      var rate = usdRate || FALLBACK_USD_RATE;
      var v = (PRICE_MYR * rate).toFixed(2);
      sym.textContent = "USD";
      amt.textContent = "$" + v;
      note.textContent = usdRate ? T("cur.noteUSDlive") : T("cur.noteUSDfixed") + " " + (1 / FALLBACK_USD_RATE).toFixed(2);
    }
  }

  function loadFx() {
    if (usdRate !== null) return;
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
        loadFx();
      });
    });
  }

  /* ---- Lead form: AJAX to FormSubmit, graceful fallback to normal POST ---- */
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (ev) {
      var fnote = document.getElementById("formNote");
      if (!fnote || !window.fetch) return;
      ev.preventDefault();
      var btn = form.querySelector("button[type=submit]");
      var data = new FormData(form);

      btn.disabled = true;
      btn.textContent = T("form.sending");
      fnote.textContent = T("form.onemoment");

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
            done.innerHTML = "<h3>" + T("form.doneTitle") + "</h3><p class=\"section-sub\">" + T("form.doneText") + "</p>";
            form.appendChild(done);
          } else {
            throw new Error("FormSubmit rejected");
          }
        })
        .catch(function () {
          btn.disabled = false;
          btn.textContent = T("form.submit");
          fnote.textContent = T("form.error");
        });
    });
  }

  /* ---- Re-render dynamic content when language changes ---- */
  I18N.onChange(function () {
    if (toggle) render();
    if (body) {
      if (timer) clearTimeout(timer);
      idx = 0;
      resetDemo();
    }
  });
})();
