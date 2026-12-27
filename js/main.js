(() => {
  const { assets: ASSETS, cases: CASES, email: CONTACT_EMAIL } = window.PORTFOLIO_DATA;

  const root = document.documentElement;
  const stage = document.querySelector('.stage');
  const stageBg = document.querySelector('.stage-bg');
  const frame = document.querySelector('.frame');
  const plateWrap = document.querySelector('.plate-wrap');
  const plateSoft = document.querySelector('.plate-soft');
  const plate = document.querySelector('.plate');
  const plateBlur = document.querySelector('.plate-blur');
  const wm = document.querySelector('svg.wm');
  const cut = document.querySelector('.cut');
  const badge = document.querySelector('.frame > .badge');
  const scriptEl = document.querySelector('.frame > .script');
  const caseplateWrap = document.querySelector('.caseplate-wrap');
  const caseplate = document.querySelector('.caseplate');
  const caseplateBlur = document.querySelector('.caseplate-blur');
  const screen = document.querySelector('.screen');
  const flash = document.querySelector('.screen .flash');
  const screenHit = document.querySelector('.screen-hit');
  const caseViews = Array.from(document.querySelectorAll('.screen .case-view'));

  const tags = Array.from(document.querySelectorAll('.tag'));
  const t1 = document.querySelector('.t1');
  const t2 = document.querySelector('.t2');
  const t3 = document.querySelector('.t3');
  const t4 = document.querySelector('.t4');
  const logo = document.querySelector('.logo');
  const hint = document.querySelector('.hint');

  const mWm = document.querySelector('.m-wm');
  const mScript = document.querySelector('.m-script');
  const mBadgeWrap = document.querySelector('.m-badge');

  const ticket = document.querySelector('.ticket');
  const ticketTitle = ticket.querySelector('h2');
  const ticketRows = Array.from(ticket.querySelectorAll('.rows > div'));
  const desc = document.querySelector('.desc');
  const descKey = desc.querySelector('.k');
  const descText = desc.querySelector('p');
  const descNum = desc.querySelector('.num');
  const repoLink = desc.querySelector('.repo-link');
  const prevBtn = document.querySelector('.nav-case.prev');
  const nextBtn = document.querySelector('.nav-case.next');

  const aboutModal = document.querySelector('.about-modal');
  const aboutClose = aboutModal.querySelector('.about-close');
  const aboutProjectsBtn = document.getElementById('aboutProjectsBtn');
  const aboutContactBtn = document.getElementById('aboutContactBtn');

  const contactModal = document.querySelector('.contact-modal');
  const contactClose = contactModal.querySelector('.contact-close');
  const contactTitle = contactModal.querySelector('#contactModalTitle');
  const copyEmailBtn = document.getElementById('copyEmailBtn');

  // Set card photo background from portrait asset and clone badge for mobile
  const cardPh = badge.querySelector('.ph');
  cardPh.style.backgroundImage = `url("${ASSETS.badgePhoto}")`;

  const mBadge = badge.cloneNode(true);
  mBadge.classList.remove('pre');
  mBadgeWrap.appendChild(mBadge);

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const LOW_SPEC = Boolean(
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (conn && (conn.saveData || /2g/.test(conn.effectiveType || '')))
  );
  if (LOW_SPEC) document.body.classList.add('low-spec');

  let mode = 'hero';
  let cur = 0;
  let busy = false;
  let isMobile = window.innerWidth <= 820;
  let txGen = 0;
  let transitionTarget = null;
  let activeTransitionAnims = [];
  let blurReadyPromise = null;
  let blurReady = false;
  let swayAnim = null;
  let mSwayAnim = null;
  let wheelLock = 0;
  let touchY = null;
  let activeModal = null;
  let lastFocusedEl = null;
  let copyTimer = null;

  function trackAnim(anim) {
    if (anim) activeTransitionAnims.push(anim);
    return anim;
  }

  function cancelActiveAnims() {
    for (let i = 0; i < activeTransitionAnims.length; i++) {
      activeTransitionAnims[i].cancel();
    }
    activeTransitionAnims.length = 0;
  }

  function cancelElementAnims(els) {
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!el) continue;
      const anims = el.getAnimations();
      for (let j = 0; j < anims.length; j++) {
        anims[j].cancel();
      }
    }
  }

  async function ensureDecoded(img) {
    if (!img) return false;
    if (!img.complete) {
      await new Promise(res => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      });
    }
    if (typeof img.decode === 'function') {
      await img.decode().catch(() => {});
    }
    return img.complete && img.naturalWidth > 0;
  }

  function drawPreBlur(canvas, img, width, height, targetFilter) {
    if (!canvas || !img || !img.complete || img.naturalWidth <= 0) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    let filterSupported = false;
    if ('filter' in ctx) {
      ctx.filter = targetFilter;
      filterSupported = ctx.filter === targetFilter;
    }
    if (!filterSupported) {
      canvas.classList.add('css-blur-fallback');
    } else {
      canvas.classList.remove('css-blur-fallback');
    }

    ctx.drawImage(img, 0, 0, width, height);
    if (filterSupported) {
      ctx.filter = 'none';
    }
  }

  function warmAssetsAndBlur() {
    if (blurReadyPromise) return blurReadyPromise;
    blurReadyPromise = (async () => {
      const [plateOk, , caseplateOk] = await Promise.all([
        ensureDecoded(plate),
        ensureDecoded(cut),
        ensureDecoded(caseplate),
        plateSoft ? ensureDecoded(plateSoft) : Promise.resolve(false)
      ]);
      if (!LOW_SPEC && !RM) {
        if (plateOk) drawPreBlur(plateBlur, plate, 480, 322, 'blur(1.8px)');
        if (caseplateOk) drawPreBlur(caseplateBlur, caseplate, 480, 319, 'blur(2.0px)');
      }
      blurReady = true;
    })();
    return blurReadyPromise;
  }

  function scheduleWarmup() {
    if (blurReadyPromise) return;
    const startWarmup = () => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => { warmAssetsAndBlur(); }, { timeout: 600 });
      } else {
        setTimeout(() => { warmAssetsAndBlur(); }, 0);
      }
    };
    setTimeout(startWarmup, RM ? 50 : 850);
  }

  function showCaseView(i) {
    caseViews.forEach((view, idx) => {
      const active = idx === i;
      view.style.opacity = active ? '1' : '0';
      view.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
  }

  function updateViewportVars() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    isMobile = W <= 820;
    const n = isMobile ? W / 430 : Math.min(W / 1440, H / 900);
    root.style.setProperty('--n', n + 'px');

    frame.classList.toggle('m-fade', isMobile);
    frame.classList.toggle('d-fade', !isMobile);

    if (isMobile) {
      const mbW = mBadgeWrap.offsetWidth || 0.27 * W;
      root.style.setProperty('--mbs', String(mbW / 582));
      root.style.setProperty('--th', (ticket.offsetHeight || 182) + 'px');
    }
  }

  function measureMobileCaseDims() {
    const ticketHeight = ticket.offsetHeight || 182;
    const descHeight = desc.offsetHeight || 60;
    root.style.setProperty('--th', ticketHeight + 'px');
    return { ticketHeight, descHeight };
  }

  function pose(m, dims) {
    const W = window.innerWidth;
    const H = window.innerHeight;

    if (W <= 820) {
      if (m === 'hero') {
        const s = Math.min(W / 650, 0.62 * H / 810);
        return { s, x: W / 2 - 805 * s, y: H - 790 * s };
      }
      const navH = 0.022 * H + 42 + 22;
      const ticketHeight = (dims && dims.ticketHeight) || ticket.offsetHeight || 182;
      const descHeight = (dims && dims.descHeight) || desc.offsetHeight || 60;
      const uiBottom = 62 + ticketHeight + 18 + Math.max(60, descHeight) + 14;
      const s = Math.min((W - 28) / 905, Math.max(0.2, (H - navH - uiBottom) / (762 - 95)));
      return { s, x: W / 2 - 720 * s, y: H - navH - 762 * s };
    }

    const cover = Math.max(W / 1440, H / 810);
    const u = Math.min(W / 1440, H / 900);
    if (m === 'hero') {
      const s = cover;
      return { s, x: (W - 1440 * s) / 2, y: 0 };
    }
    const top = 66 * u;
    const fit = (H - top - 28 * u) / (762 - 79);
    let s, y;
    if (fit >= cover) {
      s = cover;
      y = Math.min(0, Math.max(H - 810 * s, top - 79 * s));
    } else {
      s = fit;
      y = top - 79 * fit;
    }
    return { s, x: (W - 1440 * s) / 2, y };
  }

  function placeTransformString(p) {
    return `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) scale(${p.s})`;
  }

  function fitHero(p) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const vl = Math.max(0, -p.x / p.s);
    const vr = Math.min(1440, (W - p.x) / p.s);
    const pad = 18 / p.s;

    wm.style.left = (vl + 0.6 * pad) + 'px';
    wm.style.width = (vr - vl - 1.2 * pad) + 'px';

    const vb = Math.min(810, (H - p.y) / p.s);
    badge.style.left = Math.min(986, vr - pad - 417) + 'px';
    badge.style.top = Math.min(-185, vb - 44 / p.s - 960) + 'px';

    scriptEl.style.left = (vl + pad + 76) + 'px';
  }

  function place(m, opts = {}) {
    const { applyTransform = true, dims = null } = opts;

    frame.classList.toggle('m-case', m === 'case');
    stage.classList.toggle('m-case', m === 'case');

    const p = pose(m, dims);
    const tf = placeTransformString(p);
    if (applyTransform) {
      frame.style.transform = tf;
    }
    if (m === 'hero' && !isMobile) {
      fitHero(p);
    }
    return tf;
  }

  function startSway() {
    if (RM || mode !== 'hero' || busy) return;
    stopSway();
    swayAnim = badge.animate(
      [{ transform: 'rotate(-1.4deg)' }, { transform: 'rotate(1.4deg)' }],
      { duration: 3200, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }
    );
    mSwayAnim = mBadge.animate(
      [{ transform: 'rotate(-1.4deg)' }, { transform: 'rotate(1.4deg)' }],
      { duration: 3200, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }
    );
  }

  function stopSway() {
    if (swayAnim) { swayAnim.cancel(); swayAnim = null; }
    if (mSwayAnim) { mSwayAnim.cancel(); mSwayAnim = null; }
  }

  function swingBadge(target) {
    if (RM || mode !== 'hero' || busy) return;
    target.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(4.5deg)' },
        { transform: 'rotate(-3.2deg)' },
        { transform: 'rotate(1.6deg)' },
        { transform: 'rotate(0deg)' }
      ],
      { duration: 1400, easing: 'cubic-bezier(.25,.6,.3,1)', composite: 'add' }
    );
  }

  badge.querySelector('.hit').addEventListener('pointerenter', () => swingBadge(badge));
  badge.querySelector('.hit').addEventListener('click', () => swingBadge(badge));
  mBadge.querySelector('.hit').addEventListener('pointerenter', () => swingBadge(mBadge));
  mBadge.querySelector('.hit').addEventListener('click', () => swingBadge(mBadge));

  function clearPre() {
    root.dataset.in = '1';
    document.querySelectorAll('.pre').forEach(el => el.classList.remove('pre'));
  }

  function runEntrance() {
    if (root.dataset.in || busy || mode !== 'hero') return;
    root.dataset.in = '1';

    if (RM) {
      clearPre();
      scheduleWarmup();
      return;
    }

    const ease = 'cubic-bezier(.2,.8,.2,1)';

    tags.forEach((el, idx) => {
      const a = el.animate(
        [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 520, delay: 80 + idx * 60, easing: ease, fill: 'both' }
      );
      a.onfinish = () => { el.classList.remove('pre'); a.cancel(); };
    });

    const aWm = wm.animate(
      [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 700, delay: 120, easing: ease, fill: 'both' }
    );
    aWm.onfinish = () => { wm.classList.remove('pre'); aWm.cancel(); };

    const aMWm = mWm.animate(
      [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 700, delay: 120, easing: ease, fill: 'both' }
    );
    aMWm.onfinish = () => { mWm.classList.remove('pre'); aMWm.cancel(); };

    const aScript = scriptEl.animate(
      [
        { opacity: 0, transform: 'rotate(-8deg) translateY(16px) scale(.94)' },
        { opacity: 1, transform: 'rotate(-8deg) translateY(0) scale(1)' }
      ],
      { duration: 620, delay: 280, easing: ease, fill: 'both' }
    );
    aScript.onfinish = () => { scriptEl.classList.remove('pre'); aScript.cancel(); };

    const aMScript = mScript.animate(
      [
        { opacity: 0, transform: 'rotate(-7deg) translateY(14px) scale(.94)' },
        { opacity: 1, transform: 'rotate(-7deg) translateY(0) scale(1)' }
      ],
      { duration: 620, delay: 280, easing: ease, fill: 'both' }
    );
    aMScript.onfinish = () => { mScript.classList.remove('pre'); aMScript.cancel(); };

    const aBadge = badge.animate(
      [
        { opacity: 0, transform: 'translateY(-120px) rotate(4deg)' },
        { opacity: 1, transform: 'translateY(0) rotate(-1.4deg)' }
      ],
      { duration: 820, delay: 220, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
    );
    aBadge.onfinish = () => {
      badge.classList.remove('pre');
      aBadge.cancel();
      startSway();
    };

    const aMBadge = mBadgeWrap.animate(
      [
        { opacity: 0, transform: 'translateY(-80px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 820, delay: 220, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
    );
    aMBadge.onfinish = () => { mBadgeWrap.classList.remove('pre'); aMBadge.cancel(); };

    const aHint = hint.animate(
      [{ opacity: 0 }, { opacity: .85 }],
      { duration: 600, delay: 500, easing: ease, fill: 'both' }
    );
    aHint.onfinish = () => { hint.classList.remove('pre'); aHint.cancel(); };

    scheduleWarmup();
  }

  function heroOut() {
    stopSway();
    const els = [wm, mWm, scriptEl, mScript, badge, mBadgeWrap];
    if (RM) {
      cancelElementAnims(els);
      els.forEach(el => {
        el.style.opacity = '0';
      });
      return [];
    }
    const startOp = els.map(el => Math.min(1, parseFloat(getComputedStyle(el).opacity) || 0));
    cancelElementAnims(els);
    const opts = { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' };
    return [
      wm.animate([{ opacity: startOp[0], transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-28px)' }], opts),
      mWm.animate([{ opacity: startOp[1], transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-20px)' }], opts),
      scriptEl.animate(
        [{ opacity: startOp[2], transform: 'rotate(-8deg) translateY(0)' }, { opacity: 0, transform: 'rotate(-8deg) translateY(-20px)' }],
        opts
      ),
      mScript.animate(
        [{ opacity: startOp[3], transform: 'rotate(-7deg) translateY(0)' }, { opacity: 0, transform: 'rotate(-7deg) translateY(-16px)' }],
        opts
      ),
      badge.animate([{ opacity: startOp[4], transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-90px)' }], opts),
      mBadgeWrap.animate([{ opacity: startOp[5], transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-70px)' }], opts)
    ];
  }

  function heroIn(opts = {}) {
    const baseDelay = opts.delay || 0;
    const els = [wm, mWm, scriptEl, mScript, badge, mBadgeWrap];
    cancelElementAnims(els);
    if (RM) {
      els.forEach(el => {
        el.style.opacity = '1';
      });
      return [];
    }
    const ease = 'cubic-bezier(.2,.8,.2,1)';
    return [
      wm.animate(
        [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 620, delay: baseDelay, easing: ease, fill: 'both' }
      ),
      mWm.animate(
        [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 620, delay: baseDelay, easing: ease, fill: 'both' }
      ),
      scriptEl.animate(
        [{ opacity: 0, transform: 'rotate(-8deg) translateY(-14px)' }, { opacity: 1, transform: 'rotate(-8deg) translateY(0)' }],
        { duration: 580, delay: baseDelay + 80, easing: ease, fill: 'both' }
      ),
      mScript.animate(
        [{ opacity: 0, transform: 'rotate(-7deg) translateY(-12px)' }, { opacity: 1, transform: 'rotate(-7deg) translateY(0)' }],
        { duration: 580, delay: baseDelay + 80, easing: ease, fill: 'both' }
      ),
      badge.animate(
        [{ opacity: 0, transform: 'translateY(-90px) rotate(3deg)' }, { opacity: 1, transform: 'translateY(0) rotate(-1.4deg)' }],
        { duration: 720, delay: baseDelay + 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
      ),
      mBadgeWrap.animate(
        [{ opacity: 0, transform: 'translateY(-70px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 720, delay: baseDelay + 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }
      )
    ];
  }

  function fillCase(i, skipPlace = false) {
    const c = CASES[i];
    ticketTitle.textContent = c.title;
    ticketRows.forEach((el, idx) => {
      el.textContent = c.rows[idx] || '';
    });
    descKey.textContent = c.key;
    descText.textContent = c.text;
    descNum.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(CASES.length).padStart(2, '0');
    repoLink.href = c.repo;
    prevBtn.classList.toggle('dim', i === 0);

    if (!skipPlace && isMobile && mode === 'case') {
      const dims = measureMobileCaseDims();
      place('case', { dims });
    }
  }

  function caseIn(i, first) {
    const descParts = [descKey, descText, descNum, repoLink];
    cancelElementAnims([ticket, ...descParts]);
    if (RM) {
      ticket.style.opacity = '1';
      descParts.forEach(el => {
        el.style.opacity = '1';
      });
      return [];
    }
    const ease = 'cubic-bezier(.2,.8,.2,1)';
    const delayBase = first ? 120 : 40;
    const anims = [
      ticket.animate(
        [
          { opacity: 0, transform: 'translateY(-18px) rotate(-1.5deg)' },
          { opacity: 1, transform: 'translateY(0) rotate(0deg)' }
        ],
        { duration: 520, delay: delayBase, easing: ease, fill: 'both' }
      )
    ];
    descParts.forEach((el, idx) => {
      anims.push(
        el.animate(
          [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 460, delay: delayBase + 70 + idx * 55, easing: ease, fill: 'both' }
        )
      );
    });
    return anims;
  }

  function caseOut() {
    const descParts = [descKey, descText, descNum, repoLink];
    cancelElementAnims([ticket, ...descParts]);
    if (RM) {
      ticket.style.opacity = '0';
      descParts.forEach(el => { el.style.opacity = '0'; });
      return [];
    }
    const opts = { duration: 220, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' };
    const anims = [
      ticket.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-14px)' }], opts)
    ];
    descParts.forEach(el => {
      anims.push(
        el.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(8px)' }], opts)
      );
    });
    return anims;
  }

  function pulseFlash(peak, duration) {
    if (RM) return null;
    cancelElementAnims([flash]);
    return flash.animate(
      [{ opacity: 0 }, { opacity: peak, offset: 0.25 }, { opacity: 0 }],
      { duration, easing: 'ease-out' }
    );
  }

  function arriveCase() {
    mode = 'case';
    cur = 0;
    document.body.classList.add('is-case');
    screen.style.opacity = '1';

    const anims = [];
    const aFlash = pulseFlash(0.55, 600);
    if (aFlash) anims.push(trackAnim(aFlash));

    showCaseView(0);
    if (!RM) {
      cancelElementAnims([caseViews[0]]);
      anims.push(
        trackAnim(
          caseViews[0].animate(
            [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }],
            { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
          )
        )
      );
    }

    caseIn(0, true).forEach(a => anims.push(trackAnim(a)));

    if (RM) {
      busy = false;
      transitionTarget = null;
      document.body.classList.remove('busy');
    }

    return anims;
  }

  async function toCase() {
    if (busy || mode === 'case') return;
    busy = true;
    transitionTarget = 'case';
    document.body.classList.add('busy');
    stopSway();
    const gen = ++txGen;

    if (RM) {
      cancelActiveAnims();
      heroOut();
      clearPre();
      plateWrap.style.opacity = '0';
      if (plateBlur) plateBlur.style.opacity = '0';
      cut.style.opacity = '0';
      caseplateWrap.style.opacity = '1';
      if (caseplateBlur) caseplateBlur.style.opacity = '0';
      fillCase(0, true);
      const dims = isMobile ? measureMobileCaseDims() : null;
      place('case', { dims });
      arriveCase();
      return;
    }

    if (!blurReady) {
      await warmAssetsAndBlur();
      if (gen !== txGen) return;
    }

    cancelActiveAnims();

    // Read-then-write batch at t = 0
    fillCase(0, true);
    const dims = isMobile ? measureMobileCaseDims() : null;
    const fromTf = frame.style.transform || placeTransformString(pose(mode));
    const toTf = place('case', { applyTransform: false, dims });

    // 1. Hero UI exit (0..380ms)
    heroOut().forEach(trackAnim);
    clearPre();

    // 2. Frame glide & mobile stage background (delay: 240ms)
    const glideMs = LOW_SPEC ? 850 : 1450;
    cancelElementAnims([frame, stageBg, plateWrap, plate, plateBlur, cut, caseplateWrap, caseplateBlur]);

    const aFrame = trackAnim(
      frame.animate(
        [{ transform: fromTf }, { transform: toTf }],
        { delay: 240, duration: glideMs, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }
      )
    );

    if (isMobile && stageBg) {
      trackAnim(
        stageBg.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { delay: 240, duration: glideMs, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }
        )
      );
    }

    // 3. Plate zoom/crossfade, Cut zoom & Caseplate 3D swing
    let aCasePlate;
    if (LOW_SPEC) {
      const dur = 680;
      trackAnim(
        plateWrap.animate(
          [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.12)' }],
          { delay: 240, duration: dur, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        )
      );
      if (!isMobile) {
        trackAnim(
          plate.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { delay: 240, duration: 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
          )
        );
      }
      trackAnim(
        cut.animate(
          [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.16)' }],
          { delay: 240 + 40, duration: dur, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        )
      );
      aCasePlate = trackAnim(
        caseplateWrap.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { delay: 240 + 200, duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
        )
      );
    } else {
      trackAnim(
        plateWrap.animate(
          [
            { opacity: 1, transform: 'translate(0px, 0px) scale(1)' },
            { opacity: 0.72, transform: 'translate(-120px, -38px) scale(1.65)', offset: 0.5 },
            { opacity: 0, transform: 'translate(-220px, -68px) scale(2.25)' }
          ],
          { delay: 240, duration: 1020, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
        )
      );
      if (!isMobile) {
        trackAnim(
          plate.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { delay: 240, duration: 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
          )
        );
      }
      if (plateBlur) {
        trackAnim(
          plateBlur.animate(
            [{ opacity: 0 }, { opacity: 0.85, offset: 0.5 }, { opacity: 1 }],
            { delay: 240, duration: 1020, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both' }
          )
        );
      }
      trackAnim(
        cut.animate(
          [
            { opacity: 1, transform: 'translate(0px, 0px) scale(1)' },
            { opacity: 0.96, transform: 'translate(-125px, -40px) scale(1.7)', offset: 0.48 },
            { opacity: 0, transform: 'translate(-230px, -72px) scale(2.35)' }
          ],
          { delay: 240, duration: 1050, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }
        )
      );
      aCasePlate = trackAnim(
        caseplateWrap.animate(
          [
            { opacity: 0, transform: 'perspective(1400px) translate(56px, 24px) scale(0.48) rotateY(-46deg) rotateX(9deg) rotateZ(-3deg)' },
            { opacity: 0.92, transform: 'perspective(1400px) translate(12px, 6px) scale(0.84) rotateY(-14deg) rotateX(2.5deg) rotateZ(-0.8deg)', offset: 0.52 },
            { opacity: 1, transform: 'perspective(1400px) translate(0px, 0px) scale(1) rotateY(0deg) rotateX(0deg) rotateZ(0deg)' }
          ],
          { delay: 240 + 460, duration: 920, easing: 'cubic-bezier(.22,.85,.25,1)', fill: 'both' }
        )
      );
    }

    await aCasePlate.finished.catch(() => {});
    if (gen !== txGen) return;

    const arriveAnims = arriveCase();

    await Promise.all([
      aFrame.finished.catch(() => {}),
      ...arriveAnims.map(a => a.finished.catch(() => {}))
    ]);
    if (gen !== txGen) return;

    frame.style.transform = toTf;
    if (isMobile && stageBg) stageBg.style.opacity = '';
    plateWrap.style.opacity = '0';
    plateWrap.style.transform = '';
    plate.style.opacity = isMobile ? '1' : '0';
    if (plateBlur) plateBlur.style.opacity = '0';
    cut.style.opacity = '0';
    cut.style.transform = '';
    caseplateWrap.style.opacity = '1';
    caseplateWrap.style.transform = '';
    if (caseplateBlur) caseplateBlur.style.opacity = '0';
    [wm, mWm, scriptEl, mScript, badge, mBadgeWrap].forEach(el => { el.style.opacity = '0'; });
    ticket.style.opacity = '1';
    [descKey, descText, descNum, repoLink].forEach(el => { el.style.opacity = '1'; });
    caseViews[0].style.opacity = '1';

    cancelActiveAnims();
    busy = false;
    transitionTarget = null;
    document.body.classList.remove('busy');
  }

  function swapTo(n) {
    if (busy || mode !== 'case' || n === cur) return;
    busy = true;
    transitionTarget = 'swap';
    document.body.classList.add('busy');
    const gen = ++txGen;
    cancelActiveAnims();

    const old = cur;
    cur = n;
    caseOut().forEach(trackAnim);

    const finishSwap = () => {
      if (gen !== txGen) return;
      cancelElementAnims([caseViews[old], caseViews[n]]);
      caseViews[old].style.opacity = '0';

      const settleAnims = [];
      const aFlash = pulseFlash(0.35, 420);
      if (aFlash) settleAnims.push(trackAnim(aFlash));

      fillCase(n);
      showCaseView(n);
      if (!RM) {
        settleAnims.push(
          trackAnim(
            caseViews[n].animate(
              [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'scale(1)' }],
              { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
            )
          )
        );
      }
      caseIn(n, false).forEach(a => settleAnims.push(trackAnim(a)));

      if (RM || settleAnims.length === 0) {
        cancelActiveAnims();
        busy = false;
        transitionTarget = null;
        document.body.classList.remove('busy');
        return;
      }

      Promise.all(settleAnims.map(a => a.finished.catch(() => {}))).then(() => {
        if (gen !== txGen) return;
        caseViews[n].style.opacity = '1';
        ticket.style.opacity = '1';
        [descKey, descText, descNum, repoLink].forEach(el => { el.style.opacity = '1'; });
        cancelActiveAnims();
        busy = false;
        transitionTarget = null;
        document.body.classList.remove('busy');
      });
    };

    if (RM) {
      finishSwap();
      return;
    }

    cancelElementAnims([caseViews[old], caseViews[n]]);
    const aFadeOut = trackAnim(
      caseViews[old].animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' })
    );
    aFadeOut.finished.catch(() => {}).then(finishSwap);
  }

  async function toHero() {
    if (busy || mode !== 'case') return;
    busy = true;
    transitionTarget = 'hero';
    mode = 'hero';
    document.body.classList.add('busy');
    document.body.classList.remove('is-case');
    const gen = ++txGen;

    if (RM) {
      cancelActiveAnims();
      cancelElementAnims([
        frame, stageBg, plateWrap, plate, plateBlur, cut, caseplateWrap, caseplateBlur,
        screen, flash, ...caseViews
      ]);
      caseOut();
      showCaseView(cur);
      screen.style.opacity = '0';
      plateWrap.style.opacity = '1';
      plate.style.opacity = '1';
      if (plateBlur) plateBlur.style.opacity = '0';
      cut.style.opacity = '1';
      caseplateWrap.style.opacity = '0';
      if (caseplateBlur) caseplateBlur.style.opacity = '0';
      place('hero');
      heroIn();
      busy = false;
      transitionTarget = null;
      document.body.classList.remove('busy');
      return;
    }

    if (!blurReady) {
      await warmAssetsAndBlur();
      if (gen !== txGen) return;
    }

    cancelActiveAnims();
    cancelElementAnims([
      frame, stageBg, plateWrap, plate, plateBlur, cut, caseplateWrap, caseplateBlur,
      screen, flash, wm, mWm, scriptEl, mScript, badge, mBadgeWrap, ...caseViews
    ]);
    showCaseView(cur);

    const fromTf = frame.style.transform || placeTransformString(pose('case'));
    const heroTf = place('hero', { applyTransform: false });
    const heroGlideMs = LOW_SPEC ? 650 : 900;

    caseOut().forEach(trackAnim);

    trackAnim(screen.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));

    trackAnim(
      frame.animate(
        [{ transform: fromTf }, { transform: heroTf }],
        { duration: heroGlideMs, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }
      )
    );

    if (isMobile && stageBg) {
      trackAnim(
        stageBg.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: heroGlideMs, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }
        )
      );
    }

    trackAnim(
      cut.animate(
        LOW_SPEC
          ? [{ opacity: 0, transform: 'scale(1.08)' }, { opacity: 1, transform: 'scale(1)' }]
          : [{ opacity: 0, transform: 'translate(-140px, -44px) scale(1.65)' }, { opacity: 1, transform: 'translate(0px, 0px) scale(1)' }],
        { duration: LOW_SPEC ? 600 : 860, delay: 110, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      )
    );

    trackAnim(
      caseplateWrap.animate(
        LOW_SPEC
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { opacity: 1, transform: 'perspective(1400px) translate(0px, 0px) scale(1) rotateY(0deg)' },
              { opacity: 0, transform: 'perspective(1400px) translate(36px, 16px) scale(0.62) rotateY(-32deg)' }
            ],
        { duration: LOW_SPEC ? 550 : 760, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
      )
    );

    if (!LOW_SPEC && caseplateBlur) {
      trackAnim(
        caseplateBlur.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 760, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        )
      );
    }

    trackAnim(
      plateWrap.animate(
        LOW_SPEC
          ? [{ transform: 'scale(1.06)', opacity: 0.7 }, { transform: 'scale(1)', opacity: 1 }]
          : [{ transform: 'translate(-130px, -40px) scale(1.55)', opacity: 0.45 }, { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }],
        { duration: heroGlideMs, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
      )
    );

    if (!isMobile) {
      trackAnim(
        plate.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { delay: LOW_SPEC ? 270 : 520, duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
        )
      );
    }

    if (!LOW_SPEC && plateBlur) {
      trackAnim(
        plateBlur.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
        )
      );
    }

    heroIn({ delay: 250 }).forEach(trackAnim);

    await Promise.all(activeTransitionAnims.map(a => a.finished.catch(() => {})));
    if (gen !== txGen) return;

    frame.style.transform = heroTf;
    if (isMobile && stageBg) stageBg.style.opacity = '';
    plateWrap.style.opacity = '1';
    plateWrap.style.transform = '';
    plate.style.opacity = '1';
    if (plateBlur) plateBlur.style.opacity = '0';
    cut.style.opacity = '1';
    cut.style.transform = '';
    caseplateWrap.style.opacity = '0';
    caseplateWrap.style.transform = '';
    if (caseplateBlur) caseplateBlur.style.opacity = '0';
    screen.style.opacity = '0';
    [wm, mWm, scriptEl, mScript, badge, mBadgeWrap].forEach(el => { el.style.opacity = '1'; });
    ticket.style.opacity = '0';
    [descKey, descText, descNum, repoLink].forEach(el => { el.style.opacity = '0'; });

    cancelActiveAnims();
    busy = false;
    transitionTarget = null;
    document.body.classList.remove('busy');
    startSway();
  }

  function snapToSettledState(targetMode) {
    const isCase = targetMode === 'case';
    mode = isCase ? 'case' : 'hero';
    document.body.classList.toggle('is-case', isCase);

    cancelActiveAnims();
    cancelElementAnims([
      frame, stageBg, plateWrap, plate, plateBlur, cut, caseplateWrap, caseplateBlur,
      screen, flash, wm, mWm, scriptEl, mScript, badge, mBadgeWrap,
      ticket, descKey, descText, descNum, repoLink, ...caseViews
    ]);
    clearPre();

    updateViewportVars();

    if (isCase) {
      fillCase(cur, true);
      const dims = isMobile ? measureMobileCaseDims() : null;
      place('case', { dims });

      plateWrap.style.opacity = '0';
      plateWrap.style.transform = '';
      plate.style.opacity = isMobile ? '1' : '0';
      if (plateBlur) plateBlur.style.opacity = '0';
      cut.style.opacity = '0';
      cut.style.transform = '';
      caseplateWrap.style.opacity = '1';
      caseplateWrap.style.transform = '';
      if (caseplateBlur) caseplateBlur.style.opacity = '0';
      if (stageBg) stageBg.style.opacity = '';
      screen.style.opacity = '1';
      showCaseView(cur);
      [wm, mWm, scriptEl, mScript, badge, mBadgeWrap].forEach(el => { el.style.opacity = '0'; });
      ticket.style.opacity = '1';
      [descKey, descText, descNum, repoLink].forEach(el => { el.style.opacity = '1'; });
      stopSway();
    } else {
      place('hero');

      plateWrap.style.opacity = '1';
      plateWrap.style.transform = '';
      plate.style.opacity = '1';
      if (plateBlur) plateBlur.style.opacity = '0';
      cut.style.opacity = '1';
      cut.style.transform = '';
      caseplateWrap.style.opacity = '0';
      caseplateWrap.style.transform = '';
      if (caseplateBlur) caseplateBlur.style.opacity = '0';
      if (stageBg) stageBg.style.opacity = '';
      screen.style.opacity = '0';
      [wm, mWm, scriptEl, mScript, badge, mBadgeWrap].forEach(el => { el.style.opacity = '1'; });
      ticket.style.opacity = '0';
      [descKey, descText, descNum, repoLink].forEach(el => { el.style.opacity = '0'; });
    }

    busy = false;
    transitionTarget = null;
    document.body.classList.remove('busy');
    if (!isCase) startSway();
  }

  function stepNext() {
    if (mode === 'hero') toCase();
    else swapTo((cur + 1) % CASES.length);
  }

  function stepPrev() {
    if (mode !== 'case') return;
    if (cur === 0) toHero();
    else swapTo(cur - 1);
  }

  function getModalFocusables(modalEl) {
    return Array.from(
      modalEl.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
  }

  function openModal(modalEl, focusEl, { preserveTrigger = false } = {}) {
    if (!preserveTrigger) {
      lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    if (activeModal && activeModal !== modalEl) {
      activeModal.classList.remove('open');
      activeModal.setAttribute('aria-hidden', 'true');
    }
    activeModal = modalEl;
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    if (focusEl) focusEl.focus({ preventScroll: true });
  }

  function closeModal({ restoreFocus = true } = {}) {
    if (!activeModal) return;
    activeModal.classList.remove('open');
    activeModal.setAttribute('aria-hidden', 'true');
    activeModal = null;
    if (restoreFocus && lastFocusedEl && lastFocusedEl.isConnected) {
      lastFocusedEl.focus({ preventScroll: true });
    }
    if (restoreFocus) lastFocusedEl = null;
  }

  function openContactModal(heading, opts) {
    contactTitle.textContent = heading;
    openModal(contactModal, contactClose, opts);
  }

  t1.addEventListener('click', () => {
    openModal(aboutModal, aboutClose);
  });

  t2.addEventListener('click', () => {
    if (mode === 'hero') toCase();
  });

  aboutClose.addEventListener('click', () => closeModal());
  aboutModal.addEventListener('click', e => {
    if (e.target === aboutModal) closeModal();
  });

  aboutProjectsBtn.addEventListener('click', () => {
    closeModal({ restoreFocus: false });
    if (mode === 'hero') toCase();
  });

  aboutContactBtn.addEventListener('click', () => {
    openContactModal('Get in touch', { preserveTrigger: true });
  });

  t3.addEventListener('click', e => {
    e.preventDefault();
    openContactModal('Get in touch');
  });

  t4.addEventListener('click', e => {
    e.preventDefault();
    openContactModal('Discuss a project');
  });

  contactClose.addEventListener('click', () => closeModal());
  contactModal.addEventListener('click', e => {
    if (e.target === contactModal) closeModal();
  });

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) throw new Error('Copy failed');
  }

  copyEmailBtn.addEventListener('click', async () => {
    try {
      await copyText(CONTACT_EMAIL);
      copyEmailBtn.textContent = 'Copied!';
    } catch {
      copyEmailBtn.textContent = 'Copy failed';
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyEmailBtn.textContent = 'Copy Email';
    }, 1800);
  });

  logo.addEventListener('click', () => {
    if (mode === 'case') toHero();
  });

  prevBtn.addEventListener('click', stepPrev);
  nextBtn.addEventListener('click', stepNext);
  screenHit.addEventListener('click', () => {
    if (mode === 'case') stepNext();
  });
  screenHit.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (mode === 'case') stepNext();
    }
  });

  window.addEventListener('wheel', e => {
    if (activeModal) return;
    e.preventDefault();
    if (busy || Math.abs(e.deltaY) < 18) return;
    const now = performance.now();
    if (now < wheelLock) return;
    wheelLock = now + 900;
    if (e.deltaY > 0) stepNext();
    else stepPrev();
  }, { passive: false });

  window.addEventListener('touchstart', e => {
    if (activeModal) return;
    if (e.touches.length === 1) touchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchend', e => {
    if (activeModal || touchY === null || e.changedTouches.length !== 1) return;
    const dy = touchY - e.changedTouches[0].clientY;
    touchY = null;
    if (busy || Math.abs(dy) < 40) return;
    if (dy > 0) stepNext();
    else stepPrev();
  }, { passive: true });

  window.addEventListener('keydown', e => {
    if (activeModal) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getModalFocusables(activeModal);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !activeModal.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (document.activeElement === last || !activeModal.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const isInteractive = e.target instanceof Element && e.target.closest('a, button, input, textarea, select, [role="button"]');
    if (e.key === ' ' && isInteractive) return;
    if (['ArrowDown', 'PageDown', ' ', 'ArrowUp', 'PageUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
    }
    if (busy) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      stepNext();
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      stepPrev();
    } else if (e.key === 'ArrowRight' && mode === 'case') {
      stepNext();
    } else if (e.key === 'ArrowLeft' && mode === 'case') {
      stepPrev();
    }
  });

  window.addEventListener('resize', () => {
    if (busy) {
      ++txGen;
      const target = (transitionTarget === 'case' || transitionTarget === 'swap') ? 'case' : 'hero';
      snapToSettledState(target);
      return;
    }
    updateViewportVars();
    if (isMobile && mode === 'case') {
      const dims = measureMobileCaseDims();
      place('case', { dims });
    } else {
      place(mode);
    }
    plate.style.opacity = (mode === 'case' && !isMobile) ? '0' : '1';
  });

  // Initial placement & entrance gate
  updateViewportVars();
  place('hero');

  const plateWait = plate.complete
    ? Promise.resolve()
    : new Promise(res => {
      plate.addEventListener('load', res, { once: true });
      plate.addEventListener('error', res, { once: true });
    });

  const timeoutFast = new Promise(res => setTimeout(res, 1200));
  Promise.all([document.fonts.ready, Promise.race([plateWait, timeoutFast])]).then(runEntrance);
  setTimeout(runEntrance, 2200);
})();
