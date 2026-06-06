/* ============================================================
   MAGENTA SME HUB — Deutsche Telekom Hackathon Presentation
   app.js — Engine, animations, particles
   ============================================================ */
(function () {
  'use strict';

  const DEFAULT_AUTO_DELAY = 3200;
  const MIN_AUTO_DELAY = 300;
  /* ---- Tuned to recorded speech (3:28) ---- */
  const AUTO_DELAY_MAP = {
    s0: [1000, 1500, 1500, 2500, 3000],           //  9.5s → 0:00–0:10
    s1: [1200, 1800, 2000, 2000, 2000, 2000, 1500],// 12.5s → 0:11–0:23
    s2: [1200, 3000, 2500, 2500, 3800, 4500],      // 17.5s → 0:24–0:41
    s3: [1000, 2500, 2700, 2200, 2000],            // 10.4s → 0:42–0:52
    s4: [1000, 2500, 2900, 3500, 2000, 1500],      // 13.4s → 0:52–1:06
    s5: [1200, 3000, 2500, 5700, 3200, 2800],      // 18.4s → 1:07–1:25
    s6: [1500, 4500, 5000, 5500, 4500, 5500],      // 26.5s → 1:26–1:52
    s7: [1500, 4000, 4000, 43000, 15000, 2000],    // 69.5s → 1:53–3:02
    s8: [1000, 2000, 5000, 3000, 5000]             // 16.0s → 3:12–3:28
  };
  const scenes = [...document.querySelectorAll('.sc')];
  const total = scenes.length;
  let cur = 0, step = -1, playing = false, autoT = null, firstEntry = true;
  const $ = (s, p) => (p || document).querySelector(s);
  const $$ = (s, p) => [...(p || document).querySelectorAll(s)];

  /* ---- Step map per scene ---- */
  function getSteps(el) {
    const m = {};
    el.querySelectorAll('[data-step]').forEach(e => {
      const s = +e.dataset.step;
      if (!m[s]) m[s] = [];
      m[s].push(e);
    });
    return m;
  }
  const sSteps = scenes.map(getSteps);
  const mxStep = scenes.map((_, i) => {
    const k = Object.keys(sSteps[i]).map(Number);
    return k.length ? Math.max(...k) : 0;
  });

  /* ---- DOM refs ---- */
  const bp = $('#bp'), bn = $('#bn'), ba = $('#ba');
  const ip = $('#ip'), iq = $('#iq'), al = $('#al');
  const ptrack = $('#ptrack'), slbl = $('#slbl'), sctr = $('#sctr');
  const nav = $('#nav'), sdots = $('#sdots');
  const splashOv = $('#splash'), splashTxt = $('#splash-text');
  const tTotalEl = $('#tTotal'), tSlideEl = $('#tSlide');

  /* ========================================================
     TIMER
     ======================================================== */
  let timerStart = 0, slideStart = 0, timerRAF = 0, timerRunning = false;
  let totalElapsed = 0, slideElapsed = 0;

  function fmtTime(ms) {
    const s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function tickTimer() {
    if (!timerRunning) return;
    const now = Date.now();
    tTotalEl.textContent = fmtTime(totalElapsed + (now - timerStart));
    tSlideEl.textContent = fmtTime(slideElapsed + (now - slideStart));
    timerRAF = requestAnimationFrame(tickTimer);
  }
  function startTimer() {
    timerStart = Date.now();
    slideStart = Date.now();
    timerRunning = true;
    tickTimer();
  }
  function pauseTimer() {
    if (!timerRunning) return;
    const now = Date.now();
    totalElapsed += now - timerStart;
    slideElapsed += now - slideStart;
    timerRunning = false;
    cancelAnimationFrame(timerRAF);
  }
  function resumeTimer() {
    timerStart = Date.now();
    slideStart = Date.now();
    timerRunning = true;
    tickTimer();
  }
  function resetSlideTimer() {
    if (timerRunning) {
      const now = Date.now();
      totalElapsed += now - timerStart;
      timerStart = now;
    }
    slideElapsed = 0;
    slideStart = Date.now();
  }
  function resetTimer() {
    timerRunning = false;
    cancelAnimationFrame(timerRAF);
    totalElapsed = 0;
    slideElapsed = 0;
    tTotalEl.textContent = '0:00';
    tSlideEl.textContent = '0:00';
  }

  /* ========================================================
     PARTICLES
     ======================================================== */
  const cvs = document.getElementById('particles');
  const ctx = cvs.getContext('2d');
  let pts = [];

  function rC() { cvs.width = innerWidth; cvs.height = innerHeight; }

  function iP() {
    rC(); pts = [];
    for (let i = 0; i < 28; i++) pts.push({
      x: Math.random() * cvs.width, y: Math.random() * cvs.height,
      vx: (Math.random() - .5) * .2, vy: (Math.random() - .5) * .2,
      r: Math.random() * 1.1 + .3
    });
  }

  function dP() {
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140) {
          ctx.strokeStyle = 'rgba(226,0,116,' + (1 - d / 140) * .06 + ')';
          ctx.lineWidth = .5; ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
    for (const p of pts) {
      ctx.fillStyle = 'rgba(226,0,116,.08)'; ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > cvs.width) p.vx *= -1;
      if (p.y < 0 || p.y > cvs.height) p.vy *= -1;
    }
    requestAnimationFrame(dP);
  }
  addEventListener('resize', rC); iP(); dP();

  /* ========================================================
     LOADER
     ======================================================== */
  function loader() {
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to('#loader', {
          opacity: 0, duration: .5, ease: 'power2.inOut',
          onComplete: () => {
            document.getElementById('loader').style.display = 'none';
            enterScene(0);
            gsap.to(nav, { y: 0, opacity: 1, duration: .5, ease: 'power3.out', delay: .2 });
          }
        });
      }
    });
    tl.to('.ldr-r', { opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.7)' })
      .to('.ldr-r', { boxShadow: '0 0 0 20px rgba(226,0,116,0)', duration: .5 }, '-=.2')
      .to('.ldr-t', { opacity: 1, y: 0, duration: .5, ease: 'power3.out' }, '-=.15')
      .to('.ldr-l', { width: 120, duration: .7, ease: 'power2.inOut' }, '-=.2')
      .to('.ldr-s', { opacity: 1, duration: .4 }, '-=.2')
      .to({}, { duration: .4 });
  }

  /* ========================================================
     PROGRESS BAR
     ======================================================== */
  function bP() {
    for (let i = 0; i < total; i++) {
      const s = document.createElement('div');
      s.className = 'ps';
      s.title = scenes[i].dataset.label || '';
      s.addEventListener('click', () => jumpScene(i));
      ptrack.appendChild(s);
    }
  }
  function uP() {
    [...ptrack.children].forEach((s, i) => {
      s.classList.toggle('a', i === cur);
      s.classList.toggle('d', i < cur);
    });
    slbl.textContent = scenes[cur].dataset.label || '';
    sctr.textContent = (cur + 1) + ' / ' + total;
  }
  function bSD() {
    sdots.innerHTML = '';
    const mx = mxStep[cur];
    for (let i = 0; i <= mx; i++) {
      const d = document.createElement('div');
      d.className = 'sd';
      if (i <= step) d.classList.add(i === step ? 'a' : 'dn');
      sdots.appendChild(d);
    }
  }
  function uSD() {
    [...sdots.children].forEach((d, i) => {
      d.className = 'sd';
      if (i < step) d.classList.add('dn');
      else if (i === step) d.classList.add('a');
    });
  }

  /* ========================================================
     SPLASH TITLE EFFECT
     ======================================================== */
  function showSplash(idx, cb) {
    // Skip splash in auto mode to keep transitions tight (~0.6s vs ~1.75s)
    if (playing) { cb(); return; }
    const label = scenes[idx].dataset.label;
    if (!label || idx === 0) { cb(); return; }

    splashTxt.textContent = label;
    splashOv.style.display = 'flex';

    const tl = gsap.timeline({
      onComplete: () => { splashOv.style.display = 'none'; cb(); }
    });

    tl.fromTo(splashTxt,
      { opacity: 0, scale: 1.2, fontSize: '90px' },
      { opacity: 1, scale: 1, fontSize: '90px', duration: .35, ease: 'power3.out' }
    )
      .to(splashTxt, {
        fontSize: '16px', opacity: 0, scale: .6,
        duration: .55, ease: 'power3.inOut', delay: .25
      });
  }

  /* ========================================================
     SCENE TRANSITIONS
     ======================================================== */
  function enterScene(idx) {
    if (idx < 0 || idx >= total) return;

    const next = scenes[idx];
    const dir = idx >= cur ? 1 : -1;

    /* Reset all step elements in target scene */
    next.querySelectorAll('[data-step]').forEach(el => {
      gsap.set(el, { opacity: 0, y: 14 });
    });
    next.querySelectorAll('.fn-stage.live').forEach(el => el.classList.remove('live'));

    if (firstEntry) {
      /* First entry — no previous scene to fade out */
      firstEntry = false;
      cur = idx;
      step = -1;
      next.classList.add('active');
      resetSlideTimer();
      gsap.fromTo(next, { opacity: 0 }, {
        opacity: 1, duration: .5, ease: 'power3.out',
        onComplete: () => advanceStep()
      });
    } else {
      /* Normal transition */
      const prev = scenes[cur];
      gsap.killTweensOf(prev.querySelectorAll('*'));
      gsap.to(prev, {
        opacity: 0, x: -40 * dir, duration: .4, ease: 'power3.inOut',
        onComplete: () => { prev.classList.remove('active'); gsap.set(prev, { x: 0 }); }
      });

      cur = idx;
      step = -1;
      resetSlideTimer();

      next.classList.add('active');
      gsap.fromTo(next,
        { opacity: 0, x: 40 * dir },
        {
          opacity: 1, x: 0, duration: .5, ease: 'power3.out', delay: .1,
          onComplete: () => {
            showSplash(idx, () => advanceStep());
          }
        }
      );
    }

    uP(); bSD(); syncStep();
  }

  function jumpScene(i) { if (i !== cur) enterScene(i); }

  /* ========================================================
     STEP ADVANCE — Core click-to-reveal engine
     ======================================================== */
  function advanceStep() {
    const mx = mxStep[cur];
    if (step >= mx) {
      if (cur < total - 1) enterScene(cur + 1);
      else if (playing) pauseA();
      return;
    }
    step++;
    syncStep();
    const els = sSteps[cur][step];
    if (!els || !els.length) { advanceStep(); return; }

    const tl = gsap.timeline();
    const sc = scenes[cur];

    els.forEach((el, i) => {
      if (el.dataset.action === 'sr-reveal') {
        const sr = sc.querySelector('.br.sr');
        if (sr) tl.to(sr, { opacity: 1, duration: .6, ease: 'power3.out' }, i * .1);
        return;
      }
      tl.to(el, { opacity: 1, y: 0, duration: .5, ease: 'power3.out' }, i * .08);
    });

    /* ---- Scene-specific choreography ---- */
    sceneChoreography(sc, step, tl);

    uSD();
    if (playing) schedN();
  }

  /* ========================================================
     SCENE CHOREOGRAPHY (scene-specific animations)
     ======================================================== */
  function sceneChoreography(sc, step, tl) {

    /* S1 — icon cards: add "fragmented" styling on step 3 */
    if (sc.id === 's1' && step === 3) {
      setTimeout(() => {
        $$('.icon-card', sc).forEach(ic => ic.classList.add('frag'));
        $$('.conn', sc).forEach(cn => cn.classList.add('frag'));
      }, 500);
    }

    /* S1 — problem grid cards stagger in */
    if (sc.id === 's1' && step === 4) {
      const cards = $$('.prob-card', sc);
      tl.from(cards, { opacity: 0, y: 14, duration: .4, stagger: .1, ease: 'power3.out' }, .1);
    }

    /* S3 — dashboard entrance: scale up from 94% */
    if (sc.id === 's3' && step === 1) {
      const dm = sc.querySelector('.dash-mock');
      if (dm) {
        gsap.set(dm, { scale: .94 });
        tl.to(dm, { scale: 1, duration: .7, ease: 'power3.out' }, 0);
        const cards = $$('.dash-card', sc);
        tl.from(cards, { opacity: 0, y: 8, duration: .3, stagger: .06, ease: 'power3.out' }, .35);
      }
    }

    /* S5 — grounded AI funnel */
    if (sc.id === 's5' && step === 3) {
      const stage = sc.querySelector('.fn-stage');
      const cols = $$('.fn-col', sc);
      const chips = $$('.fn-chip', sc);
      const rails = $$('.fn-flow-rail', sc);
      const orch = sc.querySelector('.fn-orch-shell');
      const orchGlow = sc.querySelector('.fn-orch-glow');
      const outs = $$('.fn-out', sc);

      if (stage) tl.call(() => stage.classList.remove('live'), null, 0);
      tl.from(cols, { opacity: 0, y: 18, duration: .45, stagger: .08, ease: 'power3.out' }, .05);
      tl.to(chips, { opacity: 1, y: 0, duration: .35, stagger: .05, ease: 'power3.out' }, .2);
      tl.from(rails, { opacity: 0, scaleX: .2, duration: .45, stagger: .04, ease: 'power3.out', transformOrigin: 'center center' }, .5);
      if (orch) tl.from(orch, { scale: .92, opacity: 0, duration: .55, ease: 'back.out(1.3)' }, .58);
      if (orchGlow) tl.to(orchGlow, { opacity: 1, duration: .35 }, .8);
      tl.to(outs, { opacity: 1, y: 0, duration: .45, stagger: .08, ease: 'back.out(1.2)' }, .95);
      if (stage) tl.call(() => stage.classList.add('live'), null, .9);
    }

    /* S6 — branch cards entrance */
    if (sc.id === 's6' && step === 3) {
      const qk = sc.querySelector('.br.qk');
      if (qk) tl.from(qk, { x: -20, opacity: 0, duration: .5, ease: 'power3.out' }, .1);
    }

    /* S7 — revenue lane cards + confidence bars */
    if (sc.id === 's7' && step === 3) {
      const cards = $$('.opp-rev', sc);
      tl.from(cards, { opacity: 0, y: 14, duration: .4, stagger: .06, ease: 'power3.out' }, .1);
      setTimeout(() => {
        $$('.opp-rev [data-conf]', sc).forEach(bar => {
          gsap.to(bar, { width: bar.dataset.conf + '%', duration: 1, ease: 'power3.out' });
        });
      }, 500);
    }

    /* S7 — satisfaction lane card */
    if (sc.id === 's7' && step === 4) {
      const sat = sc.querySelector('.opp-sat');
      if (sat) tl.from(sat, { opacity: 0, x: -20, duration: .5, ease: 'power3.out' }, .1);
      setTimeout(() => {
        $$('.opp-sat [data-conf]', sc).forEach(bar => {
          gsap.to(bar, { width: bar.dataset.conf + '%', duration: 1, ease: 'power3.out' });
        });
      }, 400);
    }

    /* S7 — win-win card */
    if (sc.id === 's7' && step === 5) {
      const ww = sc.querySelector('.winwin');
      if (ww) tl.from(ww, { scale: .9, opacity: 0, duration: .5, ease: 'back.out(1.3)' }, .1);
    }

    /* S9 — keywords + underlines */
    if (sc.id === 's8' && step === 2) {
      const kws = $$('[data-kw]', sc), dots = $$('.kw-d', sc);
      kws.forEach((kw, i) => {
        tl.from(kw, { opacity: 0, y: 18, duration: .45, ease: 'power3.out' }, .1 + i * .2);
        const l = kw.querySelector('.kl');
        if (l) tl.to(l, { width: '100%', duration: .5, ease: 'power3.out' }, .35 + i * .2);
      });
      tl.from(dots, { opacity: 0, scale: 0, duration: .2, stagger: .08, ease: 'back.out(2)' }, .25);
    }

    /* S9 — mini dashboard */
    if (sc.id === 's8' && step === 3) {
      const mini = sc.querySelector('[data-step="3"] > div');
      if (mini) tl.from(mini, { scale: .94, opacity: 0, duration: .55, ease: 'power3.out' }, .1);
    }
  }

  /* ---- Go back ---- */
  function goBack() {
    if (step > 0) {
      // Hide current step elements, then decrement
      const els = sSteps[cur][step];
      if (els && els.length) {
        els.forEach(el => gsap.to(el, { opacity: 0, y: 14, duration: .3, ease: 'power3.in' }));
      }
      step--;
      syncStep();
      uSD();
    } else if (cur > 0) {
      // Go to previous scene — fully revealed
      const prevIdx = cur - 1;
      const next = scenes[prevIdx];
      const prev = scenes[cur];

      gsap.killTweensOf(prev.querySelectorAll('*'));
      gsap.to(prev, {
        opacity: 0, x: 40, duration: .4, ease: 'power3.inOut',
        onComplete: () => { prev.classList.remove('active'); gsap.set(prev, { x: 0 }); }
      });

      // Show all step elements immediately (fully revealed)
      next.querySelectorAll('[data-step]').forEach(el => {
        gsap.set(el, { opacity: 1, y: 0 });
      });
      // Also reveal confidence bars that were animated
      next.querySelectorAll('[data-conf]').forEach(bar => {
        bar.style.width = bar.dataset.conf + '%';
      });

      cur = prevIdx;
      step = mxStep[cur];
      resetSlideTimer();

      next.classList.add('active');
      gsap.fromTo(next,
        { opacity: 0, x: -40 },
        { opacity: 1, x: 0, duration: .5, ease: 'power3.out', delay: .1 }
      );

      uP(); bSD(); syncStep();
    }
  }

  /* ========================================================
     AUTOPLAY
     ======================================================== */
  const syncCh = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('magenta-sync') : null;
  function syncStep() { if (syncCh) syncCh.postMessage({ type: 'step', scene: scenes[cur].id, step: step }); }

  /* ---- Listen for commands from teleprompter ---- */
  if (syncCh) {
    syncCh.onmessage = function(e) {
      if (e.data && e.data.type === 'advance') {
        if (!timerRunning) { startTimer(); } else { resumeTimer(); }
        advanceStep();
      }
      if (e.data && e.data.type === 'back') goBack();
      if (e.data && e.data.type === 'teleprompter-ready') {
        syncCh.postMessage({ type: 'deck-ready' });
      }
    };
  }

  function toggleA() { playing ? pauseA() : startA(); }
  function startA() {
    playing = true;
    ip.style.display = 'none'; iq.style.display = 'block';
    al.textContent = 'Pause'; ba.classList.add('on');
    if (totalElapsed === 0 && !timerRunning) startTimer(); else resumeTimer();
    if (syncCh) syncCh.postMessage({ type: 'play' });
    schedN();
  }
  function pauseA() {
    playing = false;
    ip.style.display = 'block'; iq.style.display = 'none';
    al.textContent = 'Auto'; ba.classList.remove('on');
    clearTimeout(autoT);
    pauseTimer();
    if (syncCh) syncCh.postMessage({ type: 'pause' });
  }
  function getAutoDelay() {
    const delays = AUTO_DELAY_MAP[scenes[cur].id];
    if (!delays || typeof delays[step] !== 'number') return DEFAULT_AUTO_DELAY;
    return Math.max(MIN_AUTO_DELAY, delays[step]);
  }
  function schedN() { clearTimeout(autoT); autoT = setTimeout(() => advanceStep(), getAutoDelay()); }

  /* ========================================================
     EVENT LISTENERS
     ======================================================== */
  bn.addEventListener('click', advanceStep);
  bp.addEventListener('click', goBack);
  ba.addEventListener('click', toggleA);

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); advanceStep(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goBack(); }
    if (e.key === ' ') { e.preventDefault(); toggleA(); }
  });

  document.getElementById('deck').addEventListener('click', e => {
    if (e.target.closest('#nav') || e.target.closest('button') || e.target.closest('a')) return;
    advanceStep();
  });

  /* ========================================================
     INIT
     ======================================================== */
  bP();
  loader();

})();
