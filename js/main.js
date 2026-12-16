/* =========================================================
   Akshay Gupta — Portfolio interactions
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SITE = window.SITE; // js/config.js: everything that changes as the career moves
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  /* ---------------- Hydrate from config ---------------- */
  const A = SITE.availability;
  const avail = (k) => (A.open ? A[k] : (A.closed || {})[k]) || "";
  (function hydrate() {
    const badgeText = avail("badge");
    if (badgeText) { $("#availBadgeText").textContent = badgeText; $("#availBadge").hidden = false; }
    const st = avail("status");
    if (st) { $("#qvStatusText").textContent = st; $("#qvStatus").hidden = false; }
    $("#contactLead").textContent = avail("contact");
    $("#qvRole").textContent = [SITE.headline, SITE.previously, SITE.education].filter(Boolean).join(" · ");
    $("#nowList").innerHTML = SITE.now.filter((n) => !n.whenOpen || A.open).map((n) => `<li><span class="dot ${esc(n.tone || "")}"></span>${esc(n.text)}</li>`).join("");

    const { leetcode: lc, codechef: cc } = SITE.competitive;
    $("#lcPeak").dataset.count = lc.peak;
    $("#lcRank").textContent = `Global rank ${lc.rank}`;
    $("#ccRating").dataset.count = cc.rating;
    $("#ccStars").textContent = "★".repeat(cc.stars);
    $("#ccTitle").textContent = `CodeChef · ${cc.stars}-Star`;
    $("#ccMeta").textContent = `Global rank ${cc.rank} · ${cc.contests} contests`;
    $("#qvComp").innerHTML = `LeetCode <b>${esc(lc.peak)}</b> peak · CodeChef <b>${esc(cc.stars)}★</b> · SIH 2025 college finalist`;

    const names = SITE.projects.map((p) => esc(p.name));
    const list = names.length > 1 ? names.slice(0, -1).join(", ") + " &amp; " + names[names.length - 1] : names.join("");
    $("#qvProjects").innerHTML = `Shipped <b>${names.length} live full-stack product${names.length === 1 ? "" : "s"}</b>: ${list}`;
    $("#qvLinks").innerHTML = [...SITE.projects.map((p) => [p.name, p.url]), ["GitHub", SITE.github]]
      .map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" class="link-arrow">${esc(n)} ↗</a>`).join("");
  })();

  /* ---------------- Toast ---------------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  /* ---------------- Theme ---------------- */
  const savedTheme = store.get("theme");
  if (savedTheme === "light" || savedTheme === "dark") root.dataset.theme = savedTheme;
  else if (matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";

  const themeListeners = [];
  function setTheme(t) {
    root.dataset.theme = t;
    store.set("theme", t);
    $('meta[name="theme-color"]').setAttribute("content", t === "light" ? "#f6f4ef" : "#07070c");
    themeListeners.forEach((fn) => fn(t));
  }
  $("#themeToggle").addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

  /* ---------------- Nav ---------------- */
  const nav = $(".nav");
  const menuBtn = $("#menuBtn");
  const navLinks = $("#navLinks");
  menuBtn.addEventListener("click", () => {
    menuBtn.classList.toggle("open");
    navLinks.classList.toggle("open");
  });
  $$("a", navLinks).forEach((a) => a.addEventListener("click", () => {
    menuBtn.classList.remove("open");
    navLinks.classList.remove("open");
  }));

  const progress = $(".scroll-progress");
  function onScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    nav.classList.toggle("scrolled", scrollY > 20);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      $$("a", navLinks).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => sectionObs.observe(s));

  /* ---------------- Cursor glow ---------------- */
  if (finePointer) {
    const glow = $(".cursor-glow");
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; glow.style.opacity = 1; }, { passive: true });
    document.addEventListener("pointerleave", () => (glow.style.opacity = 0));
    (function loop() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = `translate(${gx - 260}px, ${gy - 260}px)`;
      requestAnimationFrame(loop);
    })();
    glow.style.left = glow.style.top = "0";
  }

  /* ---------------- Neural network hero canvas ---------------- */
  (function neural() {
    const canvas = $("#neural");
    const ctx = canvas.getContext("2d");
    const hero = $(".hero");
    let w, h, dpr, nodes = [], running = true;
    const mouse = { x: -9999, y: -9999 };
    let c1, c2;

    function readColors() {
      const cs = getComputedStyle(root);
      c1 = cs.getPropertyValue("--node").trim();
      c2 = cs.getPropertyValue("--node-2").trim();
    }
    themeListeners.push(() => { readColors(); if (reduceMotion) draw(); });
    readColors();

    function makeNode(x, y) {
      const a = Math.random() * Math.PI * 2, s = 0.15 + Math.random() * 0.35;
      return {
        x: x ?? Math.random() * w, y: y ?? Math.random() * h,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        r: 1 + Math.random() * 1.8, hue: Math.random() < 0.7 ? 0 : 1, life: 1,
      };
    }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(120, Math.max(40, (w * h) / 13000)));
      while (nodes.length < target) nodes.push(makeNode());
      nodes.length = Math.min(nodes.length, target + 40);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const maxD = Math.min(150, w / 7);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x, dy = n.y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < maxD * maxD) {
            const a = (1 - Math.sqrt(d2) / maxD) * 0.35;
            ctx.strokeStyle = `rgba(${n.hue ? c2 : c1},${a})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
        const mdx = n.x - mouse.x, mdy = n.y - mouse.y, md = Math.hypot(mdx, mdy);
        if (md < 190) {
          ctx.strokeStyle = `rgba(${c2},${(1 - md / 190) * 0.7})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.hue ? c2 : c1},${0.85 * n.life})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    function step() {
      for (const n of nodes) {
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < 190 && d > 1) { n.vx += (dx / d) * 0.012; n.vy += (dy / d) * 0.012; }
        n.vx *= 0.995; n.vy *= 0.995;
        const sp = Math.hypot(n.vx, n.vy);
        if (sp < 0.12) { n.vx *= 1.05; n.vy *= 1.05; }
        if (sp > 1.6) { n.vx *= 0.9; n.vy *= 0.9; }
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
      }
    }

    function loop() {
      if (running) { step(); draw(); }
      requestAnimationFrame(loop);
    }

    hero.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    hero.addEventListener("click", (e) => {
      if (e.target.closest("a,button")) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < 6; i++) {
        const n = makeNode(x, y);
        n.vx *= 5; n.vy *= 5;
        nodes.push(n);
      }
      if (nodes.length > 200) nodes.splice(0, nodes.length - 200);
      if (reduceMotion) draw();
    });

    new IntersectionObserver(([e]) => (running = e.isIntersecting)).observe(hero);
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduceMotion) draw(); }, 150); });
    resize();
    if (reduceMotion) draw(); else loop();
  })();

  /* ---------------- Typed roles ---------------- */
  (function typed() {
    const el = $("#typed");
    const roles = SITE.roles;
    if (reduceMotion) { el.textContent = roles[0]; return; }
    let r = 0, i = 0, del = false;
    (function tick() {
      const word = roles[r];
      el.textContent = word.slice(0, i);
      let delay = del ? 28 : 55 + Math.random() * 45;
      if (!del && i === word.length) { del = true; delay = 1800; }
      else if (del && i === 0) { del = false; r = (r + 1) % roles.length; delay = 350; }
      i += del ? -1 : 1;
      setTimeout(tick, delay);
    })();
  })();

  /* ---------------- Reveal + counters ---------------- */
  function animateCount(el) {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const dur = 1600, t0 = performance.now();
    (function f(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const siblings = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = `${Math.min(idx, 5) * 80}ms`;
      el.classList.add("in");
      setTimeout(() => (el.style.transitionDelay = ""), 1000 + idx * 80);
      $$("[data-count]", el).forEach(animateCount);
      revealObs.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------------- Tilt, spotlight, magnetic ---------------- */
  if (finePointer && !reduceMotion) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (card.classList.contains("reveal") && !card.classList.contains("in")) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }
  $$(".spotlight").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));

  /* ---------------- Experience tabs ---------------- */
  (function expTabs() {
    const tabs = $$(".exp-tab"), panels = $$(".exp-panel"), ind = $(".exp-indicator");
    function select(i) {
      tabs.forEach((t, k) => { t.classList.toggle("active", k === i); t.setAttribute("aria-selected", k === i); });
      panels.forEach((p, k) => p.classList.toggle("active", k === i));
      const t = tabs[i];
      ind.style.transform = `translateY(${t.offsetTop}px)`;
      ind.style.height = `${t.offsetHeight}px`;
    }
    tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));
    $(".exp-tabs").addEventListener("keydown", (e) => {
      const cur = tabs.findIndex((t) => t.classList.contains("active"));
      let n = cur;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (cur + 1) % tabs.length;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (cur - 1 + tabs.length) % tabs.length;
      else return;
      e.preventDefault(); select(n); tabs[n].focus();
    });
    addEventListener("resize", () => select(Math.max(0, tabs.findIndex((t) => t.classList.contains("active")))));
    select(0);
  })();

  /* ---------------- CES demo ---------------- */
  (function ces() {
    const signals = [
      { label: "Attention", w: 0.35, v: 72, on: true },
      { label: "Response speed", w: 0.25, v: 64, on: true },
      { label: "Answer accuracy", w: 0.25, v: 78, on: true },
      { label: "Interaction rate", w: 0.15, v: 55, on: true },
    ];
    const wrap = $("#cesSignals"), fill = $("#gaugeFill"), needle = $("#gaugeNeedle");
    const valEl = $("#cesValue"), stateEl = $("#cesState"), log = $("#cesLog"), cdEl = $("#cooldown");
    const ARC = 251.3, COOLDOWN = 8000, CAP = 5;
    const kinds = ["re-engage prompt", "hint nudge", "check-in question", "micro-break suggestion", "worked example"];
    let lastFire = -Infinity, fired = 0, lastState = null, visible = false, firstLog = true;

    signals.forEach((s, i) => {
      const d = document.createElement("div");
      d.className = "sig";
      d.innerHTML = `
        <div class="sig-top"><span>${s.label} <span class="w">w=${s.w.toFixed(2)}</span></span>
          <label class="switch" title="Signal present"><input type="checkbox" checked aria-label="${s.label} present"><span></span></label></div>
        <div class="sig-row"><input type="range" min="0" max="100" value="${s.v}" aria-label="${s.label}"><output>${s.v}</output></div>`;
      const range = $("input[type=range]", d), out = $("output", d), sw = $("input[type=checkbox]", d);
      range.style.setProperty("--v", s.v + "%");
      range.addEventListener("input", () => {
        s.v = +range.value; out.textContent = s.v; range.style.setProperty("--v", s.v + "%"); update();
      });
      sw.addEventListener("change", () => {
        s.on = sw.checked; d.classList.toggle("off", !s.on); range.disabled = !s.on;
        addLog(`<span class="t">${ts()}</span> signal <b>${s.label}</b> ${s.on ? "<span class='okc'>restored</span>" : "<span class='hold'>missing → re-weighting</span>"}`);
        update();
      });
      wrap.appendChild(d);
    });

    const resetBtn = document.createElement("button");
    resetBtn.className = "mono small muted";
    resetBtn.textContent = "↺ reset";
    resetBtn.style.marginLeft = "10px";
    resetBtn.addEventListener("click", () => {
      fired = 0; lastFire = -Infinity; log.innerHTML = ""; firstLog = true;
      addLog(`<span class="t">${ts()}</span> <span class="okc">new session started</span>`);
    });
    cdEl.after(resetBtn);

    function ts() { return new Date().toTimeString().slice(0, 8); }
    function addLog(html) {
      if (firstLog) { log.innerHTML = ""; firstLog = false; }
      const li = document.createElement("li");
      li.innerHTML = html;
      log.prepend(li);
      while (log.children.length > 9) log.lastChild.remove();
    }
    function score() {
      const live = signals.filter((s) => s.on);
      const W = live.reduce((a, s) => a + s.w, 0);
      if (!W) return null;
      return live.reduce((a, s) => a + s.w * s.v, 0) / W;
    }
    function update() {
      const s = score();
      if (s === null) {
        valEl.textContent = "—"; stateEl.textContent = "no signals · holding";
        fill.style.strokeDashoffset = ARC; needle.style.transform = "rotate(-90deg)";
        if (lastState !== "none") { addLog(`<span class="t">${ts()}</span> <span class="hold">all signals missing — no intervention</span>`); lastState = "none"; }
        return;
      }
      const v = Math.round(s);
      valEl.textContent = v;
      fill.style.strokeDashoffset = ARC * (1 - s / 100);
      needle.style.transform = `rotate(${(s / 100) * 180 - 90}deg)`;
      const st = s >= 70 ? "engaged" : s >= 45 ? "drifting" : "disengaged";
      stateEl.textContent = st;
      stateEl.style.color = st === "engaged" ? "var(--ok)" : st === "drifting" ? "var(--warn)" : "var(--danger)";
      if (st !== lastState) {
        if (lastState !== null) addLog(`<span class="t">${ts()}</span> state → <b>${st}</b> (${v})`);
        lastState = st;
      }
    }
    function tick() {
      const now = performance.now();
      const left = Math.max(0, COOLDOWN - (now - lastFire));
      cdEl.textContent = fired >= CAP ? `cap ${CAP}/${CAP}` : left > 0 ? `cooldown ${Math.ceil(left / 1000)}s` : "ready";
      if (!visible) return;
      const s = score();
      if (s !== null && s < 45 && left === 0) {
        if (fired >= CAP) return;
        fired++; lastFire = now;
        addLog(`<span class="t">${ts()}</span> <span class="fire">⚡ intervention:</span> ${kinds[(fired - 1) % kinds.length]} <span class="t">(${fired}/${CAP})</span>`);
        if (fired === CAP) addLog(`<span class="t">${ts()}</span> <span class="hold">per-session cap reached — holding</span>`);
      }
    }
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe($("#ces"));
    setInterval(tick, 500);
    update();
  })();

  /* ---------------- Match score demo (CareerLaunch) ---------------- */
  (function matchScore() {
    // Simplified from careerlaunch api/app/modules/matching/scoring.py:
    // skills 70 pts (overlap with a 6-skill listing, so no short-list shrink), text 30 pts,
    // +10 level fit when the job's stated minimum is within the student's bucket (Fresher = 0 years),
    // -5 per year above it (max -15). Result clamped to 0..100.
    const SKILLS = ["Python", "FastAPI", "PostgreSQL", "Docker", "Redis", "Git"];
    const W_SKILL = 70, W_TEXT = 30, LEVEL_BONUS = 10, PEN_YEAR = 5, PEN_MAX = 15;
    const state = { have: new Set(["Python", "FastAPI", "PostgreSQL"]), text: 60, years: 0 };
    const wrap = $("#mmSkills"), textIn = $("#mmText"), textOut = $("#mmTextOut");
    const scoreEl = $("#mmScore"), verdict = $("#mmVerdict"), rows = $("#mmRows");
    const barS = $("#mmBarS"), barT = $("#mmBarT"), barB = $("#mmBarB");

    wrap.innerHTML = SKILLS.map((s) => `<button type="button" class="mm-skill" data-s="${s}" aria-pressed="false">${s}</button>`).join("");
    const btns = $$(".mm-skill", wrap);
    btns.forEach((b) => b.addEventListener("click", () => {
      const s = b.dataset.s;
      state.have.has(s) ? state.have.delete(s) : state.have.add(s);
      render();
    }));
    textIn.addEventListener("input", () => { state.text = +textIn.value; render(); });
    $$("#mmExp .seg-btn").forEach((b) => b.addEventListener("click", () => {
      state.years = +b.dataset.y;
      $$("#mmExp .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
      render();
    }));
    $("#mmReset").addEventListener("click", () => {
      state.have = new Set(["Python", "FastAPI", "PostgreSQL"]); state.text = 60; state.years = 0;
      textIn.value = 60;
      $$("#mmExp .seg-btn").forEach((x) => x.classList.toggle("active", +x.dataset.y === 0));
      render();
    });

    let shown = 0, raf;
    function countTo(target) {
      cancelAnimationFrame(raf);
      if (reduceMotion) { shown = target; scoreEl.textContent = target; return; }
      const from = shown, t0 = performance.now(), dur = 380;
      (function f(t) {
        const p = Math.min(1, (t - t0) / dur);
        shown = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)));
        scoreEl.textContent = shown;
        if (p < 1) raf = requestAnimationFrame(f);
      })(t0);
    }

    function render() {
      btns.forEach((b) => b.setAttribute("aria-pressed", state.have.has(b.dataset.s)));
      textIn.style.setProperty("--v", state.text + "%");
      textOut.textContent = state.text + "%";
      const matched = SKILLS.filter((s) => state.have.has(s)).length;
      const skillPts = (matched / SKILLS.length) * W_SKILL;
      const textPts = (state.text / 100) * W_TEXT;
      const base = Math.min(100, Math.max(0, Math.floor(skillPts + textPts + 0.5)));
      const bonus = base > 0 && state.years === 0 ? LEVEL_BONUS : 0;
      const penalty = Math.min(PEN_MAX, PEN_YEAR * state.years);
      const total = Math.max(0, Math.min(100, base + bonus - penalty));

      countTo(total);
      const label = total >= 75 ? "strong match" : total >= 50 ? "worth a look" : total >= 25 ? "weak match" : "poor match";
      verdict.textContent = label;
      verdict.style.color = total >= 75 ? "var(--ok)" : total >= 50 ? "var(--warn)" : "var(--danger)";
      verdict.style.borderColor = "currentColor";
      // Bar segments always sum to the final score: the penalty is taken off the bonus first, then text, then skills.
      let [bs, bt, bb] = [skillPts, textPts, bonus], pen = penalty;
      const take = (v) => { const d = Math.min(v, pen); pen -= d; return v - d; };
      bb = take(bb); bt = take(bt); bs = take(bs);
      const over = Math.max(0, bs + bt + bb - 100);
      bb = Math.max(0, bb - over);
      barS.style.width = bs + "%"; barT.style.width = bt + "%"; barB.style.width = bb + "%";

      const missing = SKILLS.filter((s) => !state.have.has(s));
      const sign = (n) => (n > 0 ? "+" + n : n < 0 ? "−" + Math.abs(n) : "0");
      rows.innerHTML = `
        <li><span class="k">Skills<small>${matched} of ${SKILLS.length} matched${missing.length ? " · missing " + missing.join(", ") : " · nothing missing"}</small></span><span class="v">${skillPts.toFixed(1)} / ${W_SKILL}</span></li>
        <li><span class="k">Title &amp; description<small>trigram + keyword coverage</small></span><span class="v">${textPts.toFixed(1)} / ${W_TEXT}</span></li>
        <li><span class="k">Level fit<small>${bonus ? "job is open to freshers" : "job asks for more than Fresher"}</small></span><span class="v ${bonus ? "pos" : ""}">${sign(bonus)}</span></li>
        <li><span class="k">Experience gap<small>5 points per year above your level</small></span><span class="v ${penalty ? "neg" : ""}">${sign(-penalty)}</span></li>`;
    }
    render();
  })();

  /* ---------------- Seating demo ---------------- */
  (function seating() {
    const branches = [
      { k: "CS", name: "Computer Sci.", c: "#7c5cff" },
      { k: "IT", name: "Info. Tech.", c: "#0ea5e9" },
      { k: "EC", name: "Electronics", c: "#ec4899" },
      { k: "ME", name: "Mechanical", c: "#f59e0b" },
    ];
    const grid = $("#seatGrid"), conflictsEl = $("#seatConflicts"), legend = $("#seatLegend");
    let mode = "smart";
    const ROWS = 6;

    legend.innerHTML = branches.map((b) => `<div><i style="--c:${b.c}"></i>${b.name}</div>`).join("");

    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const cols = () => (matchMedia("(max-width: 560px)").matches ? 8 : 10);

    function counts(n) {
      const c = branches.map(() => Math.floor(n / branches.length));
      for (let i = 0; i < n % branches.length; i++) c[i]++;
      return c;
    }
    function naive(R, C) {
      const pool = [];
      counts(R * C).forEach((n, b) => { for (let i = 0; i < n; i++) pool.push(b); });
      return shuffle(pool);
    }
    // Greedy colouring in row-major order: each seat avoids the branch of its left
    // and upper neighbour, preferring the branch with the most students remaining.
    function smart(R, C) {
      for (let attempt = 0; attempt < 30; attempt++) {
        const left = counts(R * C), out = [];
        let ok = true;
        for (let i = 0; i < R * C; i++) {
          const ban = new Set();
          if (i % C) ban.add(out[i - 1]);
          if (i >= C) ban.add(out[i - C]);
          const cand = shuffle(branches.map((_, b) => b)).filter((b) => left[b] > 0 && !ban.has(b));
          let pick;
          if (cand.length) pick = cand.sort((a, b) => left[b] - left[a])[0];
          else { ok = false; pick = left.findIndex((n) => n > 0); }
          left[pick]--; out.push(pick);
        }
        if (ok) return out;
      }
      return naive(R, C);
    }
    function render() {
      const C = cols(), R = ROWS;
      const seats = mode === "smart" ? smart(R, C) : naive(R, C);
      const bad = new Set();
      seats.forEach((b, i) => {
        if (i % C !== C - 1 && seats[i + 1] === b) { bad.add(i); bad.add(i + 1); }
        if (i + C < seats.length && seats[i + C] === b) { bad.add(i); bad.add(i + C); }
      });
      grid.style.gridTemplateColumns = `repeat(${C}, 1fr)`;
      grid.innerHTML = seats.map((b, i) =>
        `<div class="seat${bad.has(i) ? " conflict" : ""}" style="--c:${branches[b].c};animation-delay:${(i % C) * 18 + Math.floor(i / C) * 30}ms" title="Seat ${String.fromCharCode(65 + Math.floor(i / C))}${(i % C) + 1} · ${branches[b].name}">${branches[b].k}</div>`
      ).join("");
      let pairs = 0;
      seats.forEach((b, i) => {
        if (i % C !== C - 1 && seats[i + 1] === b) pairs++;
        if (i + C < seats.length && seats[i + C] === b) pairs++;
      });
      conflictsEl.textContent = pairs;
      conflictsEl.className = pairs ? "bad" : "good";
    }
    $$(".seg-btn").forEach((b) => b.addEventListener("click", () => {
      $$(".seg-btn").forEach((x) => x.classList.toggle("active", x === b));
      mode = b.dataset.mode; render();
    }));
    $("#seatShuffle").addEventListener("click", render);
    let lastCols = cols();
    addEventListener("resize", () => { if (cols() !== lastCols) { lastCols = cols(); render(); } });
    render();
  })();

  /* ---------------- Skills ---------------- */
  const SKILLS = SITE.skills;
  (function skills() {
    const cloud = $("#skillsCloud");
    cloud.innerHTML = Object.entries(SKILLS).flatMap(([cat, { c, items }]) =>
      items.map((s) => `<span class="skill" data-cat="${cat}" style="--c:${c}"><i></i>${s}</span>`)
    ).join("");
    $$("#skillFilter button").forEach((b) => b.addEventListener("click", () => {
      $$("#skillFilter button").forEach((x) => x.classList.toggle("active", x === b));
      const f = b.dataset.f;
      $$(".skill", cloud).forEach((s) => s.classList.toggle("dim", f !== "all" && s.dataset.cat !== f));
    }));
  })();

  /* ---------------- Email copy ---------------- */
  const EMAIL = $("#emailCopy").dataset.email;
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); }
    catch {
      const t = document.createElement("textarea");
      t.value = EMAIL; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      t.remove();
    }
    $("#copyLabel").textContent = "Copied ✓";
    toast("Email copied to clipboard");
    setTimeout(() => ($("#copyLabel").textContent = "Click to copy"), 2000);
  }
  $("#emailCopy").addEventListener("click", copyEmail);

  /* ---------------- Terminal ---------------- */
  (function terminal() {
    const out = $("#termOut"), input = $("#termIn"), body = $("#termBody");
    const history = [];
    let hIdx = 0;
    const P = `<span class="c-green">akshay@portfolio</span><span class="muted">:</span><span class="accent">~</span>$`;

    const cmds = {
      help: () => `<span class="c-cyan">Available commands</span>
  <span class="accent">tldr</span>          30-second recruiter summary
  <span class="accent">whoami</span>        who is this?
  <span class="accent">about</span>         short bio
  <span class="accent">experience</span>    work experience
  <span class="accent">projects</span>      things I've built
  <span class="accent">skills</span>        tech stack
  <span class="accent">education</span>     degree &amp; coursework
  <span class="accent">achievements</span>  competitive programming &amp; hackathons
  <span class="accent">contact</span>       get in touch
  <span class="accent">resume</span>        download my résumé
  <span class="accent">neofetch</span>      system info, but it's me
  <span class="accent">theme</span>         toggle light / dark
  <span class="accent">goto</span> &lt;section&gt; scroll to a section
  <span class="accent">clear</span>         clear the screen`,
      whoami: () => {
        const w = avail("whoami");
        return [
          `<span class="c-pink">Akshay Gupta</span> — ${esc(SITE.headline)}`,
          SITE.previously && esc(SITE.previously),
          SITE.education && `${esc(SITE.education)} · Nagpur, India`,
          w && `<span class="c-green">● ${esc(w)}</span> Type <span class="accent">contact</span>.`,
        ].filter(Boolean).join("\n");
      },
      about: () => `I build systems where correctness <i>and</i> latency matter:
WebSocket backends, LangGraph state machines, Redis pipelines,
and full-stack products, all guarded by tests before they ship.`,
      experience: () => `<span class="c-cyan">CyberSmithSecure</span> · AI Developer Intern · <span class="muted">Jun 2026 — Dec 2026</span>
Project: HIE (Human Intelligence Engine), an AI tutor
  <span class="c-green">✓</span> FastAPI WebSocket layer, JWT middleware, 7-state LangGraph tutor
  <span class="c-green">✓</span> Redis engagement pipeline (5s windows) + Cognitive Engagement Score
  <span class="c-green">✓</span> Intervention rules: cooldowns, caps, fatigue-once, teach-back guard
  <span class="c-green">✓</span> Reconnect-resilient sessions, Redis pub/sub bridge
  <span class="c-green">✓</span> 300+ tests · 20+ reviewed PRs · 50 concurrent sessions, 0 drops`,
      projects: () => SITE.projects.map((p, i) =>
        `<span class="c-yellow">[P/${String(i + 1).padStart(2, "0")}]</span> <b>${esc(p.name)}</b>: ${esc(p.tagline)}\n       ${esc(p.stack)}\n       ${esc(p.summary)}`).join("\n") +
        `\nlive: ` + SITE.projects.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a>`).join(" · ") +
        `   <span class="muted">→ try </span><span class="accent">goto projects</span>`,
      tldr: () => { setTimeout(() => window.__openQuick(), 150); return `opening recruiter quick view…`; },
      skills: () => Object.entries(SKILLS).map(([k, v]) =>
        `<span style="color:${v.c}">${v.label.padEnd(11)}</span> ${v.items.join(", ")}`).join("\n"),
      education: () => `<b>Shri Ramdeobaba College of Engineering and Management</b>, Nagpur
B.Tech in Computer Science (Cyber Security) · 2023 — 2027
Coursework: DSA, Algorithms, DBMS, OS, Computer Networks, OOP, Cryptography`,
      achievements: () => { const { leetcode: lc, codechef: cc } = SITE.competitive; return `<span class="c-yellow">⚡</span> LeetCode: peak rating <b>${esc(lc.peak)}</b> (global rank ${esc(lc.rank)})
<span class="c-yellow">★★</span> CodeChef: ${esc(cc.stars)}-star, rating <b>${esc(cc.rating)}</b>, global rank ${esc(cc.rank)}, ${esc(cc.contests)} contests
<span class="c-yellow">🏁</span> Smart India Hackathon 2025: college finalist (traffic simulation)`; },
      contact: () => `email     <a href="mailto:${EMAIL}">${EMAIL}</a>
linkedin  <a href="https://www.linkedin.com/in/akshaygupta2905" target="_blank" rel="noopener">linkedin.com/in/akshaygupta2905</a>
github    <a href="https://github.com/akshaay29" target="_blank" rel="noopener">github.com/akshaay29</a>`,
      resume: () => { const a = document.createElement("a"); a.href = "Resume_Akshay.pdf"; a.download = ""; a.click(); return `<span class="c-green">↓</span> downloading Resume_Akshay.pdf…`; },
      neofetch: () => `<span class="accent">   ▄▀▀▄ ▄▀▀▀</span>   <span class="c-pink">akshay</span>@<span class="c-pink">portfolio</span>
<span class="accent">  █▄▄█ █ ▀█</span>   ──────────────────
<span class="accent">  █  █ ▀▄▄▀</span>   <span class="c-cyan">OS</span>      Human v21 (Nagpur build)
               <span class="c-cyan">Role</span>    Software · AI · Backend Developer
               <span class="c-cyan">Shell</span>   python / typescript
               <span class="c-cyan">Uptime</span>  300+ tests passing
               <span class="c-cyan">Memory</span>  Redis (5s windows)
               <span class="c-cyan">Status</span>  <span class="c-green">${esc(avail("terminal"))}</span>`,
      theme: (a) => {
        const t = a[0] === "light" || a[0] === "dark" ? a[0] : root.dataset.theme === "dark" ? "light" : "dark";
        setTheme(t); return `theme set to <span class="accent">${t}</span>`;
      },
      goto: (a) => {
        const id = (a[0] || "").toLowerCase();
        const el = id && document.getElementById(id);
        if (!el) return `<span class="c-red">usage:</span> goto about|experience|projects|skills|contact`;
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        return `→ ${esc(id)}`;
      },
      ls: () => `<span class="c-cyan">about/</span>  <span class="c-cyan">experience/</span>  <span class="c-cyan">projects/</span>  <span class="c-cyan">skills/</span>  resume.pdf  secrets.txt`,
      cat: (a) => a[0] === "secrets.txt" ? `nice try. this is a cyber security student's portfolio 🔒` : a[0] === "resume.pdf" ? cmds.resume() : `cat: ${esc(a[0] || "")}: try <span class="accent">ls</span>`,
      date: () => new Date().toString(),
      echo: (a) => esc(a.join(" ")),
      sudo: (a) => a.join(" ").toLowerCase() === "hire akshay"
        ? `<span class="c-green">[sudo] permission granted ✓</span>
Initialising onboarding sequence…
  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ 100%
Great choice. Reach me at <a href="mailto:${EMAIL}">${EMAIL}</a> 🚀`
        : `<span class="c-red">akshay is not in the sudoers file.</span> This incident will be reported.`,
      exit: () => `there is no escape. try <span class="accent">contact</span> instead 😉`,
      clear: () => { out.innerHTML = ""; return null; },
    };
    const names = Object.keys(cmds);

    function print(html) {
      const d = document.createElement("div");
      d.innerHTML = html;
      out.appendChild(d);
      body.scrollTop = body.scrollHeight;
    }
    function run(raw) {
      const line = raw.trim();
      print(`${P} ${esc(line)}`);
      if (!line) return;
      history.push(line); hIdx = history.length;
      const [c, ...args] = line.split(/\s+/);
      const fn = cmds[c.toLowerCase()];
      if (!fn) { print(`<span class="c-red">command not found:</span> ${esc(c)}. Type <span class="accent">help</span>`); return; }
      const res = fn(args);
      if (res !== null && res !== undefined) print(res);
      print("&nbsp;");
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { run(input.value); input.value = ""; }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; }
      else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
      else if (e.key === "Tab") {
        e.preventDefault();
        const v = input.value.trim().toLowerCase();
        const m = names.filter((n) => n.startsWith(v));
        if (m.length === 1) input.value = m[0] + " ";
        else if (m.length > 1) print(`${P} ${esc(v)}\n${m.join("  ")}`);
      } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
    });
    body.addEventListener("click", () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
    $$("#termSuggest button").forEach((b) => b.addEventListener("click", () => { run(b.dataset.cmd); input.focus({ preventScroll: true }); }));

    print(`<span class="accent">Welcome to akshay-os v1.0</span> <span class="muted">(interactive portfolio shell)</span>
Type <span class="c-cyan">help</span> to list commands, or click a suggestion below.
&nbsp;`);
  })();

  /* ---------------- Recruiter quick view ---------------- */
  const qv = $("#qv");
  let qvReturn = null;
  function openQuick() {
    qvReturn = document.activeElement;
    qv.classList.add("open");
    qv.setAttribute("aria-hidden", "false");
    document.body.classList.add("qv-lock");
    setTimeout(() => $(".qv-close", qv).focus({ preventScroll: true }), 50);
  }
  function closeQuick() {
    qv.classList.remove("open");
    qv.setAttribute("aria-hidden", "true");
    document.body.classList.remove("qv-lock");
    if (qvReturn) qvReturn.focus({ preventScroll: true });
  }
  window.__openQuick = openQuick;
  $$("[data-quick]").forEach((b) => b.addEventListener("click", openQuick));
  $$("[data-close]", qv).forEach((b) => b.addEventListener("click", closeQuick));
  document.addEventListener("keydown", (e) => {
    if (!qv.classList.contains("open")) return;
    if (e.key === "Escape") closeQuick();
    if (e.key === "Tab") {
      const f = $$("a, button", qv);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------- Misc ---------------- */
  $("#year").textContent = new Date().getFullYear();
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      $("#terminal").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(() => $("#termIn").focus({ preventScroll: true }), reduceMotion ? 0 : 600);
    }
  });
})();
