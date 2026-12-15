(function () {
  'use strict';

  var META_URL = '/assets/motion/meta.json';
  var ACCESS_URL = '/api/motion/access';

  var meta = null;
  var access = { signed_in: false, unlocked: false, samplers: [], upgrade: 'checkout' };
  var byId = {};
  var categories = [];
  var codeCache = {};
  var pg = { id: '', values: {}, props: [], fmt: 'react', token: 0 };
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var previewTimer = null;
  var galleryBound = false;

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function defaultsOf(animation) {
    var out = {};
    var source = animation.defaults || {};
    (animation.props || []).forEach(function (prop) {
      out[prop.key] = Object.prototype.hasOwnProperty.call(source, prop.key) ? source[prop.key] : prop.default;
    });
    return out;
  }

  function canCopy(id) {
    var record = byId[id];
    return !!(access.unlocked || (record && record.sampler));
  }

  function normalizeAccess(raw) {
    var data = raw && typeof raw === 'object' ? raw : {};
    var samplers = Array.isArray(data.samplers) ? data.samplers : (meta.animations || [])
      .filter(function (a) { return a.sampler; })
      .map(function (a) { return a.id; });
    return {
      signed_in: !!data.signed_in,
      unlocked: !!data.unlocked,
      samplers: samplers,
      upgrade: data.upgrade === 'upgrade' ? 'upgrade' : 'checkout'
    };
  }

  function indexMeta() {
    byId = {};
    categories = [];
    var map = {};
    (meta.animations || []).forEach(function (animation) {
      byId[animation.id] = animation;
      var slug = animation.category_slug;
      if (!map[slug]) {
        map[slug] = { slug: slug, name: animation.category, list: [] };
        categories.push(map[slug]);
      }
      map[slug].list.push(animation);
    });
  }

  function renderSidebar() {
    var side = $('#mv-sidebar');
    side.innerHTML = '<nav class="mg-filter" aria-label="Filter animations"><button type="button" data-filter="" aria-pressed="true">All</button>' + categories.map(function(c){return '<button type="button" data-filter="'+esc(c.slug)+'" aria-pressed="false">'+esc(c.name)+'</button>';}).join('')+'</nav>';
    side.addEventListener('click',function(event){
      var btn=event.target.closest('[data-filter]'); if(!btn)return;
      var slug=btn.dataset.filter;
      side.querySelectorAll('button').forEach(function(o){o.setAttribute('aria-pressed',String(o===btn));});
      document.querySelectorAll('#mv-gallery .mv-cat').forEach(function(o){o.hidden=!!slug&&o.id!=='cat-'+slug;});
      var count=$('.mv-gal__count'); if(count)count.textContent=document.querySelectorAll('#mv-gallery .mv-cat:not([hidden]) .mv-card').length+' animations';
    });
  }

  function cardHtml(animation) {
    var copy = canCopy(animation.id);
    var html = '<article class="mv-card" id="' + esc(animation.id) + '">';
    html += '<div class="mv-card__shot">';
    html += '<video class="mv-card__video" muted loop playsinline preload="none" poster="' + esc(animation.poster) + '" aria-hidden="true">';
    html += '<source src="' + esc(animation.clip) + '" type="video/mp4">';
    html += '</video>';
    html += '<button class="mv-vplay" type="button" data-video="' + esc(animation.id) + '" aria-label="Play ' + esc(animation.title) + ' preview">▶</button><button class="mg-zoom" type="button" aria-label="Enlarge ' + esc(animation.title) + '"><svg viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.7" aria-hidden="true"><path d="M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6"/></svg></button>';
    html += '</div>';
    html += '<div class="mv-card__body">';
    html += '<div class="mv-card__title"><h4>' + esc(animation.title) + '</h4>';
    html += '<span class="mv-card__tag' + (animation.sampler ? ' is-sampler' : '') + '">' + (animation.sampler ? 'Open code' : 'Pro') + '</span></div>';
    html += '<p class="mv-card__desc">' + esc(animation.description.split('. ')[0].replace(/\.$/, '') + '.') + '</p>';
    html += '<div class="mv-card__foot">';
    if (copy) {
      html += '<button class="btn btn--ghost mv-mini" type="button" data-copy="' + esc(animation.id) + '" data-fmt="react">Copy React</button>';
      html += '<button class="btn btn--ghost mv-mini" type="button" data-copy="' + esc(animation.id) + '" data-fmt="html">Copy HTML</button>';
      html += '<button class="btn btn--ghost mv-mini" type="button" data-open="' + esc(animation.id) + '">Open live</button>';
    } else {
      html += '<button class="mg-preview" type="button">Preview ↗</button><a href="#plans">Unlock with Pro →</a>';
    }
    html += '</div>';
    html += '<p class="mv-card__msg" role="status"></p>';
    html += '</div></article>';
    return html;
  }

  function renderGallery() {
    var root = $('#mv-gallery');
    if (!root) return;
    var html = categories.map(function (cat) {
      var cards = cat.list.map(cardHtml).join('');
      return '<section class="mv-cat" id="cat-' + esc(cat.slug) + '">' +
        '<div class="mv-cat__head"><h3>' + esc(cat.name) + '</h3><span>' + cat.list.length + ' animations</span></div>' +
        '<div class="mv-cards">' + cards + '</div>' +
      '</section>';
    }).join('');
    root.innerHTML = html;
    root.classList.toggle('mv-reduced', reduceMotion);
    if (window.tuLocalPrice) window.tuLocalPrice();
  }

  function adaptCtas() {
    var nodes = document.querySelectorAll('.mv-pro-cta, #mv-hero-cta');
    Array.prototype.forEach.call(nodes, function (node) {
      if (access.unlocked) {
        var done = document.createElement('span');
        done.className = node.className + ' mv-cta-done';
        if (node.id) done.id = node.id;
        done.setAttribute('aria-disabled', 'true');
        done.textContent = 'Your plan includes Pro';
        if (node.parentNode) node.parentNode.replaceChild(done, node);
        return;
      }
      if (access.upgrade === 'upgrade') {
        node.setAttribute('href', '/account#upgrade-pro');
        node.innerHTML = 'Upgrade to Pro <s data-lp-pro-was>$19.99</s> <span><span data-lp-pro-net>$15.99</span>/mo</span>';
      }
    });
    if (window.tuLocalPrice) window.tuLocalPrice();
  }

  function getCode(id, fmt) {
    var key = id + ':' + fmt;
    if (codeCache[key]) return codeCache[key];
    var request = fetch('/api/motion/code?id=' + encodeURIComponent(id) + '&format=' + fmt, {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (response.status === 401 || response.status === 403) {
        var locked = new Error('locked');
        locked.status = response.status;
        throw locked;
      }
      if (!response.ok) {
        var failed = new Error('http');
        failed.status = response.status;
        throw failed;
      }
      return response.json();
    });
    codeCache[key] = request;
    return request;
  }

  function printValue(value) {
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (typeof value === 'number') {
      var n = Math.round(value * 1000) / 1000;
      if (n === 0) n = 0;
      return String(n);
    }
    return String(value);
  }

  function patchDefaults(source, defaultsName, typeName, values) {
    var re = new RegExp('export const ' + defaultsName + ': ' + typeName + ' = \\{[\\s\\S]*?\\n\\};');
    if (!re.test(source)) return source;
    var lines = Object.keys(values).map(function (key) {
      return '  ' + key + ': ' + printValue(values[key]) + ',';
    });
    return source.replace(re, 'export const ' + defaultsName + ': ' + typeName + ' = {\n' + lines.join('\n') + '\n};');
  }

  function patchReactCode(source, values) {
    var match = /export const (\w+): (\w+) = \{/.exec(source);
    if (!match) return source;
    return patchDefaults(source, match[1], match[2], values);
  }

  function patchHtml(source, values) {
    return source.replace(/<script type="application\/json" id="props">[\s\S]*?<\/script>/, '<script type="application/json" id="props">\n' + JSON.stringify(values, null, 2) + '\n<\/script>');
  }

  function withListener(html) {
    var inject = '<script>addEventListener("message",function(e){if(e.source!==parent)return;var d=e.data;if(!d||d.type!=="tu-props"||typeof state!=="object")return;Object.assign(state,d.props);["draw","render","update","apply","layout","paint"].forEach(function(n){try{if(typeof window[n]==="function")window[n]()}catch(_){}});try{if(typeof draw==="function")draw()}catch(_){}});<\/script>';
    var at = html.lastIndexOf('</body>');
    if (at > -1) return html.slice(0, at) + inject + html.slice(at);
    return html + inject;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(area);
        if (ok) resolve(); else reject(new Error('copy'));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function flash(button, original) {
    if (button.__mvTimer) clearTimeout(button.__mvTimer);
    button.textContent = 'Copied';
    button.__mvTimer = setTimeout(function () {
      button.textContent = original;
    }, 1600);
  }

  function showCardError(message, err) {
    if (!message) return;
    if (err && (err.status === 401 || err.status === 403)) {
      message.innerHTML = 'Full code for this one is part of <a href="#plans">Pro</a>.';
    } else {
      message.textContent = 'Copy is unavailable right now.';
    }
  }

  function showPgError(err) {
    var message = $('#mv-pg-msg');
    if (!message) return;
    if (err && (err.status === 401 || err.status === 403)) {
      message.innerHTML = 'Full code for this one is part of <a href="#plans">Pro</a>.';
    } else {
      message.textContent = 'Copy is unavailable right now.';
    }
  }

  function clearPgError() {
    var message = $('#mv-pg-msg');
    if (message) message.textContent = '';
  }

  function copyCard(button) {
    var id = button.getAttribute('data-copy');
    var fmt = button.getAttribute('data-fmt');
    var card = button.closest('.mv-card');
    var message = card ? card.querySelector('.mv-card__msg') : null;
    if (message) message.textContent = '';
    getCode(id, fmt).then(function (payload) {
      var code = payload.code;
      if (id === pg.id) {
        code = fmt === 'react' ? patchReactCode(code, pg.values) : patchHtml(code, pg.values);
      }
      return copyText(code).then(function () {
        flash(button, fmt === 'react' ? 'Copy React' : 'Copy HTML');
      });
    }).catch(function (err) {
      showCardError(message, err);
    });
  }

  function initVideos() {
    var dialog=document.createElement('dialog');dialog.className='mg-dialog';dialog.setAttribute('aria-labelledby','mg-title');
    dialog.innerHTML='<div><b id="mg-title"></b><button type="button">Close ×</button></div><video muted loop playsinline controls></video>';
    document.body.appendChild(dialog);
    var big=dialog.querySelector('video'), videos=document.querySelectorAll('.mv-card__video');
    function sync(v){if(v.inView&&!dialog.open&&(v.intent===undefined?!reduceMotion:v.intent)){v.play().catch(function(){});}else v.pause();}
    var observer='IntersectionObserver' in window?new IntersectionObserver(function(entries){entries.forEach(function(e){e.target.inView=e.intersectionRatio>=0.25;sync(e.target);});},{threshold:[0,0.25]}):null;
    videos.forEach(function(v){
      var card=v.closest('.mv-card'),button=card.querySelector('.mv-vplay'),title=card.querySelector('h4').textContent;
      if(observer)observer.observe(v);
      v.onplay=v.onpause=function(){button.textContent=v.paused?'▶':'❚❚';button.setAttribute('aria-label',(v.paused?'Play ':'Pause ')+title+' preview');};
      if(!reduceMotion)card.onpointermove=function(e){var r=card.getBoundingClientRect();card.style.setProperty('--x',e.clientX-r.left+'px');card.style.setProperty('--y',e.clientY-r.top+'px');};
      card.querySelectorAll('.mg-zoom,.mg-preview').forEach(function(el){el.onclick=function(){
        big.src=v.querySelector('source').src;dialog.querySelector('b').textContent=title;dialog.showModal();videos.forEach(function(o){o.pause();});big.play().catch(function(){});
      };});
    });
    dialog.querySelector('button').onclick=function(){dialog.close();};dialog.onclose=function(){big.pause();videos.forEach(sync);};
  }

  function bindGallery() {
    if (galleryBound) return;
    galleryBound = true;
    var root = $('#mv-gallery');
    if (!root) return;
    root.addEventListener('click', function (event) {
      var target = event.target && event.target.nodeType === 1 ? event.target : event.target.parentElement;
      if (!target) return;

      var copyButton = target.closest('[data-copy]');
      if (copyButton) {
        copyCard(copyButton);
        return;
      }

      var openButton = target.closest('[data-open]');
      if (openButton) {
        var openId = openButton.getAttribute('data-open');
        openPlayground(openId);
        var playground = $('#playground');
        if (playground) playground.scrollIntoView();
        return;
      }

      var playButton = target.closest('.mv-vplay');
      if (playButton) {
        var card = playButton.closest('.mv-card');
        var video = card ? card.querySelector('video') : null;
        if (!video) return;
        video.intent=video.paused;
        if(video.intent)video.play().catch(function(){});else video.pause();
      }
    });
  }

  function formatValue(value, unit) {
    if (typeof value === 'boolean') return value ? 'On' : 'Off';
    var n = Math.round(Number(value) * 1000) / 1000;
    if (n === 0) n = 0;
    return String(n) + (unit || '');
  }

  function controlFor(prop) {
    var row = document.createElement('div');
    row.className = 'mv-sl';
    if (prop.type === 'boolean') {
      var switchLabel = document.createElement('label');
      switchLabel.className = 'mv-switch';
      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = 'mv-p-' + prop.key;
      checkbox.checked = !!pg.values[prop.key];
      checkbox.setAttribute('data-key', prop.key);
      var track = document.createElement('span');
      track.className = 'mv-switch__track';
      track.setAttribute('aria-hidden', 'true');
      var name = document.createElement('span');
      name.className = 'mv-switch__label';
      name.textContent = prop.label;
      switchLabel.appendChild(checkbox);
      switchLabel.appendChild(track);
      switchLabel.appendChild(name);
      checkbox.addEventListener('change', onControlChange);
      row.appendChild(switchLabel);
      return row;
    }

    var top = document.createElement('div');
    top.className = 'mv-sl__row';
    var label = document.createElement('label');
    label.setAttribute('for', 'mv-p-' + prop.key);
    label.textContent = prop.label;
    var output = document.createElement('span');
    output.className = 'mv-sl__val';
    output.id = 'mv-v-' + prop.key;
    output.textContent = formatValue(pg.values[prop.key], prop.unit);
    top.appendChild(label);
    top.appendChild(output);

    var range = document.createElement('input');
    range.type = 'range';
    range.id = 'mv-p-' + prop.key;
    range.min = prop.min;
    range.max = prop.max;
    range.step = prop.step;
    range.value = pg.values[prop.key];
    function paintRange() {
      var span = Number(range.max) - Number(range.min);
      var percent = span ? 100 * (Number(range.value) - Number(range.min)) / span : 0;
      range.style.setProperty('--fill', percent + '%');
    }
    paintRange();
    range.addEventListener('input', paintRange);
    range.setAttribute('data-key', prop.key);
    range.addEventListener('input', onControlChange);

    row.appendChild(top);
    row.appendChild(range);
    return row;
  }

  function buildControls(animation) {
    var wrap = $('#mv-pg-controls');
    if (!wrap) return;
    wrap.innerHTML = '';
    var sections = {};
    var order = [];
    (animation.props || []).forEach(function (prop) {
      var section = prop.section || 'Props';
      if (!sections[section]) {
        sections[section] = [];
        order.push(section);
      }
      sections[section].push(prop);
    });
    order.forEach(function (section) {
      var group = document.createElement('div');
      group.className = 'mv-sl-group';
      var title = document.createElement('p');
      title.className = 'mv-sl-group__title';
      title.textContent = section;
      group.appendChild(title);
      sections[section].forEach(function (prop) {
        group.appendChild(controlFor(prop));
      });
      wrap.appendChild(group);
    });
  }

  function onControlChange(event) {
    var input = event.target;
    var key = input.getAttribute('data-key');
    if (!key) return;
    var value = input.type === 'checkbox' ? input.checked : parseFloat(input.value);
    pg.values[key] = value;

    var prop = null;
    (pg.props || []).forEach(function (item) {
      if (item.key === key) prop = item;
    });
    var output = document.getElementById('mv-v-' + key);
    if (output && prop) output.textContent = formatValue(value, prop.unit);

    var frame = $('#mv-pg-frame');
    if (frame && frame.contentWindow) {
      var patch = {};
      patch[key] = value;
      frame.contentWindow.postMessage({ type: 'tu-props', props: patch }, '*');
    }
    schedulePreview();
  }

  function schedulePreview() {
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(renderCodePreview, 120);
  }

  function renderCodePreview() {
    if (!pg.id) return;
    var id = pg.id;
    var fmt = pg.fmt;
    var values = {};
    Object.keys(pg.values).forEach(function (key) { values[key] = pg.values[key]; });
    var token = ++pg.token;
    getCode(id, fmt).then(function (payload) {
      if (token !== pg.token) return;
      var code = fmt === 'react' ? patchReactCode(payload.code, values) : patchHtml(payload.code, values);
      var output = $('#mv-pg-code');
      if (output) output.textContent = code;
      clearPgError();
    }).catch(function (err) {
      if (token !== pg.token) return;
      showPgError(err);
    });
  }

  function setTab(fmt, skipRender) {
    pg.fmt = fmt;
    var reactTab = $('#mv-pg-tab-react');
    var htmlTab = $('#mv-pg-tab-html');
    var copyButton = $('#mv-pg-copy');
    if (reactTab) {
      reactTab.classList.toggle('is-on', fmt === 'react');
      reactTab.setAttribute('aria-pressed', String(fmt === 'react'));
    }
    if (htmlTab) {
      htmlTab.classList.toggle('is-on', fmt === 'html');
      htmlTab.setAttribute('aria-pressed', String(fmt === 'html'));
    }
    if (copyButton) copyButton.textContent = fmt === 'react' ? 'Copy React' : 'Copy HTML';
    if (!skipRender) renderCodePreview();
  }

  function loadFrame() {
    if (!pg.id) return;
    var id = pg.id;
    getCode(id, 'html').then(function (payload) {
      var frame = $('#mv-pg-frame');
      if (!frame || id !== pg.id) return;
      var demo = withListener(patchHtml(payload.code, pg.values));
      // Only the preview inherits the glass stage. Code export keeps the original canvas.
      if (id === 'card-fan') demo += '<style>body{background:transparent!important}</style>';
      frame.srcdoc = demo;
    }).catch(showPgError);
  }

  function openPlayground(id) {
    var animation = byId[id];
    if (!animation || !canCopy(id)) return;
    pg.id = id;
    pg.props = animation.props || [];
    pg.values = defaultsOf(animation);

    var title = $('#mv-pg-title');
    var category = $('#mv-pg-cat');
    var select = $('#mv-pg-select');
    var frame = $('#mv-pg-frame');
    if (title) title.textContent = animation.title;
    if (category) category.textContent = animation.category;
    if (select) select.value = id;
    if (frame) frame.title = 'Live preview of ' + animation.title;

    buildControls(animation);
    setTab('react', true);
    loadFrame();
    renderCodePreview();
  }

  function resetPlayground() {
    var animation = byId[pg.id];
    if (!animation) return;
    pg.values = defaultsOf(animation);
    buildControls(animation);
    loadFrame();
    renderCodePreview();
  }

  function copyPlayground(button) {
    if (!pg.id) return;
    var id = pg.id;
    var fmt = pg.fmt;
    var values = {};
    Object.keys(pg.values).forEach(function (key) { values[key] = pg.values[key]; });
    getCode(id, fmt).then(function (payload) {
      var code = fmt === 'react' ? patchReactCode(payload.code, values) : patchHtml(payload.code, values);
      return copyText(code).then(function () {
        flash(button, fmt === 'react' ? 'Copy React' : 'Copy HTML');
      });
    }).catch(showPgError);
  }

  function setupPlayground() {
    var select = $('#mv-pg-select');
    if (!select) return;
    var list = (meta.animations || []).filter(function (animation) {
      return canCopy(animation.id);
    });
    select.innerHTML = list.map(function (animation) {
      return '<option value="' + esc(animation.id) + '">' + esc(animation.title) + '</option>';
    }).join('');

    select.addEventListener('change', function () {
      openPlayground(select.value);
    });

    var reset = $('#mv-pg-reset');
    if (reset) reset.addEventListener('click', resetPlayground);

    var pre = $('#mv-pg-code').closest('pre');
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'btn btn--ghost mv-mini mv-disclose';
    pre.id = 'mv-code-panel';
    toggle.setAttribute('aria-controls', pre.id);
    function revealCode(show) {
      pre.hidden = !show;
      toggle.setAttribute('aria-expanded', String(show));
      toggle.textContent = show ? 'Hide code' : 'Show code';
    }
    revealCode(false);
    toggle.addEventListener('click', function () { revealCode(pre.hidden); });
    $('#mv-pg-copy').before(toggle);
    var reactTab = $('#mv-pg-tab-react');
    [reactTab, $('#mv-pg-tab-html')].forEach(function (tab) {
      tab.addEventListener('click', function () { revealCode(true); });
    });
    if (reactTab) reactTab.addEventListener('click', function () { setTab('react'); });

    var htmlTab = $('#mv-pg-tab-html');
    if (htmlTab) htmlTab.addEventListener('click', function () { setTab('html'); });

    var copyButton = $('#mv-pg-copy');
    if (copyButton) copyButton.addEventListener('click', function () { copyPlayground(copyButton); });

    var start = byId['card-fan'] && canCopy('card-fan') ? 'card-fan' : (list[0] && list[0].id);
    if (start) openPlayground(start);
  }

  function deepLink() {
    var hash = (location.hash || '').replace(/^#/, '');
    if (!hash || !byId[hash]) return;
    var target = document.getElementById(hash);
    if (!target) return;
    setTimeout(function () {
      target.scrollIntoView();
    }, 30);
  }

  function load() {
    var metaRequest = fetch(META_URL, { credentials: 'same-origin' }).then(function (response) {
      if (!response.ok) throw new Error('meta');
      return response.json();
    }).catch(function () { return null; });

    var accessRequest = fetch(ACCESS_URL, {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error('access');
      return response.json();
    }).catch(function () { return null; });

    Promise.all([metaRequest, accessRequest]).then(function (results) {
      meta = results[0];
      if (!meta || !Array.isArray(meta.animations)) return;

      indexMeta();
      access = normalizeAccess(results[1]);
      renderSidebar();
      renderGallery();
      adaptCtas();
      bindGallery();
      setupPlayground();
      initVideos();
      deepLink();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
