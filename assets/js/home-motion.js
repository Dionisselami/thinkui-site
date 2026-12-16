/* HOME_MOTION_AB (arm "motion" only). Nothing is fetched until the Motion section is within 300px of the viewport.
   Free animations (the six samplers) play live in a sandboxed iframe, exactly like the /motion gallery
   (GET /api/motion/code); no Pro code is on this page, Pro animations show their looping clip.
   prefers-reduced-motion: nothing auto-plays, the poster stays until the visitor presses Play. */
(function () {
  "use strict";
  var root = document.getElementById("motion");
  var view = document.getElementById("hmo-b-view");
  if (!root || !view) return;
  var nameEl = document.getElementById("hmo-b-name");
  var hintEl = document.getElementById("hmo-b-hint");
  var play = document.getElementById("hmo-b-play");
  var img = view.querySelector("img");
  var chips = root.querySelectorAll(".hmo-chip");
  var lists = root.querySelectorAll(".hmo-b__list");
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var token = 0, cache = {}, started = false;

  function itemFrom(btn) {
    return { id: btn.getAttribute("data-id"), title: btn.getAttribute("data-title"), free: btn.getAttribute("data-free") === "1",
             poster: btn.getAttribute("data-poster"), clip: btn.getAttribute("data-clip") };
  }
  var current = itemFrom(root.querySelector(".hmo-b__item"));

  function edge(item) {
    view.dataset.id = item.id;
    view.style.removeProperty('--clip-edge');
    img.onload = function () {
      if (item.id === 'card-fan') return;
      try {
        var ctx = document.createElement('canvas').getContext('2d');
        ctx.drawImage(img, 0, 0, 8, 8, 0, 0, 1, 1);
        var p = ctx.getImageData(0, 0, 1, 1).data;
        view.style.setProperty('--clip-edge', 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')');
      } catch (_) { /* cross-origin media keeps the dark fallback */ }
    };
  }
  edge(current);
  function clear() {
    var kids = view.querySelectorAll("iframe, video");
    for (var i = 0; i < kids.length; i++) view.removeChild(kids[i]);
  }
  function label(item) {
    nameEl.textContent = item.title;
    hintEl.textContent = item.free ? "Interactive preview" : "Pro preview";
    edge(item); img.src = item.poster; img.alt = item.title + " animation preview";
    var items = root.querySelectorAll(".hmo-b__item");
    for (var i = 0; i < items.length; i++) items[i].setAttribute("aria-current", items[i].getAttribute("data-id") === item.id ? "true" : "false");
  }
  function run(item) {
    started = true;
    var my = ++token;
    clear(); play.hidden = true;
    if (item.free) {
      var p = cache[item.id] || (cache[item.id] = fetch("/api/motion/code?id=" + encodeURIComponent(item.id) + "&format=html",
        { credentials: "same-origin", headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }));
      p.then(function (d) {
        if (my !== token) return;
        var f = document.createElement("iframe");
        f.setAttribute("sandbox", "allow-scripts"); f.setAttribute("title", item.title + " live preview");
        f.onload = function () { f.classList.add('is-ready'); };
        // Stretch ambient motion only. Keep dragging and pointer input responsive.
        var demo = d.code;
        if (item.id === 'card-fan') demo = demo.replace('Math.sin(t * 1.5 +', 'Math.sin(t * 0.65 +');
        if (item.id === 'mesh-gradient') demo = demo.replace('t = now / 1000;', 't = now / 2300;');
        f.srcdoc = item.id === 'card-fan' ? demo.replace('r.height / 500', 'r.height / 395') + "<style>body{background:transparent!important}.tag{font-weight:700;letter-spacing:.09em}.num{font-size:60px}.title{font-size:16px}.sub{font-size:13px}.card:before{content:\"\";position:absolute;width:170px;height:100px;top:33px;left:8px;transform:rotate(-18deg);background:repeating-radial-gradient(ellipse at 50% 105%,transparent 0px 5px,currentColor 5.4px 6px,transparent 6.4px 8px);opacity:.28;mask-image:linear-gradient(transparent,black 42%,transparent)}</style><script>document.querySelectorAll('.card').forEach((el,i)=>{el.querySelector('.tag').textContent='STUDIO / 0'+(i+1);el.querySelector('.title').textContent=['Deep space','First light','Nightfall'][i];el.querySelector('.sub').textContent=['Indigo / 01','Rose / 02','Graphite / 03'][i]})<\/script><script>requestAnimationFrame(()=>{measure();new ResizeObserver(()=>measure()).observe(document.getElementById('app'))})<\/script>" : demo;
        view.appendChild(f);
      }).catch(function () { delete cache[item.id]; if (my === token) play.hidden = false; });
    } else {
      var v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-label", item.title + " animation clip");
      v.onerror = function () { if (my === token) { clear(); play.hidden = false; } };
      v.poster = item.poster; v.src = item.clip; view.appendChild(v);
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { if (my === token) play.hidden = false; });
    }
  }
  // select: show the item; autoplay unless the visitor prefers reduced motion (then the Play button starts it)
  function select(item, userAction) {
    current = item; label(item); clear(); ++token;
    if (reduce) { play.hidden = false; return; }
    run(item);
  }

  if (reduce) play.hidden = false;
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { io.disconnect(); if (!reduce && !started) run(current); break; }
    }, { rootMargin: "300px 0px" });
    io.observe(view);
  } else if (!reduce) { run(current); }

  play.addEventListener("click", function () { run(current); });
  for (var c = 0; c < chips.length; c++) chips[c].addEventListener("click", function () {
    var cat = this.getAttribute("data-cat"), first = null;
    for (var i = 0; i < chips.length; i++) chips[i].setAttribute("aria-pressed", chips[i] === this ? "true" : "false");
    for (var j = 0; j < lists.length; j++) {
      var on = lists[j].getAttribute("data-cat") === cat; lists[j].hidden = !on;
      if (on) first = lists[j].querySelector(".hmo-b__item");
    }
    if (first) select(itemFrom(first), true);
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".hmo-b__item") : null;
    if (b) select(itemFrom(b), true);
  });
})();
