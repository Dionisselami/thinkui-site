/* offer30.js: GB46, 30% off for 20 minutes (homepage A/B variant popup30).
   The server owns the timer (keyed by visitor IP); this file only shows it. */
(function () {
  "use strict";

  var LOGO_SVG = "<svg aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 96.31 26.0\"><g transform=\"translate(-3.600 -6.256) scale(0.55814)\"><circle cx=\"24.30\" cy=\"28\" r=\"12.0\" fill=\"#f0dcc8\"/><circle cx=\"39.70\" cy=\"25\" r=\"9.0\" fill=\"#f0dcc8\"/><circle cx=\"47.40\" cy=\"33\" r=\"7.0\" fill=\"#f0dcc8\"/><circle cx=\"38.60\" cy=\"40\" r=\"9.0\" fill=\"#f0dcc8\"/><circle cx=\"24.30\" cy=\"40\" r=\"9.5\" fill=\"#f0dcc8\"/><circle cx=\"33.10\" cy=\"33\" r=\"10.5\" fill=\"#f0dcc8\"/><circle cx=\"9.45\" cy=\"53.0\" r=\"3.0\" fill=\"#f0dcc8\"/></g><g transform=\"translate(40.0 19.0938) scale(0.016785)\"><path fill=\"#faf9f7\" d=\"M211.8086954727769 0.0V-660.0H338.81083170324564V0.0ZM19.23781331628561 -552.4268827885389V-660.0H531.9055335558951V-552.4268827885389ZM594.9040309377015 0.0V-310.4764055609703L594.7611767016351 -705.9766075499356H722.1680050827563V-548.643482029438Q722.1680050827563 -528.072092693299 720.5846535842866 -503.8219989594072Q719.0013020858169 -479.57190522551537 715.7512635756284 -453.7384411022067Q712.5012250654399 -427.90497697889805 708.9178735669702 -401.8453623447567Q705.3345220685005 -375.7857477106154 701.2868826761842 -351.261990506202H719.5250345878303Q732.5725940540433 -411.5715317539871 754.858254570514 -452.66683451645076Q777.1439150869846 -493.76213727891445 812.584400722757 -514.881251744926Q848.0248863585293 -536.0003662109375 899.2155209481716 -536.0003662109375Q988.858471095562 -536.0003662109375 1033.0370788536966 -473.03601292334497Q1077.2156866118312 -410.07165963575244 1077.2156866118312 -282.3808782733977V0.0H950.2849774993956V-266.5472266897559Q950.2849774993956 -349.80858939513564 925.868528816849 -389.0226912740618Q901.4520801343024 -428.23679315298796 852.0476655513048 -428.23679315298796Q810.5480041541159 -428.23679315298796 782.3934827577323 -402.52265058271587Q754.2389613613486 -376.8085080124438 738.9534272737801 -331.7253309022635Q723.6678931862116 -286.64215379208326 721.0490344837308 -226.9755699597299V0.0ZM1180.1659168079495 0.0V-522.5241379514337H1306.3109203539789V0.0ZM1243.3574611134827 -598.7375895157456Q1204.8026305550416 -598.7375895157456 1184.6628959719876 -614.9010055632772Q1164.5231613889337 -631.0644216108087 1164.5231613889337 -662.1952872584786Q1164.5231613889337 -693.5981625848267 1184.757823819347 -709.847192980759Q1204.9924862497605 -726.0962233766913 1243.2645764331478 -726.0962233766913Q1282.3686685770435 -726.0962233766913 1302.5778446543804 -709.7984037846327Q1322.7870207317173 -693.500584192574 1322.7870207317173 -662.1734107714911Q1322.7870207317173 -631.3695702401823 1302.515935204147 -615.053579877964Q1282.2448496765767 -598.7375895157456 1243.3574611134827 -598.7375895157456ZM1415.9040309377015 0.0V-309.9760102927685L1415.7611767016351 -522.5241379514337H1522.500778928399L1518.3106195405126 -349.16675386577845H1534.8344450481236Q1546.8581557534635 -412.4525262787938 1570.1200299970806 -453.8454539012164Q1593.3819042406976 -495.23838152363896 1630.3104974664748 -515.6193738672882Q1667.239090692252 -536.0003662109375 1718.024921234697 -536.0003662109375Q1806.8583969809115 -536.0003662109375 1852.5370417963713 -473.5122499037534Q1898.2156866118312 -411.0241335965693 1898.2156866118312 -280.9047822654247V0.0H1771.2849774993956V-268.1187192052603Q1771.2849774993956 -350.73730033263564 1746.8208843376487 -389.3680042102933Q1722.356791175902 -427.99870808795094 1673.4047502800822 -427.99870808795094Q1631.5241713784635 -427.99870808795094 1602.5720905158669 -401.4275207519531Q1573.6200096532702 -374.8563334159553 1558.3582938089967 -328.7613525427878Q1543.096577964723 -282.6663716696203 1542.0490344837308 -223.02356394007802V0.0ZM2000.9040309377015 0.0V-706.5004272460938H2125.167992003262V-312.9293023981154Q2160.3105861134827 -332.78642927110195 2191.357862200588 -358.0958455428481Q2222.4051382876933 -383.40526181459427 2248.107184998691 -411.54800052009523Q2273.809231709689 -439.6907392255962 2292.868523729965 -468.1430736742914Q2311.9278157502413 -496.59540812298656 2323.165881924331 -522.6669921875H2468.144465852529Q2453.239904489368 -484.61931355670094 2428.109157010913 -446.86929103173316Q2402.9784095324576 -409.11926850676537 2369.0142437089235 -376.60735720582306Q2335.0500778853893 -344.09544590488076 2292.669025234878 -320.2859061099589Q2250.287972584367 -296.476366315037 2201.287554062903 -286.3096531443298V-272.8095703125Q2262.9785911887884 -281.5241146981716 2304.85972231254 -267.90520222857594Q2346.740853436291 -254.28628975898027 2374.5740908570588 -225.8458956759423Q2402.4073282778263 -197.40550159290433 2420.9427344836295 -159.79840741865337Q2439.4781406894326 -122.19131324440241 2454.2158290296793 -82.2628551647067L2480.001268658787 0.0H2341.7609470896423L2326.142258413136 -54.929042272269726Q2310.1190025620162 -102.7621227428317 2291.0480775292963 -139.4761635903269Q2271.9771524965763 -176.1902044378221 2242.084684090689 -197.16624378040433Q2212.1922156848013 -218.14228312298656 2162.7161821611226 -218.21371024101973L2125.167992003262 -218.2851373590529V0.0ZM2823.3807750865817 13.547655377537012Q2765.856756299734 13.547655377537012 2720.1066407691687 1.4761912021785975Q2674.3565252386034 -10.595272973179817 2640.2612399142236 -33.76199050247669Q2606.1659545898438 -56.92870803177357 2583.6183151975274 -89.89304896816611Q2561.070675805211 -122.85738990455866 2549.7135431207716 -164.7621845062822Q2538.356410436332 -206.66697910800576 2538.356410436332 -256.40508015826344V-660.0H2665.358546666801V-261.3813374824822Q2665.358546666801 -207.47691417485476 2682.929800853133 -171.42960103042424Q2700.5010550394654 -135.38228788599372 2735.464984714985 -117.56106857955456Q2770.4289143905044 -99.7398492731154 2822.8569553904235 -99.7398492731154Q2876.618309378624 -99.7398492731154 2911.415582560003 -117.4658392034471Q2946.2128557413816 -135.1918291337788 2963.6174534335732 -171.29865155555308Q2981.022051125765 -207.40547397732735 2981.022051125765 -261.3813374824822V-660.0H3107.4289405420423V-256.40508015826344Q3107.4289405420423 -127.71446155384183 3035.5717213917524 -57.08340308815241Q2963.7145022414625 13.547655377537012 2823.3807750865817 13.547655377537012ZM3226.4040018729866 0.0V-660.0H3354.9299577996135V0.0Z\"/></g></svg>";

  var X_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';

  var API_STATE = "/api/offer30/state";
  var API_START = "/api/offer30/start";
  var API_EVENT = "/api/offer30/event";
  var API_CLAIM = "/api/offer30/claim";

  var DEFAULT_PRICES = {
    monthly: { net: "$6.99", list: "$9.99", suffix: "/month" },
    lifetime: { net: "$133", list: "$190", suffix: "once" }
  };

  // ---- environment helpers ------------------------------------------------

  function isQA() {
    try {
      if (typeof URLSearchParams !== "undefined") {
        return new URLSearchParams(location.search).get("ab") === "popup30";
      }
    } catch (e) { /* fall through */ }
    return /[?&]ab=popup30(?:&|$)/.test(location.search);
  }

  var QA = isQA();

  function withQA(url) {
    if (!QA) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "qa=1";
  }

  function getJSON(url) {
    return fetch(url, {
      method: "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json" },
      cache: "no-store"
    }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }

  function postJSON(url, body) {
    var payload = body || {};
    if (QA) payload.qa = 1;
    return fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(payload)
    }).then(function (r) {
      var status = r.status;
      return r.json().catch(function () { return {}; }).then(function (data) {
        return { status: status, ok: r.ok, data: data || {} };
      });
    });
  }

  function now() {
    return (typeof performance !== "undefined" && performance.now) ? performance.now() : 0;
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { return false; }
  }

  function isFinePointer() {
    try {
      return window.matchMedia && window.matchMedia("(pointer:fine)").matches;
    } catch (e) { return false; }
  }

  // ---- state --------------------------------------------------------------

  var S = null;              // last known server state
  var deadline = 0;          // performance.now() based
  var rafId = 0;
  var loopRunning = false;
  var tornDown = false;

  var modalEl = null;
  var barEl = null;
  var timeEls = [];          // all [data-o30-time]
  var fillEls = [];          // all [data-o30-fill]
  var lastSecond = -1;

  var lastFocused = null;
  var modalOpen = false;
  var barShown = false;
  var barViewSent = false;
  var claimAttempt = 0;

  var triggersArmed = false;
  var triggerTimer = 0;
  var exitHandler = null;
  var loadTime = 0;

  var selectedPlan = "starter";
  var claimBusy = false;

  // ---- teardown -----------------------------------------------------------

  function teardown() {
    tornDown = true;
    stopLoop();
    if (triggerTimer) { clearTimeout(triggerTimer); triggerTimer = 0; }
    if (exitHandler) {
      document.removeEventListener("mouseout", exitHandler, true);
      exitHandler = null;
    }
    removeModal();
    removeBar();
    document.documentElement.classList.remove("o30-lock");
    document.documentElement.classList.remove("o30-bar-on");
    restoreScroll();
  }

  function restoreScroll() {
    // body scroll is controlled via html.o30-lock; nothing else to restore
  }

  // ---- countdown loop -----------------------------------------------------

  function formatTime(sec) {
    if (sec < 0) sec = 0;
    var total = Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    var ss = s < 10 ? "0" + s : "" + s;
    if (m < 10) return m + ":" + ss;
    var mm = m < 10 ? "0" + m : "" + m;
    return mm + ":" + ss;
  }

  function setTimeText(txt) {
    for (var i = 0; i < timeEls.length; i++) {
      if (timeEls[i].textContent !== txt) timeEls[i].textContent = txt;
    }
  }

  function setFill(ratio) {
    if (ratio < 0) ratio = 0;
    if (ratio > 1) ratio = 1;
    var v = "scaleX(" + ratio + ")";
    for (var i = 0; i < fillEls.length; i++) {
      fillEls[i].style.transform = v;
    }
  }

  function collectTimeEls() {
    timeEls = [];
    fillEls = [];
    var t = document.querySelectorAll("[data-o30-time]");
    for (var i = 0; i < t.length; i++) timeEls.push(t[i]);
    var f = document.querySelectorAll("[data-o30-fill]");
    for (var j = 0; j < f.length; j++) fillEls.push(f[j]);
  }

  function startLoop() {
    if (loopRunning) return;
    loopRunning = true;
    lastSecond = -1;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    loopRunning = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  function tick() {
    if (!loopRunning) return;
    var t = now();
    var leftMs = deadline - t;
    var leftSec = leftMs / 1000;
    if (leftSec < 0) leftSec = 0;

    var whole = Math.ceil(leftSec);
    if (whole !== lastSecond) {
      lastSecond = whole;
      setTimeText(formatTime(whole));
    }

    var dur = (S && S.duration) ? S.duration : 1200;
    setFill(leftSec / dur);

    if (leftMs <= 0) {
      showExpired();
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function syncDeadline(state) {
    S = state;
    var rem = typeof state.remaining === "number" ? state.remaining : 0;
    deadline = now() + rem * 1000;
    if (!(rem > 0)) { showExpired(); return; }
    lastSecond = -1;
    collectTimeEls();
    startLoop();
  }

  // ---- modal --------------------------------------------------------------

  function buildModal(state) {
    var prices = (state && state.prices) || DEFAULT_PRICES;
    var monthly = prices.monthly || DEFAULT_PRICES.monthly;
    var lifetime = prices.lifetime || DEFAULT_PRICES.lifetime;

    var wrap = document.createElement("div");
    wrap.className = "o30";
    wrap.setAttribute("role", "presentation");

    var backdrop = document.createElement("div");
    backdrop.className = "o30__backdrop";
    wrap.appendChild(backdrop);

    var card = document.createElement("div");
    card.className = "o30__card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "o30-title");

    // close
    var closeBtn = document.createElement("button");
    closeBtn.className = "o30__close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML = X_SVG;
    closeBtn.addEventListener("click", onCloseModal);
    card.appendChild(closeBtn);

    // logo
    var logo = document.createElement("div");
    logo.className = "o30__logo";
    logo.innerHTML = LOGO_SVG;
    card.appendChild(logo);

    // title
    var title = document.createElement("h2");
    title.id = "o30-title";
    title.className = "o30__title";
    title.textContent = "30% off ThinkUI";
    card.appendChild(title);

    // timer
    var timer = document.createElement("div");
    timer.className = "o30__timer";
    var lbl = document.createElement("span");
    lbl.className = "o30__timer-lbl";
    lbl.textContent = "for the next";
    var time = document.createElement("span");
    time.className = "o30__time";
    time.setAttribute("data-o30-time", "");
    time.textContent = "";
    timer.appendChild(lbl);
    timer.appendChild(time);
    card.appendChild(timer);

    // track
    var track = document.createElement("div");
    track.className = "o30__track";
    track.setAttribute("aria-hidden", "true");
    var fill = document.createElement("div");
    fill.className = "o30__fill";
    fill.setAttribute("data-o30-fill", "");
    track.appendChild(fill);
    card.appendChild(track);

    // plans
    var plans = document.createElement("div");
    plans.className = "o30__plans";
    plans.setAttribute("role", "radiogroup");
    plans.setAttribute("aria-label", "Plan");

    plans.appendChild(buildPlanTile("starter", "Monthly", monthly, selectedPlan === "starter"));
    plans.appendChild(buildPlanTile("lifetime", "Lifetime", lifetime, selectedPlan === "lifetime"));

    plans.addEventListener("keydown", onPlansKeydown);
    card.appendChild(plans);

    // cta
    var cta = document.createElement("button");
    cta.className = "btn btn--primary btn--lg btn--block o30__cta";
    cta.type = "button";
    cta.setAttribute("data-o30-cta", "");
    cta.textContent = "Claim 30% off";
    cta.addEventListener("click", onClaim);
    card.appendChild(cta);

    // error
    var err = document.createElement("p");
    err.className = "o30__err";
    err.setAttribute("data-o30-err", "");
    err.hidden = true;
    err.setAttribute("role", "alert");
    card.appendChild(err);

    // note
    var note = document.createElement("p");
    note.className = "o30__note";
    card.appendChild(note);

    // extra note
    var extra = document.createElement("p");
    extra.className = "o30__note o30__note--extra";
    extra.setAttribute("data-o30-extra", "");
    extra.hidden = true;
    if (state && state.note) {
      extra.textContent = state.note;
      extra.hidden = false;
    }
    card.appendChild(extra);

    // later
    var later = document.createElement("button");
    later.className = "o30__later";
    later.type = "button";
    later.textContent = "No thanks";
    later.addEventListener("click", onCloseModal);
    card.appendChild(later);

    wrap.appendChild(card);

    // backdrop click closes
    backdrop.addEventListener("click", onCloseModal);

    return wrap;
  }

  function buildPlanTile(plan, name, price, selected) {
    var tile = document.createElement("div");
    tile.className = "o30__plan" + (selected ? " is-selected" : "");
    tile.setAttribute("role", "radio");
    tile.setAttribute("aria-checked", selected ? "true" : "false");
    tile.setAttribute("tabindex", selected ? "0" : "-1");
    tile.setAttribute("data-plan", plan);

    var nm = document.createElement("div");
    nm.className = "o30__plan-name";
    nm.textContent = name;
    tile.appendChild(nm);

    var pr = document.createElement("div");
    pr.className = "o30__plan-price";
    pr.textContent = price.net || "";
    var suf = document.createElement("span");
    suf.textContent = price.suffix || "";
    pr.appendChild(suf);
    tile.appendChild(pr);

    var was = document.createElement("div");
    was.className = "o30__plan-was";
    was.textContent = "was " + (price.list || "");
    tile.appendChild(was);

    tile.addEventListener("click", function () { selectPlan(plan); });
    tile.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        selectPlan(plan);
      }
    });

    return tile;
  }

  function selectPlan(plan) {
    if (claimBusy) return;
    selectedPlan = plan;
    if (!modalEl) return;
    setCtaBusy(false);
    var tiles = modalEl.querySelectorAll(".o30__plan");
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      var isSel = t.getAttribute("data-plan") === plan;
      if (isSel) t.classList.add("is-selected");
      else t.classList.remove("is-selected");
      t.setAttribute("aria-checked", isSel ? "true" : "false");
      t.setAttribute("tabindex", isSel ? "0" : "-1");
    }
  }

  function onPlansKeydown(e) {
    var key = e.key;
    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "ArrowUp" && key !== "ArrowDown") return;
    e.preventDefault();
    var next = selectedPlan === "starter" ? "lifetime" : "starter";
    selectPlan(next);
    var tile = modalEl.querySelector('.o30__plan[data-plan="' + next + '"]');
    if (tile) tile.focus();
  }

  function showModal(trigger) {
    if (tornDown) return;
    if (!S || S.state !== "active" || !S.eligible) return;

    if (!modalEl) {
      modalEl = buildModal(S);
      document.body.appendChild(modalEl);
      collectTimeEls();
      // re-apply current time/fill immediately
      var leftSec = Math.max(0, (deadline - now()) / 1000);
      setTimeText(formatTime(Math.ceil(leftSec)));
      setFill(leftSec / (S.duration || 1200));
    }

    if (!modalOpen) {
      lastFocused = document.activeElement;
      modalOpen = true;
      document.documentElement.classList.add("o30-lock");
      document.addEventListener("keydown", onModalKeydown, true);
      var cta = modalEl.querySelector("[data-o30-cta]");
      if (cta) {
        try { cta.focus(); } catch (e) { /* ignore */ }
      }
      setCtaBusy(false);
      postJSON(API_EVENT, { type: "view", trigger: trigger }).catch(function () {});
    }
  }

  function removeModal() {
    if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl);
    modalEl = null;
    modalOpen = false;
    document.removeEventListener("keydown", onModalKeydown, true);
    document.documentElement.classList.remove("o30-lock");
  }

  function onCloseModal() {
    if (!modalOpen) return;
    claimAttempt++;
    claimBusy = false;
    removeModal();
    if (lastFocused && lastFocused.focus) {
      try { lastFocused.focus(); } catch (e) { /* ignore */ }
    }
    lastFocused = null;
    postJSON(API_EVENT, { type: "close" }).catch(function () {});
    showBar();
  }

  function onModalKeydown(e) {
    if (!modalOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      onCloseModal();
      return;
    }
    if (e.key === "Tab") {
      trapFocus(e);
    }
  }

  function trapFocus(e) {
    if (!modalEl) return;
    var card = modalEl.querySelector(".o30__card");
    if (!card) return;
    var focusables = card.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    var list = [];
    for (var i = 0; i < focusables.length; i++) {
      var el = focusables[i];
      if (el.disabled) continue;
      if (el.offsetParent === null && el !== document.activeElement) continue;
      list.push(el);
    }
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    var active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !card.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (active === last || !card.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  // ---- bar ----------------------------------------------------------------

  function buildBar() {
    var bar = document.createElement("div");
    bar.className = "o30bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Limited offer");

    var inner = document.createElement("div");
    inner.className = "o30bar__inner";

    var msg = document.createElement("span");
    msg.className = "o30bar__msg";
    var b = document.createElement("b");
    b.textContent = "30% off ThinkUI";
    msg.appendChild(b);
    msg.appendChild(document.createTextNode(" "));
    var forEl = document.createElement("span");
    forEl.className = "o30bar__for";
    forEl.textContent = "for the next";
    msg.appendChild(forEl);
    inner.appendChild(msg);

    var time = document.createElement("span");
    time.className = "o30bar__time";
    time.setAttribute("data-o30-time", "");
    time.textContent = "";
    inner.appendChild(time);

    var claim = document.createElement("a");
    claim.className = "o30bar__claim";
    claim.href = "#";
    claim.setAttribute("role", "button");
    claim.textContent = "Claim";
    claim.addEventListener("click", function (e) {
      e.preventDefault();
      onBarClaim();
    });
    inner.appendChild(claim);

    bar.appendChild(inner);

    var track = document.createElement("div");
    track.className = "o30bar__track";
    track.setAttribute("aria-hidden", "true");
    var fill = document.createElement("div");
    fill.className = "o30bar__fill";
    fill.setAttribute("data-o30-fill", "");
    track.appendChild(fill);
    bar.appendChild(track);

    return bar;
  }

  function showBar() {
    if (tornDown) return;
    if (!S || S.state !== "active" || !S.eligible) return;
    if (!barEl) {
      barEl = buildBar();
      if (document.body.firstChild) {
        document.body.insertBefore(barEl, document.body.firstChild);
      } else {
        document.body.appendChild(barEl);
      }
      collectTimeEls();
      var leftSec = Math.max(0, (deadline - now()) / 1000);
      setTimeText(formatTime(Math.ceil(leftSec)));
      setFill(leftSec / (S.duration || 1200));
    }
    barShown = true;
    document.documentElement.classList.add("o30-bar-on");
    if (!barViewSent) {
      barViewSent = true;
      postJSON(API_EVENT, { type: "bar_view" }).catch(function () {});
    }
  }

  function removeBar() {
    if (barEl && barEl.parentNode) barEl.parentNode.removeChild(barEl);
    barEl = null;
    barShown = false;
    document.documentElement.classList.remove("o30-bar-on");
  }

  function onBarClaim() {
    if (tornDown) return;
    postJSON(API_EVENT, { type: "reopen" }).catch(function () {});
    removeBar();
    showModal("reopen");
  }

  // ---- claim --------------------------------------------------------------

  function setCtaBusy(busy) {
    if (!modalEl) return;
    var cta = modalEl.querySelector("[data-o30-cta]");
    if (!cta) return;
    claimBusy = busy;
    if (busy) {
      cta.disabled = true;
      cta.textContent = "Opening checkout\u2026";
    } else {
      cta.disabled = false;
      var lifetime = selectedPlan === "lifetime";
      var key = lifetime ? "lifetime" : "monthly";
      var price = (S.prices && S.prices[key]) || DEFAULT_PRICES[key];
      cta.textContent = "Claim " + price.net + (lifetime ? " once" : "/month");
      var note = modalEl.querySelector(".o30__note");
      note.textContent = (lifetime ? "One payment, no renewal." : "Card required. Billed after 3 free days unless you cancel.") +
        " Start checkout before time runs out. Replaces the usual 20% off.";
    }
  }

  function showErr(msg) {
    if (!modalEl) return;
    var err = modalEl.querySelector("[data-o30-err]");
    if (!err) return;
    if (msg) {
      err.textContent = msg;
      err.hidden = false;
    } else {
      err.textContent = "";
      err.hidden = true;
    }
  }

  function onClaim() {
    if (claimBusy || tornDown) return;
    if (!S || S.state !== "active") return;
    if (now() >= deadline) { showExpired(); return; }
    showErr("");
    setCtaBusy(true);

    var attempt = ++claimAttempt;
    postJSON(API_CLAIM, { plan: selectedPlan }).then(function (res) {
      if (attempt !== claimAttempt) return;
      var data = res.data || {};
      if (res.status === 200) {
        if (data.plan && data.plan !== selectedPlan) throw new Error("Wrong checkout plan");
        if (typeof data.url === "string" && data.url) {
          var url = new URL(data.url, location.origin);
          if (url.protocol !== "https:" && url.origin !== location.origin) throw new Error("Invalid checkout");
          location.assign(url.href);
          return;
        }
        if (typeof data.next === "string") {
          var next = new URL(data.next, location.origin);
          if (next.origin !== location.origin || next.pathname !== "/signup" ||
              next.searchParams.get("plan") !== selectedPlan) throw new Error("Invalid signup");
          location.assign(next.href);
          return;
        }
      }
      if (res.status === 410) {
        showExpired();
        return;
      }
      if (res.status === 403 || res.status === 409) {
        showExpired("This offer is unavailable. No checkout was opened.");
        return;
      }
      setCtaBusy(false);
      showErr("Checkout did not open. Please try again.");
    }).catch(function () {
      if (attempt !== claimAttempt) return;
      setCtaBusy(false);
      showErr("Checkout did not open. Please try again.");
    });
  }

  function showExpired(message) {
    claimAttempt++;
    claimBusy = false;
    stopLoop();
    // the server said the timer is over: nothing (bar included) may come back on this page
    if (S) S.state = "expired";
    removeBar();
    if (!modalEl) return;
    var card = modalEl.querySelector(".o30__card");
    if (!card) return;
    // clear card and show short message
    while (card.firstChild) card.removeChild(card.firstChild);

    var title = document.createElement("h2");
    title.id = "o30-title";
    title.className = "o30__title";
    title.textContent = message || "This offer has ended.";
    card.appendChild(title);

    var close = document.createElement("button");
    close.className = "btn btn--primary btn--lg btn--block o30__cta";
    close.type = "button";
    close.textContent = "Close";
    close.addEventListener("click", function () {
      removeModal();
      teardown();
    });
    card.appendChild(close);

    // ensure focus
    try { close.focus(); } catch (e) { /* ignore */ }
  }

  // ---- triggers -----------------------------------------------------------

  function armTriggers() {
    if (triggersArmed) return;
    triggersArmed = true;
    loadTime = now();

    triggerTimer = setTimeout(function () {
      triggerTimer = 0;
      fireTrigger("timer");
    }, 8000);

    if (isFinePointer()) {
      exitHandler = function (e) {
        if (e.relatedTarget) return;
        if (e.clientY > 0) return;
        if (now() - loadTime < 2000) return;
        fireTrigger("exit");
      };
      document.addEventListener("mouseout", exitHandler, true);
    }
  }

  function fireTrigger(trigger) {
    if (tornDown) return;
    if (triggerTimer) { clearTimeout(triggerTimer); triggerTimer = 0; }
    if (exitHandler) {
      document.removeEventListener("mouseout", exitHandler, true);
      exitHandler = null;
    }
    postJSON(API_START, {}).then(function (res) {
      var st = res.data;
      if (!st || st.state !== "active" || !st.eligible) return;
      syncDeadline(st);
      showModal(trigger);
    }).catch(function () {});
  }

  // ---- visibility ---------------------------------------------------------

  function onVisibility() {
    if (document.visibilityState !== "visible") return;
    if (tornDown) return;
    // only a running timer needs re-syncing; before the popup has fired there is nothing to do
    if (!S || S.state !== "active") return;
    getJSON(withQA(API_STATE)).then(function (st) {
      if (!S || S.state !== "active") return;
      if (!st || st.state !== "active" || !st.eligible) {
        showExpired(st && st.state === "expired" ? "" : "This offer is unavailable.");
        return;
      }
      syncDeadline(st);
    }).catch(function () {});
  }

  // ---- boot ---------------------------------------------------------------

  function boot() {
    var meta = document.querySelector('meta[name="tu-p30"]');
    if (!meta || meta.getAttribute("content") !== "popup30") return;

    getJSON(withQA(API_STATE)).then(function (st) {
      if (!st || !st.eligible) return;
      if (st.state === "expired" || st.state === "off") return;

      if (st.state === "active") {
        syncDeadline(st);
        if (st.closed) {
          showBar();
        } else {
          showModal("resume");
        }
        return;
      }

      if (st.state === "none") {
        S = st;
        armTriggers();
      }
    }).catch(function () { /* fail silent */ });

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", function (e) { if (e.persisted) { setCtaBusy(false); onVisibility(); } });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
