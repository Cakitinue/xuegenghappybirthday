/* ==========================================================
   生日祝福站 · 交互
   两个页面共用这一个文件：首页（index.html）只看标题和音乐，
   第二页（gallery.html）负责照片和祝福。
   ========================================================== */
(function () {
  "use strict";

  var cfg = window.BIRTHDAY_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var refreshSlider = function () {};   /* 由 initGallery 赋值 */
  var forceHome = function () {};       /* 由 initRouter 赋值 */

  /* ---------------------------------------------------------
     0. 小工具
     --------------------------------------------------------- */
  var toastEl = $("toast"), toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-gh]"), function (a) {
    if (cfg.github) a.href = cfg.github;
  });

  /* ---------------------------------------------------------
     1. 彩纸特效
     --------------------------------------------------------- */
  var FX = (function () {
    var cv = $("fx");
    if (!cv) return { burst: function () {}, rain: function () {} };
    var c = cv.getContext("2d");
    var W = 0, H = 0, parts = [], raf = 0;
    var COLORS = ["#F2A3B3", "#E9B766", "#FFF6E9", "#E5819A", "#BFE3D6", "#C85F79"];

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
      cv.style.width = W + "px";
      cv.style.height = H + "px";
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function loop() {
      c.clearRect(0, 0, W, H);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += p.g;
        p.vx *= 0.992;
        p.vy *= 0.994;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }

        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, p.life));
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        if (p.shape === "circ") {
          c.beginPath();
          c.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          c.fill();
        } else {
          c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        c.restore();
      }

      /* 飘落的彩色纸片 */
      for (var j = ribbons.length - 1; j >= 0; j--) {
        var r = ribbons[j];
        r.phase += r.sway * 0.02;
        r.y += r.vy;
        r.x += Math.sin(r.phase) * 0.55;
        r.rot += r.vr;
        if (r.y > H + 40) { ribbons.splice(j, 1); continue; }

        c.save();
        c.globalAlpha = r.alpha;
        c.translate(r.x, r.y);
        c.rotate(r.rot);
        c.fillStyle = r.color;
        c.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
        c.restore();
      }

      if (parts.length || ribbons.length) raf = requestAnimationFrame(loop);
      else { raf = 0; c.clearRect(0, 0, W, H); }
    }

    /* ---------- 彩带 ---------- */
    var RIBBON_COLORS = ["#F2758F", "#F6C445", "#FFF6EE", "#E8823F", "#D94C6B", "#8FD3BD", "#7CC7EA"];
    var ribbons = [];
    var ribbonTimer = 0;

    function spawnRibbon(seedY) {
      if (ribbons.length >= 38) return;
      var kind = Math.random();
      var w, h;
      if (kind < 0.38) {            /* 小方块 */
        w = h = 10 + Math.random() * 9;
      } else if (kind < 0.72) {     /* 小长方形 */
        w = 6 + Math.random() * 6;
        h = 4 + Math.random() * 4;
      } else {                      /* 细长条 */
        w = 11 + Math.random() * 9;
        h = 1.6 + Math.random() * 1.4;
      }
      ribbons.push({
        x: Math.random() * W,
        y: seedY ? Math.random() * H * 0.85 : -20 - Math.random() * 80,
        w: w,
        h: h,
        vy: 0.45 + Math.random() * 0.9,
        sway: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.035,
        color: RIBBON_COLORS[(Math.random() * RIBBON_COLORS.length) | 0],
        alpha: 0.85 + Math.random() * 0.15
      });
    }

    function startRibbons() {
      if (reduceMotion || ribbonTimer) return;
      for (var i = 0; i < 20; i++) spawnRibbon(true);  /* 先铺一层在屏幕里 */
      for (var k = 0; k < 10; k++) spawnRibbon(false); /* 再补一批从上面落下 */
      ribbonTimer = setInterval(function () { spawnRibbon(false); }, 190);
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function burst(x, y, n) {
      if (reduceMotion) return;
      n = n || 50;
      for (var i = 0; i < n; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = 3 + Math.random() * 9;
        parts.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 3,
          g: 0.16 + Math.random() * 0.12,
          w: 5 + Math.random() * 7,
          h: 5 + Math.random() * 9,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.28,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          shape: Math.random() > 0.62 ? "circ" : "rect",
          life: 1,
          decay: 0.006
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function rain(n) {
      if (reduceMotion) return;
      n = n || 70;
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: -30 - Math.random() * H * 0.9,
          vx: (Math.random() - 0.5) * 1.6,
          vy: 1.1 + Math.random() * 2.2,
          g: 0.012,
          w: 4 + Math.random() * 6,
          h: 6 + Math.random() * 9,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.22,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          shape: Math.random() > 0.55 ? "rect" : "circ",
          life: 1,
          decay: 0.0018 + Math.random() * 0.0012
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);
    resize();
    return { burst: burst, rain: rain, startRibbons: startRibbons };
  })();

  /* ---------------------------------------------------------
     2. 生日歌（Web Audio 实时合成，不需要音频文件）
     --------------------------------------------------------- */
  var Song = (function () {
    var NOTES = {
      G4: 392.00, A4: 440.00, Bb4: 466.16,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
    };

    /* 生日快乐歌，F 大调，3/4 拍；第二个数字是时值（拍） */
    var MELODY = [
      ["G4", .5], ["G4", .5], ["A4", 1], ["G4", 1], ["C5", 1], ["Bb4", 2],
      ["G4", .5], ["G4", .5], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
      ["G4", .5], ["G4", .5], ["G5", 1], ["E5", 1], ["C5", 1], ["Bb4", 1], ["A4", 2],
      ["F5", .5], ["F5", .5], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2.5]
    ];

    var onState = null;
    var BEAT = 60 / 96;
    var ctx = null, bus = null, active = [], loopTimer = 0;
    var playing = false, customEl = null;
    var totalBeats = MELODY.reduce(function (s, n) { return s + n[1]; }, 0);

    function impulse(ac) {
      var dur = 1.8, rate = ac.sampleRate, len = Math.floor(rate * dur);
      var buf = ac.createBuffer(2, len, rate);
      for (var ch = 0; ch < 2; ch++) {
        var data = buf.getChannelData(ch);
        for (var i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
        }
      }
      return buf;
    }

    function ensure() {
      if (ctx) return true;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      bus = ctx.createGain();
      bus.gain.value = 0.5;

      var conv = ctx.createConvolver();
      conv.buffer = impulse(ctx);
      var wet = ctx.createGain();
      wet.gain.value = 0.34;

      bus.connect(ctx.destination);
      bus.connect(conv);
      conv.connect(wet);
      wet.connect(ctx.destination);
      return true;
    }

    function tone(freq, when, dur) {
      var g = ctx.createGain();
      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var g2 = ctx.createGain();

      o1.type = "sine";
      o1.frequency.value = freq;
      o2.type = "triangle";
      o2.frequency.value = freq * 2.001;
      g2.gain.value = 0.14;

      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.36, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(dur * 1.6, 0.55));

      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(bus);

      var end = when + Math.max(dur * 1.6, 0.55) + 0.06;
      o1.start(when); o2.start(when);
      o1.stop(end); o2.stop(end);
      active.push(o1, o2);
    }

    function schedule() {
      var t = ctx.currentTime + 0.12, at = t;
      MELODY.forEach(function (n) {
        var dur = n[1] * BEAT;
        var freq = NOTES[n[0]];
        if (freq) tone(freq, at, dur);
        at += dur;
      });
      var total = totalBeats * BEAT;
      loopTimer = setTimeout(function () {
        if (!playing) return;
        active = [];
        schedule();
      }, (total + 0.9) * 1000);
    }

    function stopAll() {
      clearTimeout(loopTimer);
      loopTimer = 0;
      active.forEach(function (o) { try { o.stop(); } catch (e) {} });
      active = [];
    }

    function markPlaying(v) {
      playing = v;
      document.body.classList.toggle("is-playing", v);
      if ($("singLabel")) $("singLabel").textContent = v ? "暂停生日歌" : "播放生日歌";
      var fab = $("musicFab");
      if (fab) {
        fab.classList.toggle("is-playing", v);
        fab.setAttribute("aria-label", v ? "暂停生日歌" : "播放生日歌");
        if (v) fab.classList.remove("hint");
      }
      var ic = $("fabIcon");
      if (ic) ic.textContent = v ? "❚❚" : "♪";
      if (onState) onState(v);
    }

    /* 从上一页带过来的播放位置 */
    var pendingSeek = 0;

    function applySeek() {
      if (!customEl || !(pendingSeek > 0)) return;
      if (customEl.readyState >= 1) {
        try { customEl.currentTime = pendingSeek; } catch (e) {}
        pendingSeek = 0;
      }
    }

    function initCustom() {
      var src = cfg.music && cfg.music.custom;
      if (!src) return;
      customEl = new Audio(src);
      customEl.loop = true;
      customEl.preload = "auto";
      customEl.addEventListener("error", function () {
        customEl = null;
        toast("自定义音乐加载失败，已切回内置生日歌");
      });
      customEl.addEventListener("loadedmetadata", applySeek);
      customEl.addEventListener("canplay", applySeek);
    }

    function getPosition() {
      return customEl ? customEl.currentTime : 0;
    }

    function setPosition(t) {
      if (!customEl || !(t > 0)) return;
      pendingSeek = t;
      applySeek();
    }

    function start() {
      if (playing) return Promise.resolve(true);
      if (customEl) {
        applySeek();
        return customEl.play().then(function () { markPlaying(true); return true; })
          .catch(function () { markPlaying(false); return false; });
      }
      if (!ensure()) return Promise.resolve(false);
      var p = (ctx.state === "suspended") ? ctx.resume() : Promise.resolve();
      return Promise.resolve(p).then(function () {
        if (ctx.state !== "running") return false;
        if (playing) return true;   /* 别把两段旋律叠在一起 */
        stopAll();
        schedule();
        markPlaying(true);
        return true;
      }).catch(function () { return false; });
    }

    function pause() {
      if (customEl) customEl.pause();
      else stopAll();
      markPlaying(false);
    }

    function toggle() {
      if (playing) { pause(); return Promise.resolve(false); }
      return start();
    }

    initCustom();
    return {
      toggle: toggle,
      start: start,
      isPlaying: function () { return playing; },
      setOnState: function (fn) { onState = fn; },
      getPosition: getPosition,
      setPosition: setPosition
    };
  })();

  /* ---------------------------------------------------------
     3. 首页
     --------------------------------------------------------- */
  function initHome() {
    if ($("heroTitle")) $("heroTitle").textContent = cfg.title || (cfg.name || "") + "生日快乐！";
    if ($("heroSub")) $("heroSub").textContent = cfg.subtitle || "";

    /* 日期 + 倒计时 */
    if (cfg.date) {
      var d = new Date(cfg.date + "T00:00:00");
      if (!isNaN(d.getTime())) {
        if ($("dateChip")) {
          $("dateChip").textContent = d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
        }
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var diff = Math.round((d - today) / 86400000);
        var text = diff === 0 ? "就是今天 🎂" : (diff > 0 ? "还有 " + diff + " 天" : diff * -1 + " 天前");
        if ($("countChip")) $("countChip").textContent = text;
      }
    }

    /* 音乐交给统一的 initMusic 处理（两个页面都有） */
    initMusic();
    /* 开场彩纸 */
    window.addEventListener("load", function () {
      if (reduceMotion) return;
      setTimeout(function () { FX.rain(80); }, 320);
    });

    /* 点空白处撒一点 */
    document.addEventListener("click", function (e) {
      if (e.target.closest("a,button,input,textarea,label")) return;
      FX.burst(e.clientX, e.clientY, 12);
    });
  }

  /* ---------------------------------------------------------
       /* ---------------------------------------------------------
     3.5 音乐（两页共用）
     --------------------------------------------------------- */
  var HANDOFF_KEY = "bday.music.pos";

  function initMusic() {
    var fab = musicFab;
    if (!fab) return;

    var hintTimer = 0;
    function hintOn() { fab.classList.add("hint"); }
    function hintOff() { fab.classList.remove("hint"); clearTimeout(hintTimer); }

    /* 开场层：只有自动播放被浏览器拦下时才出现 */
    var introEl = $("intro");
    var introShown = false;

    function showIntro() {
      if (!introEl || introShown || Song.isPlaying()) return;
      introShown = true;
      introEl.hidden = false;
      requestAnimationFrame(function () { introEl.classList.add("in"); });
    }

    function hideIntro() {
      if (!introEl || introEl.hidden) return;
      introEl.classList.add("out");
      setTimeout(function () {
        introEl.hidden = true;
        introEl.classList.remove("in", "out");
      }, 460);
    }

    if (introEl) {
      introEl.addEventListener("click", function () {
        hideIntro();
        hintOff();
        forceHome();                 /* 不管 URL 带什么 hash，先进第一页 */
        Song.start();
        FX.burst(window.innerWidth / 2, window.innerHeight * 0.5, 70);
      });
    }

    var userPaused = false;
    var resumeOnShow = false;

    /* 从上一页带过来的播放进度：跳页时歌不重头开始 */
    var handoff = 0;
    try { handoff = parseFloat(sessionStorage.getItem(HANDOFF_KEY)) || 0; } catch (e) { handoff = 0; }
    if (handoff > 0) Song.setPosition(handoff);

    /* 多个标签页时只让一个唱 */
    var bc = null;
    try {
      if ("BroadcastChannel" in window) bc = new BroadcastChannel("bday-song");
    } catch (e) { bc = null; }

    Song.setOnState(function (v) {
      if (v && bc) bc.postMessage("play");
      if (v) hideIntro();
    });

    if (bc) {
      bc.onmessage = function (ev) {
        if (ev.data === "play" && Song.isPlaying()) {
          userPaused = true;
          Song.toggle();
        }
      };
    }

    fab.addEventListener("click", function () {
      var wasPlaying = Song.isPlaying();
      Song.toggle().then(function (ok) {
        if (wasPlaying) { userPaused = true; hintOff(); return; }
        if (ok) {
          userPaused = false;
          hintOff();
          var r = fab.getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, 26);
        } else {
          hintOn();
        }
      });
    });

    var lastTry = 0;
    function tryUnlock(e) {
      if (userPaused || Song.isPlaying()) return;
      var t = e && e.target;
      if (t && t.closest && t.closest("#musicFab")) return;
      var now = Date.now();
      if (now - lastTry < 400) return;
      lastTry = now;
      Song.start().then(function (ok) { if (ok) hintOff(); });
    }

    ["pointerdown", "keydown", "touchstart", "wheel", "scroll", "mousemove"]
      .forEach(function (ev) {
        document.addEventListener(ev, tryUnlock, { passive: true, once: false });
      });

    /* 一进页面就放，能自动就自动 */
    if (cfg.music && cfg.music.autoplay !== false) {
      Song.start().then(function (ok) { if (!ok) { hintOn(); showIntro(); } });
      window.addEventListener("load", function () {
        if (!userPaused && !Song.isPlaying()) Song.start();
      });
      hintTimer = setTimeout(function () {
        if (!userPaused && !Song.isPlaying()) { hintOn(); showIntro(); }
      }, 900);
    } else {
      hintOn();
      showIntro();
    }

    /* 切走就安静，切回来接着放 */
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (Song.isPlaying()) { resumeOnShow = true; Song.toggle(); }
      } else if (resumeOnShow && !userPaused && !Song.isPlaying()) {
        resumeOnShow = false;
        Song.start().then(function (ok) { if (ok) hintOff(); else resumeOnShow = true; });
      }
    });

    /* 换页前把进度存下来，下一页接着放 */
    window.addEventListener("pagehide", function () {
      try {
        if (Song.isPlaying()) sessionStorage.setItem(HANDOFF_KEY, String(Song.getPosition()));
        else sessionStorage.removeItem(HANDOFF_KEY);
      } catch (e) {}
    });
  }
  /* ---------------------------------------------------------
     4. 第二页：照片
     --------------------------------------------------------- */
  function initGallery() {
    if ($("topDate") && cfg.date) {
      var dd = new Date(cfg.date + "T00:00:00");
      if (!isNaN(dd.getTime())) {
        $("topDate").textContent = dd.getFullYear() + "." +
          String(dd.getMonth() + 1).padStart(2, "0") + "." +
          String(dd.getDate()).padStart(2, "0");
      }
    }
    if ($("galleryTitle") && cfg.galleryTitle) $("galleryTitle").textContent = cfg.galleryTitle;
    if ($("galleryIntro")) {
      var introEl = $("galleryIntro");
      if (cfg.galleryIntro) introEl.textContent = cfg.galleryIntro;
      else introEl.style.display = "none";
    }
    if ($("galleryNote")) {
      var noteEl = $("galleryNote");
      if (cfg.galleryNote) noteEl.textContent = cfg.galleryNote;
      else noteEl.style.display = "none";
    }
    if ($("wishTitleName")) $("wishTitleName").textContent = cfg.name || "你";

    var photos = cfg.photos || [];
    var track = $("sliderTrack");
    var dotsBox = $("sliderDots");
    var slPrev = $("slPrev"), slNext = $("slNext");

    var REAL = photos.length;
    var CLONE = Math.min(2, REAL);      /* 首尾各克隆几张，滑到边界也不会露馅 */
    var slides = [];                    /* 扩展后的轨道节点 */
    var current = 0;                    /* 当前真实索引（决定小圆点） */
    var posIndex = 0;                   /* 当前居中节点在扩展轨道里的下标 */
    var dragMoved = false;
    var snapTimer = 0;
    var jumping = false;
    var animating = false;

    function buildSlide(i, isClone) {
      var item = photos[i];
      var fig = document.createElement("figure");
      fig.className = "slide" + (isClone ? " is-clone" : "");
      fig.dataset.real = String(i);
      fig.tabIndex = isClone ? -1 : 0;
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", "第 " + (i + 1) + " 张，点开放大");

      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption || "照片 " + (i + 1);
      img.loading = "eager";
      img.decoding = "sync";
      img.draggable = false;

      img.addEventListener("error", function () {
        img.remove();
        var ph = document.createElement("div");
        ph.className = "ph-fallback";
        ph.innerHTML =
          '<svg class="ph-ico" viewBox="0 0 34 28" fill="none" aria-hidden="true">' +
          '<rect x="1.2" y="1.2" width="31.6" height="25.6" rx="4.5" stroke="currentColor" stroke-width="1.4"/>' +
          '<circle cx="11" cy="10" r="2.8" stroke="currentColor" stroke-width="1.4"/>' +
          '<path d="M3.5 24 L13 14.5 L19.5 21 L24 16.5 L30.5 24" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
          "</svg>" +
          "<div>把照片放进 photos/ 文件夹<br>并在 config.js 里写上文件名</div>";
        fig.appendChild(ph);
      });

      fig.appendChild(img);

      if (item.caption) {
        var cap = document.createElement("figcaption");
        cap.textContent = item.caption;
        fig.appendChild(cap);
      }

      if (!isClone) {
        fig.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i); }
        });
      }
      return fig;
    }

    /* 尾部克隆 → 真身 → 头部克隆 */
    for (var k = REAL - CLONE; k < REAL; k++) {
      if (photos[k]) { var f1 = buildSlide(k, true); track.appendChild(f1); slides.push(f1); }
    }
    for (var ri = 0; ri < REAL; ri++) {
      var f2 = buildSlide(ri, false); track.appendChild(f2); slides.push(f2);
    }
    for (var m = 0; m < CLONE; m++) {
      var f3 = buildSlide(m, true); track.appendChild(f3); slides.push(f3);
    }

    if (dotsBox) {
      photos.forEach(function (item, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider-dot";
        dot.setAttribute("aria-label", "第 " + (i + 1) + " 张");
        dot.addEventListener("click", function () { goToReal(i); });
        dotsBox.appendChild(dot);
      });
    }

    /* ---- 位置计算 ---- */
    function maxScroll() {
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    /* 第 p 个节点居中时的滚动位置（首尾贴边） */
    function posOf(p) {
      var el = slides[p];
      if (!el) return 0;
      var x = el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2;
      return Math.max(0, Math.min(maxScroll(), x));
    }

    function indexAt(x) {
      var best = 0, bestD = Infinity;
      for (var i = 0; i < slides.length; i++) {
        var d = Math.abs(posOf(i) - x);
        if (d < bestD) { bestD = d; best = i; }
      }
      return best;
    }

    function realOf(p) {
      var el = slides[p];
      return el ? parseInt(el.dataset.real, 10) || 0 : 0;
    }

    function paintDots() {
      if (!dotsBox) return;
      Array.prototype.forEach.call(dotsBox.children, function (d, i) {
        d.classList.toggle("on", i === current);
      });
    }

    /* 静默跳转，用于循环接缝处（视觉上看不出来） */
    function jumpTo(p) {
      jumping = true;
      track.style.scrollBehavior = "auto";
      track.style.scrollSnapType = "none";
      track.scrollLeft = posOf(p);
      posIndex = p;
      current = realOf(p);
      paintDots();
      setTimeout(function () {
        track.style.scrollSnapType = "";
        track.style.scrollBehavior = "";
        jumping = false;
      }, 60);
    }

    /* 对齐当前位置：更新圆点，并处理“滑进克隆区”的接缝 */
    function sync() {
      if (jumping) return;
      var p = indexAt(track.scrollLeft);
      posIndex = p;
      current = realOf(p);
      paintDots();

      if (p < CLONE) jumpTo(p + REAL);
      else if (p >= CLONE + REAL) jumpTo(p - REAL);
    }

    /* 平滑滑到某个节点 */
    function goToPos(p) {
      if (!slides.length) return;
      p = Math.max(0, Math.min(slides.length - 1, p));
      posIndex = p;
      current = realOf(p);
      paintDots();

      animating = true;
      track.style.scrollSnapType = "none";
      track.scrollTo({ left: posOf(p), behavior: reduceMotion ? "auto" : "smooth" });

      clearTimeout(snapTimer);
      snapTimer = setTimeout(function () {
        if (Math.abs(track.scrollLeft - posOf(posIndex)) > 2) {
          track.style.scrollBehavior = "auto";
          track.scrollLeft = posOf(posIndex);
        }
        track.style.scrollSnapType = "";
        track.style.scrollBehavior = "";
        animating = false;
        sync();
      }, reduceMotion ? 80 : 760);
    }

    /* 点圆点：跳到离当前位置最近的那一份真身 */
    function goToReal(real) {
      var base = CLONE + real;
      var best = base, bestD = Infinity;
      var here = indexAt(track.scrollLeft);
      [base - REAL, base, base + REAL].forEach(function (c) {
        if (c < 0 || c >= slides.length) return;
        var d = Math.abs(c - here);
        if (d < bestD) { bestD = d; best = c; }
      });
      goToPos(best);
    }

    if (slPrev) slPrev.addEventListener("click", function () { goToPos(indexAt(track.scrollLeft) - 1); });
    if (slNext) slNext.addEventListener("click", function () { goToPos(indexAt(track.scrollLeft) + 1); });

    /* 鼠标拖动：松手后按速度预测落点，再平滑吸附（手机用原生惯性） */
    var dragging = false, startX = 0, startLeft = 0;
    var lastX = 0, lastT = 0, velocity = 0;

    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      dragging = true; dragMoved = false;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      lastX = e.clientX; lastT = performance.now(); velocity = 0;
      track.classList.add("dragging");
      track.style.scrollSnapType = "none";
    });

    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 10) dragMoved = true;
      track.scrollLeft = startLeft - dx;
      var now = performance.now(), dt = now - lastT;
      if (dt > 0) {
        velocity = velocity * 0.65 + ((e.clientX - lastX) / dt) * 0.35;
        lastX = e.clientX; lastT = now;
      }
    });

    window.addEventListener("pointerup", function () {
      if (!dragging) return;
      dragging = false;
      track.classList.remove("dragging");

      /* 甩得快就多翻几张 */
      var glide = velocity * 320;
      var target = Math.max(0, Math.min(maxScroll(), track.scrollLeft - glide));
      goToPos(indexAt(target));
      setTimeout(function () { dragMoved = false; }, 90);
    });

    /* 轻点放大：用 pointerup 判定，比 click 稳（自动滚动时元素一直在动） */
    track.addEventListener("pointerup", function (e) {
      if (dragMoved) return;
      var fig = e.target && e.target.closest ? e.target.closest(".slide") : null;
      if (!fig) return;
      var real = parseInt(fig.dataset.real, 10);
      openLightbox(isNaN(real) ? 0 : real);
    });

    document.addEventListener("keydown", function (e) {
      if ($("lightbox") && !$("lightbox").hidden) return;
      if (e.key === "ArrowLeft") goToPos(indexAt(track.scrollLeft) - 1);
      if (e.key === "ArrowRight") goToPos(indexAt(track.scrollLeft) + 1);
    });

    /* 起点放在第一张真身上（等视图可见后由 refreshSlider 真正定位） */
    posIndex = CLONE;
    current = 0;
    paintDots();

    /* ---- 匀速滚动的胶卷：一直往左走，走到克隆区就悄悄回退一整段 ---- */
    var SPEED = (cfg.autoSpeed === 0 ? 0 : (cfg.autoSpeed || 60));   /* 像素/秒 */
    var rafId = 0, lastTs = 0, paused = false, resumeTimer = 0;
    var stepPx = 0, startPx = 0, carry = 0;

    function measure() {
      var w = slides[0] ? slides[0].offsetWidth : 0;
      if (!w) return;                 /* 视图还没显示时量出来是 0，别记 */
      stepPx = w + (parseFloat(getComputedStyle(track).columnGap || "0") || 0);
      startPx = posOf(CLONE);
    }

    function syncDots() {
      if (stepPx < 100) return;
      var p = (track.scrollLeft - startPx) / stepPx;
      if (p < -0.4) return;           /* 跑到起点之前了，不算 */
      var idx = ((Math.round(p) % REAL) + REAL) % REAL;
      if (idx !== current) { current = idx; paintDots(); }
    }

    function frame(ts) {
      rafId = requestAnimationFrame(frame);
      var dt = lastTs ? Math.min(ts - lastTs, 64) : 16;
      lastTs = ts;

      if (paused || !SPEED || reduceMotion || dragging) return;
      if (document.hidden) return;
      if ($("viewGallery") && $("viewGallery").hidden) return;
      if ($("lightbox") && !$("lightbox").hidden) return;
      if (!stepPx) measure();
      if (!stepPx || track.scrollLeft < startPx - 1) return;   /* 还没摆好位置，先别滚 */

      /* scrollLeft 会被取整，所以用小数累加器攒够 1px 再推 */
      carry += SPEED * dt / 1000;
      var whole = Math.floor(carry);
      if (whole >= 1) {
        carry -= whole;
        track.scrollLeft = Math.round(track.scrollLeft) + whole;
      }

      /* 走到尾部那一份克隆时，整体回退 REAL 格 —— 画面完全一致，看不出来 */
      if (track.scrollLeft >= startPx + REAL * stepPx - 0.5) {
        track.scrollLeft -= REAL * stepPx;
      }
      syncDots();
    }

    function startAuto() {
      paused = false;
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function stopAuto() {
      paused = true;
    }

    function holdAuto() {
      stopAuto();
      clearTimeout(resumeTimer);
    }

    function releaseAuto(ms) {
      holdAuto();
      resumeTimer = setTimeout(startAuto, ms || 1800);
    }

    track.addEventListener("pointerdown", holdAuto, { passive: true });
    window.addEventListener("pointerup", function () { releaseAuto(2200); });
    if (slider) {
      slider.addEventListener("mouseenter", holdAuto);
      slider.addEventListener("mouseleave", function () { releaseAuto(600); });
    }
    ["slPrev", "slNext"].forEach(function (id) {
      var b = $(id);
      if (b) b.addEventListener("click", function () { holdAuto(); });
    });
    if (dotsBox) {
      dotsBox.addEventListener("click", function () { holdAuto(); });
    }

    refreshSlider = function () {
      setTimeout(function () {
        measure();
        jumpTo(CLONE + current);
        startAuto();
      }, 80);
    };

    startAuto();
    var lightbox = $("lightbox"), lbImg = $("lbImg"), lbCap = $("lbCap");
    var lbIndex = 0;

    function openLightbox(i) {
      if (!photos.length) return;
      lbIndex = (i + photos.length) % photos.length;
      var item = photos[lbIndex];
      lbImg.src = item.src;
      lbImg.alt = item.caption || "";
      lbCap.textContent = item.caption || "";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      stopAuto();
      $("lbClose").focus({ preventScroll: true });
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
      releaseAuto(1500);
    }

    function step(dir) { openLightbox(lbIndex + dir); }

    if (lightbox) {
      $("lbClose").addEventListener("click", closeLightbox);
      $("lbPrev").addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
      $("lbNext").addEventListener("click", function (e) { e.stopPropagation(); step(1); });
      lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });

      document.addEventListener("keydown", function (e) {
        if (lightbox.hidden) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      });
    }

    initLetter();
    initWishes();
  }

  /* ---------------------------------------------------------
     4.5 第二页：一封信
     --------------------------------------------------------- */
  function initLetter() {
    var box = $("letterBody");
    if (!box) return;
    var L = cfg.letter || {};

    if ($("letterTitle") && L.title) $("letterTitle").textContent = L.title;

    var to = $("letterTo");
    if (to) {
      if (L.to) to.textContent = L.to + "：";
      else to.style.display = "none";
    }

    var sign = $("letterSign");
    if (sign) {
      if (L.sign) sign.textContent = "—— " + L.sign;
      else sign.style.display = "none";
    }

    if (sign) {
      (L.body || []).forEach(function (txt) {
        var p = document.createElement("p");
        p.className = "letter-p";
        p.textContent = txt;
        box.insertBefore(p, sign);
      });
    }
  }

  /* ---------------------------------------------------------
     5. 第二页：祝福（如果页面上还有留言区才生效）
     --------------------------------------------------------- */  /* ---------------------------------------------------------
     5. 第二页：祝福
     --------------------------------------------------------- */
  function initWishes() {
    var wall = $("wishWall");
    if (!wall) return;

    var STORE_KEY = "bday.wishes.v1";

    function loadMine() {
      try {
        var raw = localStorage.getItem(STORE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (e) { return []; }
    }
    function saveMine(list) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function uid() {
      return "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
    function formatDay(ts) {
      if (!ts) return "";
      var d = new Date(ts);
      return (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
    }

    function render(prepend) {
      var mine = loadMine();
      var all = mine.slice().reverse();
      (cfg.wishes || []).forEach(function (w) { all.push({ name: w.name, text: w.text }); });

      wall.innerHTML = "";
      if (!all.length) {
        var empty = document.createElement("p");
        empty.className = "wish-empty";
        empty.textContent = "还没有祝福，来写第一句吧。";
        wall.appendChild(empty);
        return;
      }

      all.forEach(function (w) {
        var card = document.createElement("article");
        card.className = "wish-card";

        var p = document.createElement("p");
        p.textContent = w.text;

        var meta = document.createElement("div");
        meta.className = "wish-meta";

        var nm = document.createElement("span");
        nm.className = "wish-name";
        nm.textContent = (w.name || "匿名") + (w.ts ? " · " + formatDay(w.ts) : "");

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wish-share";
        btn.textContent = "分享";
        btn.addEventListener("click", function () { share(w, btn); });

        meta.appendChild(nm);
        meta.appendChild(btn);
        card.appendChild(p);
        card.appendChild(meta);
        wall.appendChild(card);
      });

      requestAnimationFrame(function () {
        Array.prototype.forEach.call(wall.children, function (c) {
          if (c.classList.contains("wish-card")) c.classList.add("in");
        });
      });

      if (prepend) {
        var first = wall.firstElementChild;
        if (first) first.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
      }
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy") ? resolve() : reject(); }
        catch (e) { reject(e); }
        finally { ta.remove(); }
      });
    }

    function share(w, btn) {
      var payload = btoa(encodeURIComponent(JSON.stringify({ n: w.name || "", t: w.text })));
      var url = location.origin + location.pathname + "#w=" + payload;
      copyText(url).then(function () {
        btn.textContent = "已复制";
        setTimeout(function () { btn.textContent = "分享"; }, 1800);
        toast("链接已复制，发给对方就能收到这条祝福");
      }).catch(function () { toast("复制失败，请手动复制地址栏链接"); });
    }

    /* 打开带 #w= 的分享链接时，把这条祝福收进来 */
    (function readShared() {
      var m = /[#&]w=([^&]+)/.exec(location.hash);
      if (!m) return;
      try {
        var data = JSON.parse(decodeURIComponent(atob(m[1])));
        if (!data || !data.t) return;
        var mine = loadMine();
        var dup = mine.some(function (w) { return w.text === data.t && (w.name || "") === (data.n || ""); });
        if (!dup) {
          mine.push({ id: uid(), name: data.n || "朋友", text: data.t, ts: Date.now() });
          saveMine(mine);
          setTimeout(function () { toast("收到一条来自朋友的祝福"); }, 700);
        }
        history.replaceState(null, "", location.pathname + location.search);
      } catch (e) {}
    })();

    var wishText = $("wishText"), wishName = $("wishName"), counter = $("wishCounter");

    if (wishText) {
      wishText.addEventListener("input", function () {
        var n = wishText.value.length;
        counter.textContent = n + " / 120";
        counter.classList.toggle("warn", n > 100);
      });
    }

    var form = $("wishForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var text = wishText.value.trim();
        var name = wishName.value.trim() || "匿名";
        if (!text) { wishText.focus(); toast("先写一句祝福吧"); return; }

        var mine = loadMine();
        mine.push({ id: uid(), name: name, text: text, ts: Date.now() });
        saveMine(mine);

        wishText.value = "";
        counter.textContent = "0 / 120";
        counter.classList.remove("warn");
        render(true);
        toast("祝福已经送到 ✨");
        FX.burst(window.innerWidth / 2, window.innerHeight * 0.6, 70);
      });
    }

    render(false);
  }

  /* ---------------------------------------------------------
     5.5 两个页面之间的切换（同文档切换，音乐不中断）
     --------------------------------------------------------- */
  function initRouter() {
    var home = $("viewHome"), gal = $("viewGallery"), btn = $("switchBtn");
    if (!home || !gal) return;

    var current = "home";
    var busy = false;

    function label(v) {
      if (!btn) return;
      btn.innerHTML = v === "home"
        ? '照片和祝福 <span class="arw" aria-hidden="true">→</span>'
        : '<span class="arw" aria-hidden="true">←</span> 回到首页';
    }

    function apply(v, animate) {
      if (busy || v === current) { label(v); return; }

      var from = current === "home" ? home : gal;
      var to = v === "home" ? home : gal;
      current = v;
      label(v);

      if (!animate || reduceMotion) {
        from.hidden = true;
        to.hidden = false;
        if (v === "gallery") refreshSlider();
        window.scrollTo(0, 0);
        return;
      }

      busy = true;
      from.classList.add("out");

      setTimeout(function () {
        from.hidden = true;
        from.classList.remove("out");
        to.hidden = false;
        to.classList.add("appear");
        window.scrollTo(0, 0);
        if (v === "gallery") refreshSlider();
        setTimeout(function () {
          to.classList.remove("appear");
          busy = false;
        }, 520);
      }, 270);
    }

    function fromHash() {
      return location.hash === "#gallery" ? "gallery" : "home";
    }

    function nav(v) {
      if (v === current) return;
      try { history.pushState({ v: v }, "", v === "gallery" ? "#gallery" : "#home"); } catch (e) {}
      apply(v, true);
    }

    if (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        nav(current === "home" ? "gallery" : "home");
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        nav(a.getAttribute("data-go"));
      });
    });

    window.addEventListener("popstate", function () { apply(fromHash(), true); });

    if (fromHash() === "gallery") {
      home.hidden = true;
      gal.hidden = false;
      current = "gallery";
      refreshSlider();
    }
    label(current);

    /* 开场层点掉之后，一定回到第一页（手机浏览器有时会记住上次的 #gallery） */
    forceHome = function () {
      if (current === "home") {
        try { history.replaceState({ v: "home" }, "", "#home"); } catch (e) {}
        return;
      }
      try { history.replaceState({ v: "home" }, "", "#home"); } catch (e) {}
      apply("home", false);
    };
  }

  /* ---------------------------------------------------------
     6. 启动
     --------------------------------------------------------- */
  initHome();
  initGallery();
  initRouter();

  /* 两页都飘彩带 */
  FX.startRibbons();
})();
