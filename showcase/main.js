/*
  Pause Before You Pay · showcase page behaviour
  Author: Samir Vijay Kumar, UX & Experience Design Lead
  © 2026 Samir Vijay Kumar. All rights reserved.
  Renders content.json, runs the guided tour (postMessage to ../app, same origin only),
  scroll-spy, reading progress, quiet reveals, timeline scrubber, tabs, lightbox and video modal.
  All motion is off under prefers-reduced-motion.
*/
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (n, fill) => `<span class="ms${fill ? " f" : ""}" aria-hidden="true">${n}</span>`;
  const root = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const PHONE = matchMedia("(max-width: 760px)");
  const setMotion = () => root.classList.toggle("no-motion", RM.matches);
  setMotion(); RM.addEventListener?.("change", setMotion);

  fetch("content.json").then(r => r.json()).then(render).catch(() => {
    $("#main").insertAdjacentHTML("afterbegin", '<p class="noscript">The page content could not load. You can still <a href="app/">open the prototype</a>.</p>');
  });

  function render(C) {
    const L = C.links;
    const appUrl = L.app;
    const sectionsOrder = ["why", "who", "how", "focus", "built", "watch", "process", "next", "about"];
    const titles = { why: C.why.kicker, who: C.who.kicker, how: C.how.kicker, focus: C.focus.kicker, built: C.built.kicker, watch: C.watch.kicker, process: C.process.kicker, next: C.next.kicker, about: "Notes" };

    /* ---- top bar ---- */
    $("#topNav").innerHTML = C.nav.map(n => `<a href="#${n.id}">${esc(n.label)}</a>`).join("");
    $("#topCta").innerHTML = `<a class="btn fill" href="#contact">${esc(C.footer.email)}</a>`;
    $("#tocMobile").innerHTML = `<a href="#prototype">Prototype</a>` + sectionsOrder.map(id => `<a href="#${id}">${esc(titles[id])}</a>`).join("") + `<a href="#contact">${esc(C.footer.email)}</a>`;
    $("#toc").innerHTML = sectionsOrder.map(id => `<li><a href="#${id}">${esc(titles[id])}</a></li>`).join("");
    const menuB = $("#menuB"), tocM = $("#tocMobile");
    menuB.addEventListener("click", () => { const open = tocM.hidden; tocM.hidden = !open; menuB.setAttribute("aria-expanded", open); });
    tocM.addEventListener("click", e => { if (e.target.closest("a")) { tocM.hidden = true; menuB.setAttribute("aria-expanded", "false"); } });

    /* ---- hero ---- */
    const H = C.hero;
    $("#heroCopy").innerHTML = `
      <div class="pills">${H.pills.map((p, i) => `<span class="pill${i ? "" : " f"}">${esc(p)}</span>`).join("")}</div>
      <h1 id="heroTitle">${esc(H.title)}</h1>
      <p class="promise">${esc(H.promise)}</p>
      <p class="unofficial">${icon("info")}<span>${esc(H.unofficial)}</span></p>
      <p class="role">${esc(H.role)}</p>
      <div class="tour-wrap" id="tour">
        <p class="tour-h" id="tourH">${esc(H.tourTitle)}</p>
        <ol class="tour" id="tourList" aria-labelledby="tourH">${H.tour.map(t => `<li data-step="${t.step}">
          <button type="button" data-step="${t.step}" data-desk><span class="n">${t.step}</span><span><b>${esc(t.title)}</b><small>${esc(t.hint)}</small></span>${icon("chevron_right").replace('class="ms"', 'class="ms go"')}</button>
          <a href="${esc(appUrl)}?tour=${t.step}" data-step="${t.step}" data-phone hidden><span class="n">${t.step}</span><span><b>${esc(t.title)}</b><small>${esc(t.hint)}</small></span>${icon("open_in_full").replace('class="ms"', 'class="ms go"')}</a></li>`).join("")}</ol>
        <div class="tour-nav"><button class="btn" type="button" id="tourPrev">${icon("chevron_left")}Prev</button><button class="btn" type="button" id="tourNext">Next${icon("chevron_right")}</button></div>
      </div>
      <div class="hero-actions"><button class="btn" type="button" id="freeB">${icon("explore")}${esc(H.free)}</button><a class="btn" href="${esc(appUrl)}" id="fullB">${icon("open_in_full")}${esc(H.full)}</a></div>`;

    $("#heroStage").innerHTML = `
      <div class="ctrls">
        <div class="ctrl" role="group" aria-label="${esc(H.scenarioLabel)}"><span class="ctrl-l" aria-hidden="true">${esc(H.scenarioLabel)}</span>${H.scenarios.map((s, i) => `<button class="chip" type="button" data-scn="${s.v}" aria-pressed="${!i}">${esc(s.label)}</button>`).join("")}</div>
        <div class="ctrl" role="group" aria-label="${esc(H.languageLabel)}"><span class="ctrl-l" aria-hidden="true">${esc(H.languageLabel)}</span>${H.languages.map((l, i) => `<button class="chip" type="button" data-lang="${l.v}" lang="${l.lang}" aria-pressed="${!i}">${esc(l.label)}</button>`).join("")}</div>
      </div>
      <div class="frame-wrap" id="frameWrap">
        <button class="poster" type="button" id="poster" aria-label="${esc(H.posterCta)}: load the live prototype">
          <div class="mock" aria-hidden="true"><div class="mock-s">
            <span class="m-chip">First payment to this person</span>
            <h3>Check before you pay</h3>
            <span class="m-amt">₹2,000</span>
            <span class="m-who">Ramesh Kumar</span><span class="m-ver">Name in bank: RAMESH KUMAR</span>
            <span class="m-art"></span>
            <span class="m-cap">You are sending <b>₹2,000</b> to Ramesh Kumar.</span>
            <span class="m-btn">Yes, pay Ramesh</span><span class="m-btn o">Stop</span>
          </div></div>
          <span class="gate" id="gate"><span class="start">${icon("touch_app")}<span id="gateL">${esc(H.posterCta)}</span></span><span class="sub" id="gateSub" hidden>${esc(H.posterSub)}</span></span>
        </button>
      </div>
      <p class="live-cap" aria-live="polite">${icon("graphic_eq")}<span id="liveCap">${esc(H.captionIdle)}</span></p>
      <p class="stage-foot"><span>${esc(H.iphoneNote)}</span><a class="voice" href="#about">${icon("info")}${esc(H.voiceLink)}</a></p>`;

    /* ---- sections ---- */
    const head = (id, k, st) => `<p class="kicker rv">${esc(k)}</p><h2 class="statement rv" id="${id}-h">${esc(st)}</h2>`;

    $("#why").innerHTML = head("why", C.why.kicker, C.why.statement) +
      C.why.body.map(p => `<p class="lead rv">${esc(p)}</p>`).join("") +
      `<div class="g2 kc">
        <div class="rv"><h3>${icon("check")}${esc(C.why.kept.label)}</h3><ul>${C.why.kept.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>
        <div class="rv x"><h3>${icon("close")}${esc(C.why.changed.label)}</h3><ul>${C.why.changed.items.map(i => `<li><span>${esc(i)}</span></li>`).join("")}</ul></div>
      </div>`;

    $("#who").innerHTML = head("who", C.who.kicker, C.who.statement) +
      `<div class="g3">${C.who.personas.map(p => `<div class="card rv"><span class="ico">${icon(p.icon)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join("")}</div>
      <p class="trig-h rv">${esc(C.who.triggersLabel)}</p>
      <div class="trigs rv">${C.who.triggers.map(t => `<span class="m3chip">${icon(t.icon)}${esc(t.label)}</span>`).join("")}</div>
      <p class="muted rv">${esc(C.who.note)}</p>`;

    const total = Math.max(...C.how.beats.map(b => b.to));
    const pct = v => (v / total * 100).toFixed(2) + "%";
    const trackHTML = t => {
      if (t.kind === "beats") return C.how.beats.map((b, i) => `<i data-b="${i}" style="left:${pct(b.from)};width:calc(${pct(b.to - b.from)} - 3px)">${esc(b.name)}</i>`).join("");
      if (t.kind === "tick") return `<i class="tick" data-at="${t.at}" style="left:${pct(t.at)}"></i>`;
      return `<i data-from="${t.from}" data-to="${t.to}" style="left:${pct(t.from)};width:${pct(t.to - t.from)}">${esc(t.label || "")}</i>`;
    };
    $("#how").innerHTML = head("how", C.how.kicker, C.how.statement) +
      C.how.flows.map(f => `<div class="flow rv ${f.tone || ""}"><h3>${esc(f.label)}</h3><ol>${f.chips.map(c => `<li><span class="m3chip">${esc(c)}</span></li>`).join("")}</ol></div>`).join("") +
      `<div class="tl rv">
        <div class="tl-top"><p>${esc(C.how.timelineLabel)}</p><button class="btn" type="button" id="tlPlay">${icon("play_arrow")}Play</button></div>
        <div class="tl-grid" id="tlGrid">
          ${C.how.tracks.map(t => `<span class="tl-name">${esc(t.name)}</span><div class="tl-bar" aria-hidden="true">${trackHTML(t)}</div>`).join("")}
          <span></span><input class="tl-range" id="tlRange" type="range" min="0" max="${total}" step="10" value="0" aria-label="Timeline position in milliseconds">
        </div>
        <div class="tl-out" aria-live="polite" id="tlOut"></div>
      </div>`;

    $("#focus").innerHTML = head("focus", C.focus.kicker, C.focus.statement) +
      `<div class="g4 focus">${C.focus.items.map(f => `<div class="card rv"><span class="ico">${icon(f.icon)}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join("")}</div>`;

    const B = C.built;
    $("#built").innerHTML = head("built", B.kicker, B.statement) +
      `<div class="rv"><div class="tabs" role="tablist" aria-label="${esc(B.kicker)}">${B.tabs.map((t, i) => `<button role="tab" type="button" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(t)}</button>`).join("")}</div>
      <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" tabindex="0"><div class="shots">${B.screens.map((s, i) => `<button class="shot" type="button" data-shot="${i}">${s.src ? `<img src="${esc(s.src)}" alt="" loading="lazy">` : `<span class="ph">${esc(B.screenPlaceholder)}</span>`}<p>${esc(s.title)}</p></button>`).join("")}</div></div>
      <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" tabindex="0" hidden><div class="embed-box" id="figmaBox">${
        L.figmaEmbed ? `<div><p>${icon("open_in_new")}</p><button class="btn fill" type="button" id="figmaLoad">${esc(B.figmaCta)}</button></div>` : `<p class="muted">${esc(B.figmaPending)}</p>`}</div></div></div>`;

    const W = C.watch;
    $("#watch").innerHTML = head("watch", W.kicker, W.statement) +
      `<div class="g2">${W.videos.map((v, i) => `<button class="vid rv" type="button" data-vid="${i}" ${v.src ? "" : 'aria-disabled="true"'}>
        ${v.poster ? `<img src="${esc(v.poster)}" alt="" loading="lazy">` : ""}${v.src ? "" : `<span class="soon">${esc(W.pending)}</span>`}
        <span class="play"><span class="pb">${icon("play_arrow", 1)}</span><span><b>${esc(v.title)}</b><small>${esc(v.length)} · ${esc(W.captionsOn)}</small></span></span></button>`).join("")}</div>` + (W.voiceNote ? `<p class="muted rv" style="margin-top:12px;font-size:.9em">${esc(W.voiceNote)}</p>` : "");

    const P = C.process;
    $("#process").innerHTML = head("process", P.kicker, P.statement) +
      `<ol class="stages rv">${P.stages.map(s => `<li><b>${esc(s.name)}</b><p>${esc(s.text)}</p>${s.ai ? `<span class="ai">${esc(P.aiLabel)}</span>` : ""}</li>`).join("")}</ol>
      <p class="dir-h rv">${esc(P.directionsLabel)}</p>
      <div class="g3">${P.directions.map((d, i) => `<div class="card dir rv"><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></div>`).join("")}</div>
      <div class="reqs rv">${P.requirements.map(r => `<span><b>${esc(r.id)}</b>${esc(r.text)}</span>`).join("")}</div>`;

    const N = C.next;
    $("#next").innerHTML = head("next", N.kicker, N.statement) +
      `<div class="g3">${N.items.map(n => `<div class="card rv"><span class="ico">${icon(n.icon)}</span><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div>`).join("")}</div>
      <div class="g2" style="margin-top:16px">
        <div class="anim rv"><div class="art" aria-hidden="true"><span class="pouch"></span><span class="coin"></span><span class="coin"></span><span class="coin"></span></div><div><h3>${esc(N.cards[0].title)}</h3><p>${esc(N.cards[0].text)}</p></div></div>
        <div class="anim rv"><div class="art" aria-hidden="true"><span class="hand l"></span><span class="hand r"></span><span class="note-b"></span></div><div><h3>${esc(N.cards[1].title)}</h3><p>${esc(N.cards[1].text)}</p></div></div>
      </div>`;

    $("#about").innerHTML = `<p class="kicker rv">${esc(C.about.kicker)}</p><h2 class="statement rv" id="about-h">${esc(C.about.kicker)}</h2>` +
      `<div class="about rv"><ul>${C.about.items.map(t => `<li>${icon("info")}<span>${esc(t)}</span></li>`).join("")}</ul></div>`;
    // About has no separate statement, so keep one heading: drop the kicker duplicate.
    $("#about .kicker").remove();

    const F = C.footer;
    $("#contact").innerHTML = `<div class="foot-in">
      <p class="closing">${esc(F.closing)}</p>
      <div class="foot-acts">
        <a class="btn fill" href="${esc(L.email)}">${icon("mail")}${esc(F.email)}</a>
        <a class="btn" href="${esc(L.linkedin)}" target="_blank" rel="noopener">${esc(F.linkedin)}${icon("open_in_new")}</a>
        ${L.resume ? `<a class="btn" href="${esc(L.resume)}" target="_blank" rel="noopener">${icon("description")}${esc(F.resume)}</a>` : `<a class="btn" role="link" aria-disabled="true" title="${esc(F.resumePending)}">${icon("description")}${esc(F.resume)}</a>`}
      </div>
      <div class="fine"><p>${esc(F.credit)}</p><p>${esc(F.rights)}</p><p>${esc(F.unofficial)}</p></div></div>`;

    initHero(C);
    initTimeline(C);
    initTabs(C);
    initMedia(C);
    initScroll(sectionsOrder, titles);
  }

  /* ---------------- hero: poster gate, iframe, guided tour ---------------- */
  function initHero(C) {
    const H = C.hero, appUrl = C.links.app;
    const wrap = $("#frameWrap"), poster = $("#poster"), gate = $("#gate"), cap = $("#liveCap");
    const steps = $$("#tourList li");
    let frame = null, ready = false, queue = [], current = 0;
    const done = new Set();

    // Phone: the poster is a gate to full-screen /app/, with frosted glass (solid on weak devices).
    const weak = () => RM.matches || navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const applyMode = () => {
      const ph = PHONE.matches;
      $$("#tourList [data-desk]").forEach(b => b.hidden = ph);
      $$("#tourList [data-phone]").forEach(a => a.hidden = !ph);
      if (!poster.isConnected) return;
      $("#gateL").textContent = ph ? H.posterCtaMobile : H.posterCta;
      $("#gateSub").hidden = !ph;
      gate.classList.toggle("solid", ph && weak());
      poster.setAttribute("aria-label", ph ? `${H.posterCtaMobile}: opens the prototype full screen` : `${H.posterCta}: load the live prototype`);
    };
    applyMode(); PHONE.addEventListener?.("change", applyMode);

    const fit = () => {
      if (!frame) return;
      const avail = Math.max(420, innerHeight - 250), s = Math.min(1, avail / 780, wrap.clientWidth / 380);
      frame.style.transform = `scale(${s})`;
      wrap.style.height = Math.round(780 * s) + "px";
      wrap.style.width = Math.round(380 * s) + "px";
    };
    const send = m => { if (ready && frame) frame.contentWindow.postMessage(m, location.origin); else queue.push(m); };
    const load = () => {
      if (frame) return;
      frame = document.createElement("iframe");
      frame.src = appUrl + "?embed=1";
      frame.title = "Pause Before You Pay, live prototype";
      frame.allow = "autoplay";
      poster.replaceWith(frame);
      fit(); addEventListener("resize", fit);
      $$(".ctrls .chip").forEach(c => c.disabled = false);
    };
    window.addEventListener("message", e => {
      if (e.origin !== location.origin || !frame || e.source !== frame.contentWindow) return;
      const m = e.data || {};
      if (m.type === "ready") { ready = true; queue.splice(0).forEach(send); }
      else if (m.type === "beat") cap.textContent = m.text || (m.i >= 4 ? "Choice: decide, or tap Replay to hear it again." : H.captionIdle);
      else if (m.type === "state") {
        $$(".ctrls [data-scn]").forEach(b => b.setAttribute("aria-pressed", b.dataset.scn === m.scn));
        $$(".ctrls [data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === m.lang));
        if (m.screen !== "pause") cap.textContent = m.screen === "start" ? "Tap Pay to begin. The Pause plays before the secret number." : H.captionIdle;
      }
      else if (m.type === "tour:done") { done.add(+m.step); paint(); }
    });

    const paint = () => steps.forEach(li => {
      const n = +li.dataset.step, b = li.querySelector("[data-desk]");
      li.classList.toggle("done", done.has(n) && n !== current);
      b.toggleAttribute("aria-current", n === current); if (n === current) b.setAttribute("aria-current", "step");
      b.querySelector("small").dataset.state = done.has(n) ? "done" : "";
    });
    const goStep = n => {
      current = n; load(); send({ type: "tour:go", step: n }); paint();
    };

    poster.addEventListener("click", () => {
      if (PHONE.matches) { location.href = appUrl + "?tour=1"; return; }
      load();
    });
    $$("#tourList [data-desk]").forEach(b => b.addEventListener("click", () => goStep(+b.dataset.step)));
    $("#freeB").addEventListener("click", () => {
      if (PHONE.matches) { location.href = appUrl; return; }
      current = 0; paint(); load(); send({ type: "tour:reset" });
    });
    $$(".ctrls .chip").forEach(c => {
      c.disabled = true;
      c.addEventListener("click", () => {
        const o = { type: "set" };
        if (c.dataset.scn) o.scn = c.dataset.scn; else o.lang = c.dataset.lang;
        send(o);
      });
    });
    // Loading the prototype from the chips: first tap on the poster enables them.
    // Phone tour row: Prev / Next scroll the snap row.
    const row = $("#tourList");
    const by = dir => { const w = row.firstElementChild.getBoundingClientRect().width + 10; row.scrollBy({ left: dir * w, behavior: RM.matches ? "auto" : "smooth" }); };
    $("#tourPrev").addEventListener("click", () => by(-1));
    $("#tourNext").addEventListener("click", () => by(1));
  }

  /* ---------------- timeline scrubber ---------------- */
  function initTimeline(C) {
    const beats = C.how.beats, range = $("#tlRange"), out = $("#tlOut"), grid = $("#tlGrid"), play = $("#tlPlay");
    const head = document.createElement("span"); head.className = "tl-heads"; head.innerHTML = '<span class="tl-head"></span>';
    grid.appendChild(head);
    const total = +range.max;
    const update = () => {
      const t = +range.value, i = beats.findIndex(b => t >= b.from && t < b.to), bi = i < 0 ? beats.length - 1 : i, b = beats[bi];
      head.firstChild.style.left = (t / total * 100) + "%";
      $$("i[data-b]", grid).forEach(el => el.classList.toggle("on", +el.dataset.b === bi));
      $$("i[data-from]", grid).forEach(el => el.classList.toggle("on", t >= +el.dataset.from && t < +el.dataset.to));
      out.innerHTML = `<span class="tl-ms">${(t / 1000).toFixed(1)} s · beat ${bi + 1} of ${beats.length}</span><b>${esc(b.name)}</b>${esc(b.text)}`;
    };
    // Position the playhead layer over the bars only (rows span grid column 2).
    const place = () => { const bar = $(".tl-bar", grid), last = $$(".tl-bar", grid).pop(); if (!bar) return;
      const g = grid.getBoundingClientRect(), a = bar.getBoundingClientRect(), z = last.getBoundingClientRect();
      Object.assign(head.style, { left: (a.left - g.left) + "px", width: a.width + "px", top: (a.top - g.top) + "px", height: (z.bottom - a.top) + "px", right: "auto", bottom: "auto" }); };
    range.addEventListener("input", update);
    let raf = 0;
    play.addEventListener("click", () => {
      cancelAnimationFrame(raf);
      if (RM.matches) { range.value = 0; update(); return; }
      const t0 = performance.now(); const f = n => { const t = Math.min(total, n - t0); range.value = t; update(); if (t < total) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
    });
    place(); addEventListener("resize", place); update();
  }

  /* ---------------- tabs (ARIA, arrow keys) ---------------- */
  function initTabs(C) {
    const tabs = $$("#built [role=tab]");
    const select = (i, focus) => tabs.forEach((t, j) => {
      const on = i === j; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      $("#panel-" + j).hidden = !on; if (on && focus) t.focus();
    });
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", e => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
        if (e.key === "Home") { e.preventDefault(); select(0, true); } if (e.key === "End") { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
    const fl = $("#figmaLoad");
    if (fl) fl.addEventListener("click", () => {
      if (PHONE.matches && C.links.figmaOpen) { window.open(C.links.figmaOpen, "_blank", "noopener"); return; }
      $("#figmaBox").innerHTML = `<iframe src="${esc(C.links.figmaEmbed)}" title="Figma file" allowfullscreen loading="lazy"></iframe>`;
    });
  }

  /* ---------------- lightbox + video modal ---------------- */
  function initMedia(C) {
    const lb = $("#lightbox"), vb = $("#videoBox");
    const open = (d, title, html) => { d.querySelector(".dlg-bar p").textContent = title; d.querySelector(".lb-body").innerHTML = html; d.showModal(); };
    [lb, vb].forEach(d => {
      d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
      d.addEventListener("close", () => { d.querySelector(".lb-body").innerHTML = ""; });
    });
    $$("[data-shot]").forEach(b => b.addEventListener("click", () => {
      const s = C.built.screens[+b.dataset.shot];
      open(lb, s.title, s.src ? `<img src="${esc(s.src)}" alt="${esc(s.title)} screen">` : `<p class="muted">${esc(C.built.screenPlaceholder)}</p>`);
    }));
    $$("[data-vid]").forEach(b => b.addEventListener("click", () => {
      const v = C.watch.videos[+b.dataset.vid];
      if (!v.src) return;
      open(vb, v.title, `<video controls playsinline preload="metadata" ${v.poster ? `poster="${esc(v.poster)}"` : ""}><source src="${esc(v.src)}" type="video/mp4">${v.captions ? `<track kind="captions" src="${esc(v.captions)}" srclang="en" label="Captions" default>` : ""}</video>`);
    }));
  }

  /* ---------------- scroll: progress, scroll-spy, reveals ---------------- */
  function initScroll(ids, titles) {
    const bar = $("#progress"), now = $("#topNow");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
        bar.style.transform = `scaleX(${p})`; ticking = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();

    const links = id => $$(`.toc a[href="#${id}"], .top-nav a[href="#${id}"]`);
    const navMap = { why: "why", who: "why", how: "why", focus: "why", built: "built", watch: "built", process: "process", next: "next", about: "next" };
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        $$(".toc a, .top-nav a").forEach(a => a.removeAttribute("aria-current"));
        links(id).forEach(a => a.setAttribute("aria-current", "true"));
        links(navMap[id] || id).forEach(a => a.setAttribute("aria-current", "true"));
        now.textContent = id === "prototype" ? "" : titles[id] || "";
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["prototype", ...ids].forEach(id => { const el = document.getElementById(id); el && spy.observe(el); });

    const rv = $$(".rv");
    if (!("IntersectionObserver" in window) || RM.matches) { rv.forEach(el => el.classList.add("in")); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -10% 0px" });
    rv.forEach(el => io.observe(el));
    // Flow chips and process line light up when their block enters.
  }
})();
