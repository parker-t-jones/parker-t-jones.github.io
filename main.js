/* Renders the page from SITE in content.js. You shouldn't need to edit this file. */
(function () {
  const S = window.SITE || SITE;
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(c));
    }
    return node;
  }
  function svgIcon(d, cls) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", cls);
    const path = document.createElementNS(ns, "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", d);
    svg.appendChild(path);
    return svg;
  }
  const ARROW_L = "M10.3 2.3 4.6 8l5.7 5.7 1.4-1.4L7.4 8l4.3-4.3z";
  const ARROW_R = "M5.7 2.3 4.3 3.7 8.6 8l-4.3 4.3 1.4 1.4L11.4 8z";
  const ROTATE_3D = "M8 2.5A5.5 5.5 0 1 0 13.4 9h-1.9A3.7 3.7 0 1 1 8 4.3h1.3L7.9 5.7l1.2 1.2L12.5 3.4 9.1 0 7.9 1.2l1.3 1.3z";

  const slug = (s) => s.toLowerCase().replace(/[“”"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const alias = (p) => p.cmd || slug(p.title).split("-").slice(0, 2).join("-");
  const isPhone = (p, img) => img.kind === "phone" || (!img.kind && p.imageLayout === "phone");
  const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  /* ---------- Header ---------- */
  const first = S.name.split(" ")[0].toLowerCase();
  $("brand-name").textContent = S.name;
  $("name-text").textContent = S.name;
  $("hero-eyebrow").textContent = S.eyebrow || "";
  if (S.photo && S.photo.src) {
    $("avatar-img").src = S.photo.src;
    $("avatar-img").alt = S.photo.alt || S.name;
    $("avatar").hidden = false;
    $("portrait-img").src = S.photo.src;
    $("portrait-img").alt = S.photo.alt || S.name;
    $("portrait").hidden = false;
    $("hero").classList.add("has-portrait");
  }
  $("headline").textContent = S.headline;
  $("intro").textContent = S.intro;
  if (S.availability) {
    $("availability").append(el("span", { class: "status-dot", "aria-hidden": "true" }), el("span", { text: S.availability }));
  } else {
    $("availability").hidden = true;
  }

  (S.focus || []).forEach((f) => $("focus").append(el("li", { text: f })));
  if (!(S.focus || []).length) $("focus").hidden = true;

  /* ---------- At-a-glance facts (for a quick skim) ---------- */
  (S.facts || []).forEach((f) => {
    const value = String(f.value).replace("{projects}", S.projects.length);
    $("facts").append(el("li", { class: "fact" }, el("b", { class: "fact-value", text: value }), el("span", { class: "fact-label", text: f.label })));
  });
  if (!(S.facts || []).length) $("facts").hidden = true;

  function contactLinks() {
    const c = S.contact || {};
    const out = [];
    if (c.email) out.push(el("a", { class: "btn btn-primary", href: "mailto:" + c.email }, "Email me"));
    if (c.resume) out.push(el("a", { class: "btn", href: c.resume, target: "_blank", rel: "noopener" }, "Resume (PDF)"));
    if (c.linkedin) out.push(el("a", { class: "btn", href: c.linkedin, target: "_blank", rel: "noopener" }, "LinkedIn"));
    if (c.github) out.push(el("a", { class: "btn", href: c.github, target: "_blank", rel: "noopener" }, "GitHub"));
    return out;
  }
  $("contact-row").append(...contactLinks());
  $("contact-row-footer").append(...contactLinks());
  {
    const c = S.contact || {};
    const cta = c.resume
      ? el("a", { class: "btn btn-sm btn-primary", href: c.resume, target: "_blank", rel: "noopener" }, "Resume")
      : c.email ? el("a", { class: "btn btn-sm btn-primary", href: "mailto:" + c.email }, "Email me") : null;
    if (cta) $("topbar-cta").append(cta);
    if (c.email) $("footer-sub").append("The fastest way to reach me is ", el("a", { href: "mailto:" + c.email, text: c.email }), ".");
  }
  $("footer-small").textContent = "© " + new Date().getFullYear() + " " + S.name + [S.location].filter(Boolean).map((l) => "  ·  " + l).join("");

  /* ---------- Education ---------- */
  const e = S.education;
  if (e) {
    const rows = [
      ["School", e.school],
      ["Degree", e.degree],
      ["GPA", e.gpa, "hl"],
      ["Graduation", e.graduation],
    ];
    rows.forEach(([k, v, cls]) => {
      if (!v) return;
      $("edu-list").append(el("div", { class: "kv-row" }, el("dt", { text: k }), el("dd", { class: cls || null, text: v })));
    });
    if ((e.coursework || []).length) {
      $("edu-list").append(el("div", { class: "kv-row" }, el("dt", { text: "Coursework" }),
        el("dd", {}, el("details", { class: "m-collapse", open: "" },
          el("summary", {}, el("span", { class: "open-label", text: "Show " + e.coursework.length + " courses" }), el("span", { class: "close-label", text: "Hide courses" })),
          el("ul", { class: "course-list" }, e.coursework.map((x) => el("li", { text: x })))))));
    }
  }

  /* ---------- Shared bits ---------- */
  function tagPills(p) {
    return (p.tags || []).length
      ? el("span", { class: "tag-pills" }, p.tags.map((t) => el("span", { class: "tag-pill", text: t })))
      : null;
  }
  function stack(p) {
    return p.stack && p.stack.length
      ? el("ul", { class: "stack", "aria-label": "Tools and technologies" }, p.stack.map((s) => el("li", { text: s })))
      : null;
  }
  function links(p, which) {
    // which: "live" = only primary (live app) links, "rest" = the others, undefined = all
    const ls = (p.links || []).filter((l) => l && l.url && (!which || (which === "live") === !!l.primary));
    return ls.length
      ? el("div", { class: "proj-links" + (which === "live" ? " proj-links-live" : "") },
          ls.map((l) => el("a", { class: "proj-link" + (l.primary ? " is-primary" : ""), href: l.url, target: "_blank", rel: "noopener" },
            el("span", { class: "link-label" }, l.label || "link"),
            el("span", { class: "link-host" }, host(l.url)))))
      : null;
  }
  function imgButton(p, images, i, cls) {
    const img = images[i];
    return el("button", {
        type: "button", class: "img-open " + (cls || "") + (isPhone(p, img) ? " is-phone" : ""),
        "data-project": slug(p.title), "data-index": String(i),
        "aria-label": (img.models ? "Open rotatable 3D model " : "View image ") + (i + 1) + " of " + images.length + ": " + (img.alt || p.title) },
      el("img", { src: img.src, alt: img.alt || "", loading: "lazy", decoding: "async" }),
      img.models ? el("span", { class: "badge-3d", "aria-hidden": "true" }, svgIcon(ROTATE_3D, "badge-3d-icon"), el("span", { class: "badge-3d-text", text: "Rotate in 3D" })) : null);
  }
  function media(p, images) {
    if (!images.length) return null;
    const lead = [];
    if (isPhone(p, images[0])) {
      for (let i = 0; i < images.length && lead.length < 3 && isPhone(p, images[i]); i++) lead.push(i);
    } else lead.push(0);
    const rest = images.map((_, i) => i).filter((i) => !lead.includes(i));
    const shown = rest.slice(0, 6), hidden = rest.length - shown.length;
    const cap = images[lead[0]].caption;
    // phones: one swipeable row of every image, with a counter
    const swipe = images.length
      ? el("div", { class: "swipe" },
          el("div", { class: "swipe-track", tabindex: "-1" }, images.map((_, i) => imgButton(p, images, i, "swipe-img"))),
          images.length > 1 ? el("p", { class: "swipe-meta" }, el("span", { class: "swipe-count", text: "1 / " + images.length }), el("span", { class: "dim", text: " · swipe for more" })) : null)
      : null;
    if (swipe && images.length > 1) {
      const track = swipe.firstChild, count = swipe.querySelector(".swipe-count");
      track.addEventListener("scroll", () => {
        const items = [...track.children];
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0, bd = Infinity;
        items.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
        count.textContent = (best + 1) + " / " + images.length;
      }, { passive: true });
    }
    return el("div", { class: "feat-media" }, swipe,
      el("figure", { class: "lead" + (lead.length > 1 ? " lead-phones" : "") },
        el("div", { class: "lead-row" }, lead.map((i) => imgButton(p, images, i, "lead-img"))),
        cap && lead.length === 1 ? el("figcaption", {}, el("span", { class: "dim" }, "// "), cap) : null),
      shown.length
        ? el("div", { class: "thumbs", role: "list", "aria-label": "More images" },
            shown.map((i, n) => {
              const b = imgButton(p, images, i, "thumb");
              b.setAttribute("role", "listitem");
              if (n === shown.length - 1 && hidden > 0) b.append(el("span", { class: "more-count", text: "+" + hidden }));
              return b;
            }))
        : null,
      images.length > 1
        ? el("button", { type: "button", class: "view-all", "data-project": slug(p.title), "data-index": "0" },
            "view all " + images.length + " images →")
        : null);
  }

  // On phones, long write-ups fold into a "Show details" dropdown; on wider
  // screens they're always open (see syncCollapses below).
  function collapse(...args) {
    const n = args.pop();
    return el("details", { class: "m-collapse feat-details", open: "" },
      el("summary", {}, el("span", { class: "open-label", text: "Show details" + (n ? " · " + n + " points" : "") }),
        el("span", { class: "close-label", text: "Hide details" })),
      el("div", { class: "m-collapse-body" }, args.flat()));
  }

  /* ---------- Selected work: one pane per project ---------- */
  const galleries = {};
  const featured = S.projects.filter((p) => p.featured);
  const others = S.projects.filter((p) => !p.featured);

  const status = (p) => (/present/i.test(p.dates || "") ? "Ongoing" : "Completed");
  featured.forEach((p, n) => {
    const images = (p.images || []).filter((i) => i && i.src);
    galleries[slug(p.title)] = { project: p, images };
    const bullets = p.bullets || [];
    const top = bullets.slice(0, 3), extra = bullets.slice(3);
    const m = media(p, images);
    const bulletBlock = [
      top.length ? el("ul", { class: "bullets" }, top.map((b) => el("li", { text: b }))) : null,
      extra.length
        ? el("details", { class: "more-detail" },
            el("summary", {}, el("span", { class: "open-label" }, "+ " + extra.length + " more"),
              el("span", { class: "close-label" }, "− less")),
            el("ul", { class: "bullets" }, extra.map((b) => el("li", { text: b }))))
        : null,
    ];
    const head = [
      el("h3", { class: "feat-title", text: p.title }),
      p.role ? el("p", { class: "role", text: p.role }) : null,
      p.subtitle ? el("p", { class: "sub", text: p.subtitle }) : null,
      p.summary ? el("p", { class: "summary", text: p.summary }) : null,
      links(p, "live"),
    ];
    const pane = el("article", { class: "pane feat reveal" + (m ? "" : " no-media"), id: slug(p.title), "data-tags": (p.tags || []).join("|") },
      el("div", { class: "pane-bar" },
        el("span", { class: "feat-num", text: String(n + 1).padStart(2, "0") }),
        el("span", { class: "status status-" + status(p).toLowerCase(), text: status(p) }),
        tagPills(p),
        el("span", { class: "feat-dates", text: p.dates })),
      m
        ? el("div", { class: "pane-body" },
            el("div", { class: "feat-head" }, head), m,
            el("div", { class: "feat-body" }, collapse(bulletBlock, stack(p), bullets.length), links(p, "rest")))
        : el("div", { class: "pane-body" },
            el("div", { class: "feat-head" }, head, links(p, "rest")),
            el("div", { class: "feat-side" }, collapse(bulletBlock, stack(p), bullets.length))));
    $("work-list").append(pane);
  });

  /* ---------- More projects: an `ls -l` listing that expands ---------- */
  if (!others.length) $("more").hidden = true;
  others.forEach((p) => {
    const images = (p.images || []).filter((i) => i && i.src);
    galleries[slug(p.title)] = { project: p, images };
    $("more-list").append(
      el("details", { class: "ls-row", id: slug(p.title), "data-tags": (p.tags || []).join("|") },
        el("summary", {},
          el("span", { class: "ls-desc" }, el("span", { class: "ls-title", text: p.title }), " ", tagPills(p), el("span", { class: "ls-summary", text: p.summary || "" })),
          el("span", { class: "ls-date", text: p.dates })),
        el("div", { class: "ls-body" },
          el("p", { class: "role", text: p.role }),
          images.length ? el("div", { class: "card-thumbs" }, images.slice(0, 4).map((_, i) => imgButton(p, images, i, "thumb"))) : null,
          p.bullets && p.bullets.length ? el("ul", { class: "bullets" }, p.bullets.map((b) => el("li", { text: b }))) : null,
          stack(p), links(p))));
  });

  /* ---------- Experience log ---------- */
  (S.experience || []).forEach((x) => {
    $("experience-list").append(
      el("article", { class: "log-entry reveal" },
        el("div", { class: "log-head" },
          el("div", {},
            el("h3", { class: "log-title", text: x.role }),
            el("p", { class: "log-org", text: x.title })),
          el("span", { class: "log-time", text: x.dates })),
        el("ul", { class: "bullets" }, (x.bullets || []).map((b) => el("li", { text: b })))));
  });

  /* ---------- Skills as YAML ---------- */
  (S.skills || []).forEach((g) => {
    $("skill-list").append(
      el("div", { class: "yaml-row" },
        el("dt", { text: g.group }),
        el("dd", {}, el("details", { class: "m-collapse", open: "" },
          el("summary", {}, el("span", {}, el("b", { text: g.group }), el("span", { class: "dim", text: "  " + g.items.length })),
            el("span", { class: "visually-hidden", text: " skills" })),
          el("ul", {}, g.items.map((i) => el("li", { text: i })))))));
  });

  /* ---------- Image viewer ---------- */
  const vImg = el("img", { class: "viewer-img", alt: "" });
  const vCap = el("p", { class: "viewer-cap" });
  const vCount = el("span", { class: "dim" });
  const vTitle = el("span", {});
  const prev = el("button", { type: "button", class: "viewer-nav", "aria-label": "Previous image" }, svgIcon(ARROW_L, "nav-icon"));
  const next = el("button", { type: "button", class: "viewer-nav", "aria-label": "Next image" }, svgIcon(ARROW_R, "nav-icon"));
  const close = el("button", { type: "button", class: "viewer-close" }, "close [esc]");
  // 3D model stage (used when an image entry has `models`)
  const mStage = el("div", { class: "model3d-stage" });
  const mStatus = el("p", { class: "model3d-status", "aria-live": "polite" });
  const mChips = el("div", { class: "model3d-chips", role: "group", "aria-label": "Choose a part" });
  const mHint = el("p", { class: "model3d-hint" });
  // tools: explode slider, section cut, selected-part readout
  const mExplode = el("input", { type: "range", min: "0", max: "100", value: "0", class: "m3d-range", "aria-label": "Explode parts" });
  const mExplodeRow = el("label", { class: "m3d-tool" }, el("span", { class: "m3d-tool-name", text: "Explode" }), mExplode);
  const mSection = el("input", { type: "range", min: "0", max: "100", value: "100", class: "m3d-range", "aria-label": "Section cut position" });
  const mAxes = el("span", { class: "m3d-axes", role: "group", "aria-label": "Cut direction" },
    ["X", "Y", "Z"].map((a, k) => el("button", { type: "button", class: "m3d-axis", "data-axis": String(k), "aria-pressed": String(k === 0), text: a })));
  const mSectionRow = el("div", { class: "m3d-tool" }, el("span", { class: "m3d-tool-name", text: "Section" }), mSection, mAxes);
  const mPart = el("p", { class: "m3d-part", "aria-live": "polite" });
  const mIsolate = el("button", { type: "button", class: "m3d-btn", "aria-pressed": "false", text: "Show only this part" });
  const mReset = el("button", { type: "button", class: "m3d-btn", text: "Reset view" });
  const mTools = el("div", { class: "m3d-tools" }, mExplodeRow, mSectionRow,
    el("div", { class: "m3d-partrow" }, mPart, mIsolate, mReset));
  const mHost = el("div", { class: "model3d", hidden: "" }, mStage, mStatus, mChips, mTools, mHint);
  let m3d = null, mParts = 0, mPartNames = null, mAxis = 0;
  mExplode.addEventListener("input", () => { if (m3d) m3d.setExplode(+mExplode.value / 100); });
  mSection.addEventListener("input", () => { if (m3d) m3d.setSection(+mSection.value / 100, mAxis); });
  mAxes.addEventListener("click", (ev) => {
    const b = ev.target.closest(".m3d-axis");
    if (!b) return;
    mAxis = +b.dataset.axis;
    mAxes.querySelectorAll(".m3d-axis").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (+mSection.value >= 100) mSection.value = "50"; // picking an axis turns the cut on
    if (m3d) m3d.setSection(+mSection.value / 100, mAxis);
  });
  mIsolate.addEventListener("click", () => { if (m3d) m3d.isolate(mIsolate.getAttribute("aria-pressed") !== "true"); });
  mReset.addEventListener("click", () => { if (m3d) m3d.reset(); mSection.value = "100"; });
  function partName(i) {
    return (mPartNames && mPartNames[i]) || "Part " + (i + 1) + " of " + mParts;
  }
  function onPartSelect(i, isolated) {
    mIsolate.hidden = i < 0;
    mIsolate.setAttribute("aria-pressed", String(!!isolated));
    mIsolate.textContent = isolated ? "Show all parts" : "Show only this part";
    mPart.textContent = mParts < 2 ? "Single part · use Section to see inside"
      : i < 0 ? mParts + " parts · click one to select it" : partName(i) + (isolated ? " (shown alone)" : "");
  }
  const viewer = el("dialog", { class: "viewer", "aria-label": "Image viewer" },
    el("div", { class: "viewer-top" }, el("p", { class: "viewer-title" }, vTitle, "  ", vCount), close),
    el("div", { class: "viewer-stage" }, prev, el("figure", { class: "viewer-fig" }, vImg, mHost, vCap), next));
  function showModel(set, k) {
    const mdl = set[k];
    mChips.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", String(n === k)));
    mPartNames = mdl.parts || null;
    mSection.value = "100"; mExplode.value = "0";
    if (m3d) m3d.show(mdl.src, { yaw: mdl.yaw, pitch: mdl.pitch, label: "3D model: " + mdl.label });
    if (mdl.note) { vCap.textContent = mdl.note; vCap.hidden = false; }
  }
  function stop3d() { if (m3d) { m3d.destroy(); m3d = null; } mHost.hidden = true; vImg.hidden = false; }
  document.body.append(viewer);
  let current = null, idx = 0;
  function show(i) {
    const n = current.images.length;
    idx = (i + n) % n;
    const img = current.images[idx];
    vImg.src = img.src; vImg.alt = img.alt || "";
    vImg.classList.toggle("is-phone", isPhone(current.project, img));
    vCap.textContent = img.caption || ""; vCap.hidden = !img.caption;
    if (img.models && window.Model3D && window.Model3D.supported) {
      vImg.hidden = true; mHost.hidden = false;
      if (!m3d) m3d = window.Model3D.create(mStage, {
        onState: (st, info) => {
          mStatus.textContent = st === "loading" ? "Loading 3D model…" : st === "error" ? "Couldn't load the 3D model." : "";
          if (st === "ready") {
            mParts = info.parts;
            mExplodeRow.hidden = mParts < 2;
            mHint.textContent = mParts > 1
              ? "Drag to rotate · scroll or pinch to zoom · click a part to select it, double-click to show it alone"
              : "Drag to rotate · scroll or pinch to zoom · double-click to reset";
            onPartSelect(-1, false);
          }
        },
        onSelect: onPartSelect,
        onExplode: (v) => { mExplode.value = String(Math.round(v * 100)); },
      });
      mChips.textContent = "";
      img.models.forEach((mdl, k) => {
        const b = el("button", { type: "button", class: "model3d-chip", "aria-pressed": "false", text: mdl.label });
        b.addEventListener("click", () => showModel(img.models, k));
        mChips.append(b);
      });
      mChips.hidden = img.models.length < 2;
      showModel(img.models, 0);
    } else stop3d();
    vTitle.textContent = "~/projects/" + alias(current.project);
    vCount.textContent = n > 1 ? "[" + (idx + 1) + "/" + n + "]" : "";
    prev.hidden = next.hidden = n < 2;
  }
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".img-open, .view-all");
    if (!btn) return;
    current = galleries[btn.dataset.project];
    if (!current || !current.images.length) return;
    show(Number(btn.dataset.index) || 0);
    if (typeof viewer.showModal === "function") viewer.showModal();
    else window.open(current.images[idx].src, "_blank", "noopener");
  });
  prev.addEventListener("click", () => show(idx - 1));
  next.addEventListener("click", () => show(idx + 1));
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", stop3d);
  viewer.addEventListener("click", (ev) => {
    if (ev.target === viewer || ev.target.classList.contains("viewer-stage")) viewer.close();
  });
  viewer.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") { ev.preventDefault(); show(idx - 1); }
    if (ev.key === "ArrowRight") { ev.preventDefault(); show(idx + 1); }
  });
  let tx = null;
  viewer.addEventListener("touchstart", (ev) => { tx = ev.target.closest(".model3d") ? null : ev.touches[0].clientX; }, { passive: true });
  viewer.addEventListener("touchend", (ev) => {
    if (tx === null) return;
    const dx = ev.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- Boot log ---------- */
  const t = (n) => "[" + n.toFixed(3) + "]";
  const bootLines = [
    [t(0.000), "booting " + first + "-os ", el("span", { class: "dim" }, "(duke ece+cs)")],
    [t(0.114), "i2c0: VL53L8CX time-of-flight array ", el("span", { class: "ok" }, "ok")],
    [t(0.208), "ble0: nRF52840 haptic link ", el("span", { class: "ok" }, "ok")],
    [t(0.296), "mounting ~/projects (" + S.projects.length + " entries) ", el("span", { class: "ok" }, "ok")],
    [t(0.371), "gpa=" + S.education.gpa + "  grad=" + S.education.graduation.replace(/^Expected\s*/i, "").toLowerCase()],
    [t(0.430), "ready. type ", el("kbd", {}, "help"), " or tap a command below"],
  ];
  bootLines.forEach((parts, i) =>
    $("boot").append(el("li", { style: "--i:" + i }, el("span", { class: "dim" }, parts[0] + " "), parts.slice(1))));

  /* ---------- Shell ---------- */
  const out = $("console-out");
  const input = $("prompt");
  const body = $("console-body");
  const all = S.projects;
  const history = [];
  let hpos = 0;

  function print(...lines) {
    lines.forEach((l) => out.append(el("div", { class: "out-line" }, l)));
    body.scrollTop = body.scrollHeight;
  }
  function echo(cmd) { print(el("span", {}, el("span", { class: "ps1" }, "parker@duke:~$ "), cmd)); }
  function go(target, after) {
    const node = typeof target === "string" ? document.getElementById(target) : target;
    if (!node) return;
    if (node.closest("[data-filtered-out]") || node.hasAttribute("data-filtered-out")) setFilter("All");
    if (node.tagName === "DETAILS") node.open = true;
    node.classList.add("is-visible");
    if (window.matchMedia("(max-width: 760px)").matches) closeTerm();
    node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    node.classList.remove("flash"); void node.offsetWidth; node.classList.add("flash");
    if (after) after();
  }
  function findProject(q) {
    q = slug(q || "");
    if (!q) return null;
    return all.find((p) => alias(p) === q) || all.find((p) => alias(p).startsWith(q)) || all.find((p) => slug(p.title).includes(q));
  }
  const c = S.contact || {};
  const featuredP = all.filter((p) => p.featured);
  const otherP = all.filter((p) => !p.featured);

  /* --- a tiny read-only file system for the commands shown on the page --- */
  const pad = (t, n) => (t + ":").padEnd(n, " ");
  function jumpLink(id, label) {
    const a = el("a", { href: "#" + id, class: "ls-link", text: label || "↳ jump to section" });
    a.addEventListener("click", (ev) => { ev.preventDefault(); go(id); });
    return a;
  }
  function runLink(cmd, label, cls) {
    const a = el("a", { href: "#", class: cls || "ls-link", text: label });
    a.addEventListener("click", (ev) => { ev.preventDefault(); run(cmd); input.focus({ preventScroll: true }); });
    return a;
  }
  function catEducation() {
    const e = S.education || {};
    print(
      el("span", {}, el("span", { class: "dim", text: pad("school", 12) }), e.school || ""),
      el("span", {}, el("span", { class: "dim", text: pad("degree", 12) }), e.degree || ""),
      el("span", {}, el("span", { class: "dim", text: pad("gpa", 12) }), el("b", { class: "ok", text: e.gpa || "" })),
      el("span", {}, el("span", { class: "dim", text: pad("graduating", 12) }), (e.graduation || "").replace(/^Expected\s*/i, "")),
      el("span", {}, el("span", { class: "dim", text: pad("coursework", 12) }), (e.coursework || []).join(", ")),
      jumpLink("education"));
  }
  function catSkills() {
    print(...(S.skills || []).map((g) =>
      el("span", {}, el("b", { class: "cmd-name", text: slug(g.group).replace(/-/g, "_") + ": " }),
        el("span", { class: "dim", text: "[" }), g.items.join(", "), el("span", { class: "dim", text: "]" }))),
      jumpLink("skills"));
  }
  function tailExperience() {
    (S.experience || []).forEach((x) => print(
      el("span", {}, el("span", { class: "dim", text: "[" + x.dates + "] " }), el("span", { class: "ok", text: "INFO " }),
        el("b", { class: "cmd-name", text: x.title }), el("span", { class: "dim", text: " · " + x.role })),
      ...(x.bullets || []).map((b) => "  › " + b)));
    print(jumpLink("experience"));
  }
  function contactSh() {
    print(...[["email", c.email && "mailto:" + c.email, c.email], ["linkedin", c.linkedin, c.linkedin && host(c.linkedin)],
        ["github", c.github, c.github && host(c.github)], ["resume", c.resume, c.resume && "resume.pdf"]]
      .filter((r) => r[1])
      .map(([k, href, label]) => el("span", {}, el("span", { class: "dim", text: pad(k, 10) }),
        el("a", { href, target: href.startsWith("mailto") ? null : "_blank", rel: "noopener", text: label }))));
  }
  function catProject(p) {
    const b = (p.bullets || []).slice(0, 3);
    print(
      el("b", { class: "cmd-name", text: "# " + p.title }),
      el("span", { class: "dim", text: p.role + "  ·  " + p.dates }),
      p.summary || "",
      ...b.map((x) => "  › " + x),
      ...((p.links || []).filter((l) => l.url).map((l) => el("span", {}, "  ↗ ",
        el("a", { href: l.url, target: "_blank", rel: "noopener", text: l.label || host(l.url) })))),
      jumpLink(slug(p.title), "↳ open " + alias(p) + " on the page"));
  }

  const FILES = {
    "education.txt": { mode: "-rw-r--r--", desc: "school, gpa, coursework", cat: catEducation },
    "experience.log": { mode: "-rw-r--r--", desc: "work & leadership", cat: tailExperience },
    "skills.yaml": { mode: "-rw-r--r--", desc: "languages, hardware, tools", cat: catSkills },
    "contact.sh": { mode: "-rwxr-xr-x", desc: "email, linkedin, github", cat: contactSh, exec: contactSh },
  };
  if (c.resume) FILES["resume.pdf"] = { mode: "-rw-r--r--", desc: "one page", cat: () => commands.resume(), exec: () => commands.resume() };

  // turn "~/projects/other/safelifts-simulator/" etc. into a node
  function resolve(path) {
    let q = (path || "").trim().replace(/^\/home\/parker\/?/, "~/").replace(/^~\/?/, "").replace(/^\.\/?/, "").replace(/\/+$/, "");
    if (q === "" || q === "~") return { type: "home" };
    if (q === "projects") return { type: "projects" };
    if (q === "projects/other" || q === "other") return { type: "other" };
    if (FILES[q]) return { type: "file", name: q };
    const name = q.replace(/^projects\/(other\/)?/, "");
    if (name.includes("/")) return null;
    const p = findProject(name);
    return p ? { type: "project", project: p } : null;
  }
  function entry(name, long, mode, desc, onClick) {
    const link = typeof onClick === "string" ? runLink(onClick, name) : (() => {
      const a = el("a", { href: "#", class: "ls-link", text: name });
      a.addEventListener("click", (ev) => { ev.preventDefault(); onClick(); });
      return a;
    })();
    return long
      ? el("span", {}, el("span", { class: "dim", text: mode + "  " }), link, el("span", { class: "dim", text: "  " + desc }))
      : link;
  }
  function printEntries(items, long) {
    if (long) print(...items);
    else print(el("span", {}, ...items.flatMap((x, i) => (i ? ["   ", x] : [x]))));
  }
  function listProjects(list, long, prefix) {
    return list.map((p) => entry(alias(p) + "/", long, "drwxr-xr-x", p.dates + "  " + p.title,
      "cat " + prefix + alias(p)));
  }

  const commands = {
    help: () => print(
      "commands:",
      ...[
        ["whoami", "who I am"],
        ["ls [path] [-l]", "list files, e.g. ls ~/projects"],
        ["cat <file>", "print a file, e.g. cat education.txt"],
        ["tail experience.log", "work & leadership"],
        ["open <project>", "jump to a project, e.g. open pivot"],
        ["./contact.sh", "email, linkedin, github"],
        ["clear", "clear the screen"],
        ["exit", "close the terminal (or press Esc)"],
        ["theme [name|list]", "change colors, e.g. theme dracula"],
        ["sudo hire parker", "you know you want to"],
      ].map(([a, b]) => el("span", {}, "  ", el("b", { class: "cmd-name", text: a.padEnd(21, " ") }), el("span", { class: "dim", text: b }))),
      el("span", { class: "dim", text: "files: " + Object.keys(FILES).join("  ") + "  projects/" })),
    whoami: () => print(el("b", { text: S.name }), S.headline, el("span", { class: "dim", text: S.availability || "" })),
    pwd: () => print("/home/" + first),
    echo: (arg) => print(arg || ""),
    ls: (arg) => {
      const toks = (arg || "").split(/\s+/).filter(Boolean);
      const flags = toks.filter((t) => t.startsWith("-"));
      const long = flags.some((f) => /^-[a-z]*l/.test(f));
      const featuredOnly = flags.includes("--featured");
      const paths = toks.filter((t) => !t.startsWith("-"));
      const node = resolve(paths[0] || "");
      if (!node) return print("ls: cannot access '" + paths[0] + "': No such file or directory");
      if (node.type === "home") {
        const rows = Object.entries(FILES).map(([n, f]) => [n, entry(n, long, f.mode, f.desc, f.exec ? "./" + n : "cat " + n)]);
        rows.push(["projects/", entry("projects/", long, "drwxr-xr-x", all.length + " projects", "ls ~/projects")]);
        rows.sort((a, b) => a[0].localeCompare(b[0]));
        return printEntries(rows.map((r) => r[1]), long);
      }
      if (node.type === "projects") {
        const items = listProjects(featuredP, long, "~/projects/");
        if (!featuredOnly && otherP.length) items.push(entry("other/", long, "drwxr-xr-x", otherP.length + " more projects", "ls -l ~/projects/other"));
        return printEntries(items, long);
      }
      if (node.type === "other") return printEntries(listProjects(otherP, long, "~/projects/other/"), long);
      if (node.type === "file") return printEntries([entry(node.name, long, FILES[node.name].mode, FILES[node.name].desc, "cat " + node.name)], long);
      if (node.type === "project") return catProject(node.project);
    },
    cat: (arg) => {
      const target = (arg || "").split(/\s+/).filter((t) => !t.startsWith("-"))[0];
      if (!target) return print("usage: cat <file>   (try: cat education.txt)");
      const node = resolve(target);
      if (!node) return print("cat: " + target + ": No such file or directory");
      if (node.type === "file") return FILES[node.name].cat();
      if (node.type === "project") return catProject(node.project);
      return print("cat: " + target + ": Is a directory. try ls " + target);
    },
    tail: (arg) => commands.cat(arg),
    open: (arg) => {
      if (!arg) return print("usage: open <name>   (try: open pivot)");
      const node = resolve(arg);
      if (node && node.type === "file") return FILES[node.name].cat();
      const p = node && node.type === "project" ? node.project : null;
      if (!p) return print("open: no such project: " + arg + ". try ls ~/projects");
      print("opening ~/projects/" + alias(p) + " …");
      go(slug(p.title));
    },
    cd: (arg) => {
      const node = resolve(arg || "");
      if (!node) return print("cd: " + arg + ": No such file or directory");
      if (node.type === "project") return commands.open(arg);
      if (node.type === "file") return print("cd: " + arg + ": Not a directory");
      if (node.type === "home") return;
      commands.ls(arg);
    },
    education: () => catEducation(),
    experience: () => tailExperience(),
    skills: () => catSkills(),
    contact: () => contactSh(),
    resume: () => c.resume
      ? (print("opening resume.pdf …"), window.open(c.resume, "_blank", "noopener"))
      : print("resume.pdf: available on request. run ./contact.sh"),
    clear: () => { out.textContent = ""; $("boot").hidden = true; },
    sudo: (arg) => {
      if (/^hire\b/.test(arg || "")) {
        print(el("span", { class: "ok", text: "[sudo] permission granted." }), "opening a new email to " + (c.email || "parker") + " …");
        if (c.email) setTimeout(() => { location.href = "mailto:" + c.email + "?subject=" + encodeURIComponent("Internship opportunity"); }, 700);
      } else print("sudo: nice try. (hint: sudo hire parker)");
    },
    exit: () => print("logout? the connection stays open. run ./contact.sh instead."),
  };
  commands.head = commands.tail; commands.less = commands.cat; commands.more = commands.cat;
  commands.dir = commands.ls; commands.ll = (arg) => commands.ls("-l " + (arg || ""));
  commands.projects = () => commands.ls("~/projects"); commands.email = commands.contact;
  commands["?"] = commands.help; commands.man = commands.help;
  commands.sh = commands.bash = (arg) => {
    const f = resolve(arg || "");
    if (f && f.type === "file" && FILES[f.name].exec) return FILES[f.name].exec();
    print((arg || "sh") + ": cannot run that. try ./contact.sh");
  };

  function run(raw) {
    const line = raw.trim();
    echo(line);
    if (!line) return;
    history.push(line); hpos = history.length;
    const [name, ...rest] = line.split(/\s+/);
    if (/^(\.\/|~\/)/.test(name)) {               // ./contact.sh
      const f = resolve(name);
      if (f && f.type === "file" && FILES[f.name].exec) return FILES[f.name].exec();
      if (f && f.type === "file") return print(name + ": Permission denied");
      return print(name + ": No such file or directory");
    }
    const fn = commands[name.toLowerCase()];
    if (fn) fn(rest.join(" "));
    else print(name + ": command not found. try help");
  }
  $("prompt-form").addEventListener("submit", (ev) => { ev.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowUp" && history.length) { ev.preventDefault(); hpos = Math.max(0, hpos - 1); input.value = history[hpos]; }
    if (ev.key === "ArrowDown" && history.length) { ev.preventDefault(); hpos = Math.min(history.length, hpos + 1); input.value = history[hpos] || ""; }
    if (ev.key === "Tab") {
      const v = input.value;
      if (!v) return;
      const parts = v.split(/\s+/);
      const last = parts[parts.length - 1];
      let pool;
      if (parts.length <= 1) pool = Object.keys(commands).concat(Object.keys(FILES).filter((f) => FILES[f].exec).map((f) => "./" + f));
      else if (["cat", "tail", "head", "less", "more"].includes(parts[0])) pool = Object.keys(FILES).concat(["projects/", "projects/other/"], all.map(alias));
      else if (["ls", "ll", "dir", "cd"].includes(parts[0])) pool = ["~/projects", "~/projects/other", "projects", "projects/other"].concat(all.map(alias));
      else if (["open", "sh", "bash"].includes(parts[0])) pool = parts[0] === "open" ? all.map(alias) : Object.keys(FILES).filter((f) => FILES[f].exec);
      if (!pool) return;
      const hits = [...new Set(pool)].filter((x) => x.startsWith(last.toLowerCase()));
      if (!hits.length) return;
      ev.preventDefault();
      if (hits.length === 1) {
        parts[parts.length - 1] = hits[0];
        input.value = parts.join(" ") + (hits[0].endsWith("/") ? "" : " ");
      } else print(hits.join("   "));
    }
  });
  // clicking anywhere in the console focuses the prompt (but not when selecting text or clicking a link)
  body.addEventListener("click", (ev) => {
    if (ev.target.closest("a") || String(window.getSelection())) return;
    input.focus({ preventScroll: true });
  });
  ["help", "ls", "open pivot", "./contact.sh"].forEach((cmd) => {
    const b = el("button", { type: "button", class: "chip" }, el("span", { class: "dim", text: "$ " }), cmd);
    b.addEventListener("click", () => run(cmd));
    $("console-chips").append(b);
  });

  /* ---------- Project filters ---------- */
  function setFilter(tag) {
    let shownF = 0, shownO = 0;
    document.querySelectorAll("#work-list .feat, #more-list .ls-row").forEach((n) => {
      const ok = tag === "All" || (n.dataset.tags || "").split("|").includes(tag);
      n.hidden = !ok;
      if (ok) n.removeAttribute("data-filtered-out"); else n.setAttribute("data-filtered-out", "");
      if (ok) (n.classList.contains("feat") ? shownF++ : shownO++);
    });
    $("more").hidden = shownO === 0;
    document.querySelectorAll("#filters button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tag === tag)));
    $("filter-status").textContent = tag === "All" ? ""
      : "showing " + (shownF + shownO) + " of " + S.projects.length + " projects tagged " + tag.toLowerCase()
        + (shownF && shownO ? " (" + shownF + " featured, " + shownO + " more below)" : "");
  }
  const tags = ["All"].concat((S.filters || []).filter((f) => S.projects.some((p) => (p.tags || []).includes(f))));
  if (tags.length > 2) {
    tags.forEach((t) => {
      const n = t === "All" ? S.projects.length : S.projects.filter((p) => (p.tags || []).includes(t)).length;
      const b = el("button", { type: "button", class: "filter", "data-tag": t, "aria-pressed": String(t === "All") },
        t, el("span", { class: "filter-n", text: String(n) }));
      b.addEventListener("click", () => setFilter(t));
      $("filters").append(b);
    });
  } else $("filters").hidden = true;

  /* ---------- Scroll: progress bar, active nav, back-to-top ---------- */
  const bar = $("progress-bar"), toTop = $("to-top");
  function onScroll() {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
    toTop.classList.toggle("show", h.scrollTop > 900);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = [...document.querySelectorAll("#nav a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  function markActive() {
    const y = window.scrollY + window.innerHeight * 0.35;
    let cur = null;
    sections.forEach((sec) => { if (sec.offsetTop <= y) cur = sec.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
    navLinks.forEach((a) => {
      const on = a.getAttribute("href") === "#" + cur;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", markActive, { passive: true });
  markActive();

  /* ---------- Reveal on scroll ---------- */
  document.querySelectorAll(".section-head, .edu-card, .yaml-row, .listing, .filters").forEach((n) => n.classList.add("reveal"));
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
  } else document.querySelectorAll(".reveal").forEach((n) => n.classList.add("is-visible"));

  /* ---------- Color palettes + light/dark ---------- */
  const root = document.documentElement, toggle = $("theme-toggle");
  const THEMES = window.THEMES || [];
  const palBtn = $("palette-toggle"), palMenu = $("palette-menu");
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (err) {} };
  const recall = (k) => { try { return localStorage.getItem(k); } catch (err) { return null; } };
  function setPalette(id, quiet) {
    if (!window.applyTheme) return null;
    const t = window.applyTheme(id);
    store("palette", t.id); store("palette-" + t.mode, t.id);
    toggle.setAttribute("aria-label", t.mode === "dark" ? "Switch to a light palette" : "Switch to a dark palette");
    palMenu.querySelectorAll("[data-id]").forEach((b2) => b2.setAttribute("aria-pressed", String(b2.dataset.id === t.id)));
    return t;
  }
  function swatch(t) {
    return el("span", { class: "sw", "aria-hidden": "true", style: "background:" + t.bg + ";border-color:" + t.line2 },
      el("i", { style: "background:" + t.accent }), el("i", { style: "background:" + t.ink }), el("i", { style: "background:" + t.ok }));
  }
  ["light", "dark"].forEach((mode) => {
    const list = THEMES.filter((t) => t.mode === mode);
    if (!list.length) return;
    palMenu.append(el("p", { class: "pal-group", text: mode === "light" ? "Light" : "Dark" }));
    const grid = el("div", { class: "pal-grid" });
    list.forEach((t) => {
      const b2 = el("button", { type: "button", class: "pal-item", "data-id": t.id, "aria-pressed": "false" }, swatch(t), el("span", { text: t.name }));
      b2.addEventListener("click", () => setPalette(t.id));
      grid.append(b2);
    });
    palMenu.append(grid);
  });
  function openPal() { palMenu.hidden = false; palBtn.setAttribute("aria-expanded", "true"); (palMenu.querySelector('[aria-pressed="true"]') || palMenu.querySelector("button")).focus(); }
  function closePal(refocus) { if (palMenu.hidden) return; palMenu.hidden = true; palBtn.setAttribute("aria-expanded", "false"); if (refocus) palBtn.focus(); }
  palBtn.addEventListener("click", () => (palMenu.hidden ? openPal() : closePal()));
  document.addEventListener("click", (ev) => { if (!ev.target.closest(".palette-wrap")) closePal(); });
  palMenu.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") { ev.stopPropagation(); closePal(true); }
    if (/^Arrow/.test(ev.key)) {
      const items = [...palMenu.querySelectorAll(".pal-item")];
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      ev.preventDefault();
      const step = ev.key === "ArrowDown" ? 2 : ev.key === "ArrowUp" ? -2 : ev.key === "ArrowRight" ? 1 : -1;
      items[Math.max(0, Math.min(items.length - 1, i + step))].focus();
    }
  });
  setPalette(root.dataset.palette || "paper");
  toggle.addEventListener("click", () => {
    const mode = root.dataset.theme === "dark" ? "light" : "dark";
    const first = THEMES.find((t) => t.mode === mode);
    setPalette(recall("palette-" + mode) || (first && first.id));
  });
  commands.theme = commands.palette = (arg) => {
    const q = slug(arg || "");
    if (!q || q === "list" || q === "ls") {
      return print("palettes:", ...["light", "dark"].map((m) => el("span", {}, el("span", { class: "dim", text: (m + ":").padEnd(7, " ") }),
        ...THEMES.filter((t) => t.mode === m).flatMap((t, i) => [i ? "  " : "", runLink("theme " + t.id, t.id)]))),
        el("span", { class: "dim", text: "usage: theme <name> | theme dark | theme light" }));
    }
    let t = THEMES.find((x) => x.id === q) || THEMES.find((x) => x.id.startsWith(q) || slug(x.name).startsWith(q));
    if (!t && (q === "dark" || q === "light")) t = THEMES.find((x) => x.id === recall("palette-" + q)) || THEMES.find((x) => x.mode === q);
    if (!t) return print("theme: no palette named '" + arg + "'. try theme list");
    setPalette(t.id);
    print("palette set to " + t.name);
  };

  /* ---------- Terminal pop-out ---------- */
  const term = $("console"), termBtn = $("term-toggle");
  function openTerm() {
    if (!term.hidden) return input.focus({ preventScroll: true });
    term.hidden = false;
    requestAnimationFrame(() => term.classList.add("open"));
    termBtn.setAttribute("aria-expanded", "true");
    body.scrollTop = body.scrollHeight;
    setTimeout(() => input.focus({ preventScroll: true }), 60);
  }
  function closeTerm() {
    if (term.hidden) return;
    setTermSize(null);
    term.classList.remove("open");
    termBtn.setAttribute("aria-expanded", "false");
    setTimeout(() => { if (!term.classList.contains("open")) term.hidden = true; }, reduceMotion ? 0 : 220);
    if (term.contains(document.activeElement)) termBtn.focus({ preventScroll: true });
  }
  termBtn.addEventListener("click", () => (term.hidden ? openTerm() : closeTerm()));
  $("term-hint").addEventListener("click", openTerm);
  $("term-close").addEventListener("click", closeTerm);

  // macOS-style window dots: red closes, yellow minimizes to the title bar, green maximizes
  const dotMin = $("term-dot-min"), dotMax = $("term-dot-max");
  function setTermSize(mode) {
    term.classList.toggle("is-min", mode === "min");
    term.classList.toggle("is-max", mode === "max");
    dotMin.setAttribute("aria-label", mode === "min" ? "Restore terminal" : "Minimize terminal");
    dotMin.title = mode === "min" ? "Restore" : "Minimize";
    dotMax.setAttribute("aria-label", mode === "max" ? "Restore terminal size" : "Maximize terminal");
    dotMax.title = mode === "max" ? "Restore size" : "Maximize";
    if (mode !== "min" && !term.hidden) { body.scrollTop = body.scrollHeight; input.focus({ preventScroll: true }); }
  }
  $("term-dot-close").addEventListener("click", closeTerm);
  dotMin.addEventListener("click", () => setTermSize(term.classList.contains("is-min") ? null : "min"));
  dotMax.addEventListener("click", () => setTermSize(term.classList.contains("is-max") ? null : "max"));
  // clicking the title bar of a minimized terminal brings it back
  term.querySelector(".pane-bar").addEventListener("click", (ev) => {
    if (term.classList.contains("is-min") && !ev.target.closest("button")) setTermSize(null);
  });
  commands.exit = commands.logout = () => { print("logout"); setTimeout(closeTerm, 300); };
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !term.hidden && !document.querySelector("dialog[open]")) return closeTerm();
    if (ev.key !== "`" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const t = ev.target;
    const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (typing && t !== input) return;
    ev.preventDefault();
    term.hidden ? openTerm() : closeTerm();
  });

  /* ---------- Hero showcase ---------- */
  const shots = (S.showcase || []).filter((x) => x && x.src);
  if (shots.length) {
    const frame = $("showcase-frame"), cap = $("showcase-text"), dots = $("showcase-dots");
    $("showcase").hidden = false;
    let cur = 0, timer = null, swiped = false;
    const slides = shots.map((x, i) => {
      const proj = x.project && S.projects.find((p) => p.title === x.project);
      const b = el("button", { type: "button", class: "slide" + (x.kind === "phone" ? " is-phone" : "") + (i === 0 ? " on" : ""),
          "aria-label": (x.alt || "Project image") + (proj ? ", open " + proj.title : ""), tabindex: i === 0 ? "0" : "-1" },
        el("img", { src: x.src, alt: "", loading: i === 0 ? "eager" : "lazy", decoding: "async" }));
      b.addEventListener("click", () => { if (swiped) return; if (proj) go(slug(proj.title)); });
      frame.append(b);
      return { el: b, data: x, proj };
    });
    const dotEls = shots.length > 1 ? shots.map((x, i) => {
      const d = el("button", { type: "button", class: "dot", "aria-label": "Show image " + (i + 1) + " of " + shots.length });
      d.addEventListener("click", () => { showSlide(i); restart(); });
      dots.append(d);
      return d;
    }) : [];
    function showSlide(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s2, n) => { s2.el.classList.toggle("on", n === cur); s2.el.tabIndex = n === cur ? 0 : -1; });
      dotEls.forEach((d, n) => d.setAttribute("aria-current", String(n === cur)));
      const sl = slides[cur];
      cap.textContent = "";
      cap.append(el("span", { text: sl.data.caption || sl.data.alt || "" }));
      if (sl.proj) {
        const a = el("a", { href: "#" + slug(sl.proj.title), class: "showcase-link", text: "See project →" });
        a.addEventListener("click", (ev) => { ev.preventDefault(); go(slug(sl.proj.title)); });
        cap.append(" ", a);
      }
    }
    function restart() {
      clearInterval(timer);
      if (!reduceMotion && slides.length > 1) timer = setInterval(() => showSlide(cur + 1), 5000);
    }
    // swipe left/right on phones (and drag with a mouse) to change images
    let sx = null, sy = null;
    frame.addEventListener("pointerdown", (ev) => { sx = ev.clientX; sy = ev.clientY; swiped = false; });
    frame.addEventListener("pointerup", (ev) => {
      if (sx === null) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; showSlide(cur + (dx < 0 ? 1 : -1)); restart(); setTimeout(() => { swiped = false; }, 50); }
    });
    frame.addEventListener("pointercancel", () => { sx = null; });
    $("showcase").addEventListener("mouseenter", () => clearInterval(timer));
    $("showcase").addEventListener("mouseleave", restart);
    $("showcase").addEventListener("focusin", () => clearInterval(timer));
    showSlide(0); restart();
  }

  /* ---------- Phone-only dropdowns ---------- */
  const phone = window.matchMedia("(max-width: 760px)");
  function syncCollapses() {
    document.querySelectorAll(".m-collapse").forEach((d) => { d.open = !phone.matches; });
    if (phone.matches) document.querySelectorAll(".more-detail").forEach((d) => { d.open = true; });
  }
  syncCollapses();
  (phone.addEventListener ? phone.addEventListener("change", syncCollapses) : phone.addListener(syncCollapses));
})();
