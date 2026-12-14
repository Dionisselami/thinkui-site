(function () {
  'use strict';

  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // ---------- CSS ----------
  if (!document.getElementById('a1-bg-style')) {
    var st = document.createElement('style');
    st.id = 'a1-bg-style';
    st.textContent = [
      'body.a1-home{position:relative;}',
      'body.a1-home>header,body.a1-home>main,body.a1-home>footer{position:relative;z-index:1;}',
      '.a1-bg{position:absolute;left:0;right:0;top:0;height:1200px;z-index:0;pointer-events:none;overflow:hidden;',
      '-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 58%,rgba(0,0,0,.4) 78%,transparent 100%);',
      'mask-image:linear-gradient(to bottom,#000 0%,#000 58%,rgba(0,0,0,.4) 78%,transparent 100%);}',
      '@media (max-width:640px){.a1-bg{height:1700px;}}',
      '.a1-bg__canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}',
      '.a1 .a1-hero{background-image:none;}',
      '.a1 .a1-hero__left{position:relative;}',
      '.a1 .a1-hero__left::before{content:"";position:absolute;inset:-64px -96px -90px -80px;z-index:-1;pointer-events:none;',
      'background:radial-gradient(85% 80% at 32% 42%,rgba(15,15,15,.9) 0%,rgba(15,15,15,.78) 42%,rgba(15,15,15,.35) 68%,transparent 82%);}',
      '.a1-bg__fallback{position:absolute;inset:0;overflow:hidden;}',
      '.a1-bg__fallback i{position:absolute;display:block;border-radius:50%;filter:blur(60px);opacity:.85;will-change:transform;}',
      '.a1-bg__fallback i:nth-child(1){width:70%;height:70%;left:-10%;top:-15%;background:radial-gradient(circle at 40% 40%,#7c3854,rgba(72,29,50,0) 70%);animation:a1f1 22s ease-in-out infinite alternate;}',
      '.a1-bg__fallback i:nth-child(2){width:60%;height:60%;right:-15%;top:5%;background:radial-gradient(circle at 60% 40%,#481d32,rgba(15,15,15,0) 70%);animation:a1f2 26s ease-in-out infinite alternate;}',
      '.a1-bg__fallback i:nth-child(3){width:55%;height:55%;left:20%;top:35%;background:radial-gradient(circle at 50% 50%,rgba(240,220,200,.55),rgba(124,56,84,0) 65%);animation:a1f3 30s ease-in-out infinite alternate;}',
      '.a1-bg__fallback i:nth-child(4){width:80%;height:80%;left:10%;bottom:-30%;background:radial-gradient(circle at 50% 50%,rgba(72,29,50,.9),rgba(15,15,15,0) 70%);animation:a1f4 24s ease-in-out infinite alternate;}',
      '@keyframes a1f1{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(8%,6%,0) scale(1.15)}}',
      '@keyframes a1f2{0%{transform:translate3d(0,0,0) scale(1.05)}100%{transform:translate3d(-10%,8%,0) scale(1.2)}}',
      '@keyframes a1f3{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(6%,-8%,0) scale(1.25)}}',
      '@keyframes a1f4{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-6%,-4%,0) scale(1.1)}}',
      '@media (prefers-reduced-motion: reduce){.a1-bg__fallback i{animation:none !important;}}'
    ].join('');
    document.head.appendChild(st);
  }

  var bg = document.querySelector('.a1-bg');
  if (!bg) return;
  var canvas = bg.querySelector('.a1-bg__canvas');
  if (!canvas) return;

  var dpr = Math.min(1.5, window.devicePixelRatio || 1);
  var W = 1, H = 1;
  var gl = null, prog = null, uni = {}, buf = null;
  var rafId = 0, running = false, visible = true, heroVisible = true;
  var startTime = performance.now();
  var paused = false;

  // ---------- Fallback ----------
  function makeFallback() {
    if (bg.querySelector('.a1-bg__fallback')) return;
    var f = document.createElement('div');
    f.className = 'a1-bg__fallback';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<i></i><i></i><i></i><i></i>';
    bg.appendChild(f);
    canvas.style.display = 'none';
  }

  // ---------- Shaders ----------
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';

  var FS = [
    'precision highp float;',
    'uniform vec2 u_res;',
    'uniform float u_time;',
    // hash + value noise
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);',
    'float a=hash(i),b=hash(i+vec2(1.0,0.0)),c=hash(i+vec2(0.0,1.0)),d=hash(i+vec2(1.0,1.0));',
    'return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);}',
    'float fbm(vec2 p){float s=0.0,a=0.5;for(int i=0;i<3;i++){s+=a*vnoise(p);p*=2.03;a*=0.5;}return s;}',
    // palette
    'vec3 pal(float t){',
    '  vec3 c0=vec3(0.059,0.059,0.059);', // #0f0f0f
    '  vec3 c1=vec3(0.282,0.114,0.196);', // #481d32
    '  vec3 c2=vec3(0.486,0.220,0.329);', // #7c3854
    '  vec3 c3=vec3(0.941,0.863,0.784);', // #f0dcc8
    '  vec3 c=mix(c0,c1,smoothstep(0.0,0.35,t));',
    '  c=mix(c,c2,smoothstep(0.30,0.62,t));',
    '  c=mix(c,c3,smoothstep(0.78,0.98,t));',
    '  return c;',
    '}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/u_res.xy;',
    '  vec2 p=(gl_FragCoord.xy-0.5*u_res.xy)/u_res.y;',
    '  float t=u_time*0.32;',
    // slow rotation of warp vector
    '  float ang=t*0.35;',
    '  mat2 R=mat2(cos(ang),-sin(ang),sin(ang),cos(ang));',
    '  vec2 q=R*p*1.35;',
    // first warp
    '  vec2 w1=vec2(fbm(q+vec2(t*0.9,0.0)),fbm(q+vec2(0.0,t*0.7)+5.2));',
    '  vec2 q2=q+ (w1-0.5)*1.6;',
    // second warp -> silk folds
    '  vec2 w2=vec2(fbm(q2*1.7+vec2(t*1.3,0.0)),fbm(q2*1.7+vec2(0.0,-t*1.1)+3.7));',
    '  float n=fbm(q2*1.15 + (w2-0.5)*1.4 + vec2(t*0.6,t*0.4));',
    // ridge highlight: thin cream ridges
    '  float ridge=1.0-abs(n*2.0-1.0);',
    '  ridge=pow(clamp(ridge,0.0,1.0),6.0);',
    '  float base=smoothstep(0.15,0.85,n);',
    '  float tcol=base*0.85 + ridge*0.55;',
    '  vec3 col=pal(clamp(tcol,0.0,1.0));',
    // add cream ridge glow
    '  col+=vec3(0.94,0.86,0.78)*ridge*0.55;',
    // vignette
    '  float vig=smoothstep(1.15,0.15,length(p*vec2(0.9,1.05)));',
    '  col*=mix(0.55,1.0,vig);',
    // bottom grounding
    '  float bot=smoothstep(0.0,0.55,uv.y);',
    '  col=mix(vec3(0.078,0.078,0.078),col,bot*0.85+0.15);',
    // subtle top darkening
    '  col=mix(col,vec3(0.059,0.059,0.059),smoothstep(0.85,1.0,uv.y)*0.35);',
    '  gl_FragColor=vec4(col,1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      try { window.__a1bgErr = gl.getShaderInfoLog(s); } catch (e) {}
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function initGL() {
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' })
        || canvas.getContext('experimental-webgl');
    } catch (e) { gl = null; }
    if (!gl) return false;

    var vs = compile(gl.VERTEX_SHADER, VS);
    var fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;

    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);

    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    uni.res = gl.getUniformLocation(prog, 'u_res');
    uni.time = gl.getUniformLocation(prog, 'u_time');
    return true;
  }

  function resize() {
    var rect = bg.getBoundingClientRect();
    W = Math.max(1, Math.floor(rect.width));
    H = Math.max(1, Math.floor(rect.height));
    var bw = Math.floor(W * dpr);
    var bh = Math.floor(H * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    if (gl) {
      gl.viewport(0, 0, bw, bh);
    }
  }

  function draw(seconds) {
    if (!gl || !prog) return;
    gl.uniform2f(uni.res, canvas.width, canvas.height);
    gl.uniform1f(uni.time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    if (!running) return;
    if (paused || !visible || !heroVisible) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    var t = (now - startTime) / 1000;
    draw(t);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    startTime = performance.now() - (startTime ? 0 : 0);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  // ---------- Boot ----------
  var ok = false;
  try { ok = initGL(); } catch (e) { ok = false; }

  if (!ok) {
    makeFallback();
    // still expose pause/play no-ops
    window.__a1bg = { pause: function () {}, play: function () {}, setTime: function () {} };
    return;
  }

  resize();

  // Resize observer
  if (typeof ResizeObserver !== 'undefined') {
    try {
      var ro = new ResizeObserver(function () { resize(); if (reduce) draw(0.9); });
      ro.observe(bg);
    } catch (e) {
      window.addEventListener('resize', function () { resize(); if (reduce) draw(0.9); }, { passive: true });
    }
  } else {
    window.addEventListener('resize', function () { resize(); if (reduce) draw(0.9); }, { passive: true });
  }

  // Visibility
  document.addEventListener('visibilitychange', function () {
    visible = !document.hidden;
  }, { passive: true });

  // Hero intersection
  var hero = document.querySelector('section.a1-hero') || document.querySelector('.a1-hero');
  if (hero && typeof IntersectionObserver !== 'undefined') {
    try {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          heroVisible = entries[i].isIntersecting;
        }
      }, { threshold: 0 });
      io.observe(hero);
    } catch (e) {}
  }

  if (reduce) {
    // one handsome frozen frame
    draw(0.9);
    window.__a1bg = {
      pause: function () {},
      play: function () { draw(0.9); },
      setTime: function (t) { draw(t); }
    };
  } else {
    start();
    window.__a1bg = {
      pause: function () { paused = true; },
      play: function () { paused = false; },
      setTime: function (t) { paused = true; draw(t); }
    };
  }
})();
