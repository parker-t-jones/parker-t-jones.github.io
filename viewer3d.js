/* =====================================================================
   Tiny STL viewer for the CAD models (no libraries).
   Used by the image viewer when an image entry in content.js has `models`.

   - Drag to rotate, scroll or pinch to zoom, double-click empty space to reset.
   - Multi-body STLs are split into their separate parts automatically, so
     they can be exploded apart (setExplode) and clicked to select/isolate.
   - A section plane (setSection) slices the model to show its inside.
   ===================================================================== */
(function () {
  "use strict";
  const cache = new Map();

  /* ---------- loading + parsing ---------- */
  function parseSTL(buf) {
    const dv = new DataView(buf);
    const n = buf.byteLength >= 84 ? dv.getUint32(80, true) : 0;
    if (84 + n * 50 !== buf.byteLength) return parseAsciiSTL(new TextDecoder().decode(buf));
    const pos = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) {
      const o = 84 + i * 50 + 12;
      for (let k = 0; k < 9; k++) pos[i * 9 + k] = dv.getFloat32(o + k * 4, true);
    }
    return pos;
  }
  function parseAsciiSTL(text) {
    const v = [];
    const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g;
    let m;
    while ((m = re.exec(text))) v.push(+m[1], +m[2], +m[3]);
    return new Float32Array(v);
  }
  // CAD files are Z-up; the camera is Y-up.
  function zUpToYUp(a) {
    for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = -y; }
  }
  function faceNormals(pos) {
    const nor = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 9) {
      const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2];
      const bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      for (let k = 0; k < 3; k++) { nor[i + k * 3] = nx; nor[i + k * 3 + 1] = ny; nor[i + k * 3 + 2] = nz; }
    }
    return nor;
  }

  /** Split a triangle soup into connected bodies (triangles that share a vertex). */
  function splitBodies(pos) {
    const tris = pos.length / 9;
    const ids = new Map(), vid = new Int32Array(tris * 3);
    const key = (i) => Math.round(pos[i] * 1e3) + "," + Math.round(pos[i + 1] * 1e3) + "," + Math.round(pos[i + 2] * 1e3);
    for (let v = 0; v < tris * 3; v++) {
      const k = key(v * 3);
      let id = ids.get(k);
      if (id === undefined) { id = ids.size; ids.set(k, id); }
      vid[v] = id;
    }
    const parent = new Int32Array(ids.size);
    for (let i = 0; i < parent.length; i++) parent[i] = i;
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    for (let t = 0; t < tris; t++) {
      const a = find(vid[t * 3]), b = find(vid[t * 3 + 1]), c = find(vid[t * 3 + 2]);
      parent[b] = a; parent[find(c)] = a;
    }
    const groups = new Map();
    for (let t = 0; t < tris; t++) {
      const r = find(vid[t * 3]);
      if (!groups.has(r)) groups.set(r, []);
      groups.get(r).push(t);
    }
    // largest body first, so part numbers are stable
    return [...groups.values()].sort((a, b) => b.length - a.length);
  }

  function build(pos) {
    zUpToYUp(pos);
    let bodies = splitBodies(pos);
    if (bodies.length > 24) bodies = [bodies.flat()]; // a messy mesh: treat as one part
    const out = new Float32Array(pos.length);
    const parts = [];
    let w = 0;
    for (const tris of bodies) {
      const start = w / 3;
      const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
      for (const t of tris) {
        for (let k = 0; k < 9; k++) out[w + k] = pos[t * 9 + k];
        for (let v = 0; v < 3; v++) for (let a = 0; a < 3; a++) {
          const x = pos[t * 9 + v * 3 + a]; if (x < mn[a]) mn[a] = x; if (x > mx[a]) mx[a] = x;
        }
        w += 9;
      }
      parts.push({ start, count: tris.length * 3, center: mn.map((v, a) => (v + mx[a]) / 2), min: mn, max: mx });
    }
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (const p of parts) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p.min[a]); mx[a] = Math.max(mx[a], p.max[a]); }
    const center = mn.map((v, a) => (v + mx[a]) / 2);
    const radius = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2 || 1;
    // explode direction for each part: away from the assembly's center
    parts.forEach((p, i) => {
      let d = p.center.map((v, a) => v - center[a]);
      const dist = Math.hypot(d[0], d[1], d[2]);
      let l = dist;
      if (l < radius * 0.05) { // a part sitting at the center: push it along a fixed spread instead
        const ang = i * 2.399963;
        d = [Math.cos(ang), 0.6, Math.sin(ang)]; l = Math.hypot(d[0], d[1], d[2]);
      }
      const reach = radius * (0.28 + 0.42 * Math.min(1, dist / radius));
      p.dir = d.map((v) => (v / l) * reach);
    });
    return { pos: out, nor: faceNormals(out), parts, center, radius, min: mn, max: mx };
  }

  function load(url) {
    if (!cache.has(url)) {
      cache.set(url, fetch(url).then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      }).then((buf) => build(parseSTL(buf))).catch((e) => { cache.delete(url); throw e; }));
    }
    return cache.get(url);
  }

  /* ---------- shaders ---------- */
  const VS = "attribute vec3 p; attribute vec3 n; uniform mat4 mv; uniform mat4 pr; uniform vec3 off;" +
    " varying vec3 vn; varying vec3 vp; varying vec3 vm;" +
    "void main(){ vm = p; vec4 e = mv*vec4(p + off, 1.0); vp = e.xyz; vn = mat3(mv)*n; gl_Position = pr*e; }";
  const FS = "precision mediump float; varying vec3 vn; varying vec3 vp; varying vec3 vm;" +
    " uniform vec3 col; uniform vec3 capCol; uniform vec4 clip; uniform float pick; uniform vec3 pickCol;" +
    "void main(){ if (dot(vm, clip.xyz) > clip.w) discard;" +
    " if (pick > 0.5) { gl_FragColor = vec4(pickCol, 1.0); return; }" +
    " if (!gl_FrontFacing) { gl_FragColor = vec4(capCol, 1.0); return; }" + // the inside of a cut part
    " vec3 N = normalize(vn); vec3 V = normalize(-vp);" +
    " vec3 L1 = normalize(vec3(-0.5,0.8,0.6)), L2 = normalize(vec3(0.8,0.2,0.4)), L3 = normalize(vec3(0.0,-0.6,-0.8));" +
    " float d = 0.62*max(dot(N,L1),0.0) + 0.28*max(dot(N,L2),0.0) + 0.12*max(dot(N,L3),0.0);" +
    " vec3 amb = mix(vec3(0.20,0.21,0.23), vec3(0.36,0.37,0.39), 0.5+0.5*N.y);" +
    " vec3 H = normalize(L1+V); float s = pow(max(dot(N,H),0.0),48.0)*0.22; float rim = pow(1.0-max(dot(N,V),0.0),3.0)*0.18;" +
    " vec3 c = col*(amb+d) + vec3(s+rim); gl_FragColor = vec4(pow(c, vec3(1.0/1.15)), 1.0); }";

  /* ---------- small matrix helpers (column-major) ---------- */
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  }
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  function trans(x, y, z) { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a), m = ident(); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a), m = ident(); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }

  // muted tints so separate parts read as separate parts
  const TINTS = [[0.86, 0.87, 0.89], [0.72, 0.80, 0.90], [0.90, 0.82, 0.70], [0.74, 0.87, 0.77], [0.88, 0.75, 0.80],
    [0.80, 0.77, 0.91], [0.70, 0.87, 0.87], [0.91, 0.87, 0.68], [0.83, 0.83, 0.75], [0.77, 0.84, 0.93]];
  const SELECT = [0.97, 0.72, 0.28];
  const CAP = [0.91, 0.50, 0.18];

  /** Create a viewer inside `host`. Returns an API, or null without WebGL. */
  function create(host, opts) {
    opts = opts || {};
    const canvas = document.createElement("canvas");
    canvas.className = "model3d-canvas";
    canvas.setAttribute("role", "img");
    host.append(canvas);
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) { canvas.remove(); return null; }

    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const U = (n) => gl.getUniformLocation(prog, n);
    const loc = { p: gl.getAttribLocation(prog, "p"), n: gl.getAttribLocation(prog, "n"), mv: U("mv"), pr: U("pr"),
      off: U("off"), col: U("col"), capCol: U("capCol"), clip: U("clip"), pick: U("pick"), pickCol: U("pickCol") };
    const bufP = gl.createBuffer(), bufN = gl.createBuffer();
    gl.enable(gl.DEPTH_TEST);

    // offscreen target for click-to-select
    const fb = gl.createFramebuffer(), tex = gl.createTexture(), rb = gl.createRenderbuffer();
    let fbW = 0, fbH = 0;
    function sizePick() {
      if (fbW === canvas.width && fbH === canvas.height) return;
      fbW = canvas.width; fbH = canvas.height;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fbW, fbH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, fbW, fbH);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = { model: null, yaw: 0, pitch: 0.3, zoom: 1, home: { yaw: 0, pitch: 0.3 }, spin: !reduce,
      explode: 0, section: 1, axis: 0, selected: -1, isolate: false, dirty: true, raf: 0, alive: true, token: 0, anim: null };

    function upload(m) {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, m.pos, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufN); gl.bufferData(gl.ARRAY_BUFFER, m.nor, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc.n); gl.vertexAttribPointer(loc.n, 3, gl.FLOAT, false, 0, 0);
    }
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; st.dirty = true; }
    }
    function matrices() {
      const m = st.model;
      const fov = 24 * Math.PI / 180, asp = canvas.width / canvas.height;
      const fit = asp < 1 ? 1 / asp : 1;
      const grow = 1 + 0.45 * st.explode * (m.parts.length > 1 ? 1 : 0);
      const dist = m.radius / Math.sin(fov / 2) * 0.8 * fit * st.zoom * grow;
      let mv = trans(-m.center[0], -m.center[1], -m.center[2]);
      mv = mul(rotY(st.yaw), mv);
      mv = mul(rotX(st.pitch), mv);
      mv = mul(trans(0, 0, -dist), mv);
      const R = m.radius * grow;
      const f = 1 / Math.tan(fov / 2), near = Math.max(dist - R * 3, dist * 0.01), far = dist + R * 3;
      const pr = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
      return { mv, pr };
    }
    function clipPlane() {
      const m = st.model, a = st.axis;
      if (st.section >= 0.999) return [0, 0, 0, 1];
      const n = [0, 0, 0]; n[a] = 1;
      return [n[0], n[1], n[2], m.min[a] + (m.max[a] - m.min[a]) * st.section];
    }
    function drawParts(pickMode) {
      const m = st.model;
      const { mv, pr } = matrices();
      gl.uniformMatrix4fv(loc.mv, false, mv);
      gl.uniformMatrix4fv(loc.pr, false, pr);
      gl.uniform4fv(loc.clip, clipPlane());
      gl.uniform3fv(loc.capCol, CAP);
      gl.uniform1f(loc.pick, pickMode ? 1 : 0);
      const multi = m.parts.length > 1;
      m.parts.forEach((p, i) => {
        if (st.isolate && st.selected >= 0 && i !== st.selected) return;
        gl.uniform3fv(loc.off, p.dir.map((v) => v * st.explode));
        if (pickMode) gl.uniform3fv(loc.pickCol, [(i + 1) / 255, 0, 0]);
        else {
          let c = multi ? TINTS[i % TINTS.length] : (opts.color || [0.85, 0.86, 0.88]);
          if (st.selected === i) c = SELECT;
          else if (st.selected >= 0) c = c.map((v) => v * 0.5 + 0.06);
          gl.uniform3fv(loc.col, c);
        }
        gl.drawArrays(gl.TRIANGLES, p.start, p.count);
      });
    }
    function draw() {
      size();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (st.model) drawParts(false);
    }
    function pickAt(clientX, clientY) {
      if (!st.model) return -1;
      size(); sizePick();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, fbW, fbH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawParts(true);
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((clientX - r.left) / r.width * fbW), y = Math.floor(fbH - (clientY - r.top) / r.height * fbH);
      const px = new Uint8Array(4);
      gl.readPixels(Math.min(fbW - 1, Math.max(0, x)), Math.min(fbH - 1, Math.max(0, y)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      st.dirty = true;
      return px[3] ? px[0] - 1 : -1;
    }

    let last = 0;
    function loop(t) {
      if (!st.alive) return;
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (st.anim) {
        const a = st.anim, k = Math.min(1, (t - a.t0) / a.dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        st.explode = a.from + (a.to - a.from) * e;
        if (opts.onExplode) opts.onExplode(st.explode);
        st.dirty = true;
        if (k >= 1) { st.anim = null; if (a.then) a.then(); }
      }
      if (st.spin && st.model) { st.yaw += dt * 0.00035; st.dirty = true; }
      if (st.dirty) { st.dirty = false; draw(); }
      st.raf = requestAnimationFrame(loop);
    }
    st.raf = requestAnimationFrame(loop);
    const ro = "ResizeObserver" in window ? new ResizeObserver(() => { st.dirty = true; }) : null;
    if (ro) ro.observe(canvas);

    function animateExplode(to, dur, then) {
      st.anim = { from: st.explode, to, t0: performance.now(), dur: reduce ? 1 : dur, then };
    }
    function select(i) {
      st.selected = i;
      if (i < 0) st.isolate = false;
      st.dirty = true;
      if (opts.onSelect) opts.onSelect(i, st.isolate);
    }
    function reset() { st.yaw = st.home.yaw; st.pitch = st.home.pitch; st.zoom = 1; st.dirty = true; }

    /* ---------- input: drag rotates, wheel/pinch zooms, tap selects ---------- */
    const pts = new Map();
    let pinch0 = 0, zoom0 = 1, downAt = null, moved = 0;
    canvas.addEventListener("pointerdown", (ev) => {
      canvas.setPointerCapture(ev.pointerId);
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      st.spin = false;
      if (pts.size === 1) { downAt = { x: ev.clientX, y: ev.clientY }; moved = 0; } else downAt = null;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = st.zoom; }
    });
    canvas.addEventListener("pointermove", (ev) => {
      const p = pts.get(ev.pointerId);
      if (!p) return;
      if (pts.size === 1) {
        st.yaw += (ev.clientX - p.x) * 0.0095;
        st.pitch = Math.max(-1.45, Math.min(1.45, st.pitch + (ev.clientY - p.y) * 0.0095));
        moved += Math.abs(ev.clientX - p.x) + Math.abs(ev.clientY - p.y);
      }
      p.x = ev.clientX; p.y = ev.clientY;
      if (pts.size === 2 && pinch0) {
        const [a, b] = [...pts.values()];
        st.zoom = Math.max(0.35, Math.min(3, zoom0 * pinch0 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))));
      }
      st.dirty = true;
    });
    let lastTap = 0, lastTapPart = -2;
    const up = (ev) => {
      const wasTap = pts.size === 1 && downAt && moved < 6 && ev.type === "pointerup";
      pts.delete(ev.pointerId);
      if (pts.size < 2) pinch0 = 0;
      if (!wasTap || !st.model) return;
      const hit = pickAt(ev.clientX, ev.clientY);
      const now = performance.now(), dbl = now - lastTap < 320 && hit === lastTapPart;
      lastTap = now; lastTapPart = hit;
      const multi = st.model.parts.length > 1;
      if (dbl) {
        if (hit < 0 || !multi) reset();
        else { st.isolate = !st.isolate; select(hit); }
        return;
      }
      if (multi) select(hit === st.selected && !st.isolate ? -1 : hit);
    };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      st.spin = false;
      st.zoom = Math.max(0.35, Math.min(3, st.zoom * Math.exp(ev.deltaY * 0.0012)));
      st.dirty = true;
    }, { passive: false });

    return {
      canvas,
      show(url, o) {
        o = o || {};
        const tok = ++st.token;
        canvas.setAttribute("aria-label", o.label || "3D model");
        if (opts.onState) opts.onState("loading");
        return load(url).then((m) => {
          if (tok !== st.token || !st.alive) return;
          st.model = m;
          upload(m);
          st.home = { yaw: (o.yaw == null ? 35 : o.yaw) * Math.PI / 180, pitch: (o.pitch == null ? 22 : o.pitch) * Math.PI / 180 };
          st.explode = 0; st.section = 1; st.selected = -1; st.isolate = false; st.anim = null;
          reset();
          st.spin = !reduce;
          if (opts.onState) opts.onState("ready", { parts: m.parts.length });
          if (opts.onSelect) opts.onSelect(-1, false);
          if (opts.onExplode) opts.onExplode(0);
          // show that it comes apart: ease out, hold, ease back together
          if (m.parts.length > 1 && !reduce && o.demo !== false) {
            animateExplode(0.85, 900, () => setTimeout(() => {
              if (tok === st.token && !st.anim && Math.abs(st.explode - 0.85) < 0.01) animateExplode(0, 900);
            }, 700));
          }
        }).catch(() => { if (tok === st.token && opts.onState) opts.onState("error"); });
      },
      setExplode(v) { st.anim = null; st.explode = Math.max(0, Math.min(1.5, v)); st.dirty = true; },
      setSection(v, axis) { st.section = Math.max(0, Math.min(1, v)); if (axis != null) st.axis = axis; st.dirty = true; },
      select(i) { st.isolate = false; select(i); },
      isolate(on) { st.isolate = !!on && st.selected >= 0; st.dirty = true; if (opts.onSelect) opts.onSelect(st.selected, st.isolate); },
      reset() {
        reset(); st.anim = null; st.explode = 0; st.section = 1; select(-1);
        if (opts.onExplode) opts.onExplode(0);
      },
      parts() { return st.model ? st.model.parts.length : 0; },
      destroy() {
        st.alive = false;
        cancelAnimationFrame(st.raf);
        if (ro) ro.disconnect();
        const ext = gl.getExtension("WEBGL_lose_context");
        if (ext) ext.loseContext();
        canvas.remove();
      },
    };
  }

  window.Model3D = { create, supported: (() => { try { return !!document.createElement("canvas").getContext("webgl"); } catch (e) { return false; } })() };
})();
