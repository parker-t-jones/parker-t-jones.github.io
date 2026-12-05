/* =====================================================================
   Tiny STL viewer for the CAD models (no libraries).
   Used by the image viewer when an image entry in content.js has `models`.
   Drag to rotate, scroll or pinch to zoom, double-click to reset.
   ===================================================================== */
(function () {
  "use strict";
  const cache = new Map();

  function parseSTL(buf) {
    const dv = new DataView(buf);
    const n = dv.getUint32(80, true);
    const binary = 84 + n * 50 === buf.byteLength;
    if (!binary) return parseAsciiSTL(new TextDecoder().decode(buf));
    const pos = new Float32Array(n * 9), nor = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) {
      const o = 84 + i * 50 + 12;
      for (let k = 0; k < 9; k++) pos[i * 9 + k] = dv.getFloat32(o + k * 4, true);
    }
    faceNormals(pos, nor);
    return { pos, nor };
  }
  function parseAsciiSTL(text) {
    const v = [];
    const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g;
    let m;
    while ((m = re.exec(text))) v.push(+m[1], +m[2], +m[3]);
    const pos = new Float32Array(v), nor = new Float32Array(v.length);
    faceNormals(pos, nor);
    return { pos, nor };
  }
  function faceNormals(pos, nor) {
    for (let i = 0; i < pos.length; i += 9) {
      const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], az = pos[i + 5] - pos[i + 2];
      const bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1], bz = pos[i + 8] - pos[i + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      for (let k = 0; k < 3; k++) { nor[i + k * 3] = nx; nor[i + k * 3 + 1] = ny; nor[i + k * 3 + 2] = nz; }
    }
  }
  // CAD files are Z-up; the camera is Y-up.
  function zUpToYUp(a) {
    for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = -y; }
  }

  function load(url) {
    if (!cache.has(url)) {
      cache.set(url, fetch(url).then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      }).then((buf) => {
        const m = parseSTL(buf);
        zUpToYUp(m.pos); zUpToYUp(m.nor);
        const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < m.pos.length; i += 3)
          for (let k = 0; k < 3; k++) { const v = m.pos[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
        m.center = mn.map((v, k) => (v + mx[k]) / 2);
        m.radius = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2 || 1;
        m.count = m.pos.length / 3;
        return m;
      }).catch((e) => { cache.delete(url); throw e; }));
    }
    return cache.get(url);
  }

  const VS = "attribute vec3 p; attribute vec3 n; uniform mat4 mv; uniform mat4 pr; varying vec3 vn; varying vec3 vp;" +
    "void main(){ vec4 e = mv*vec4(p,1.0); vp = e.xyz; vn = mat3(mv)*n; gl_Position = pr*e; }";
  const FS = "precision mediump float; varying vec3 vn; varying vec3 vp; uniform vec3 col;" +
    "void main(){ vec3 N = normalize(vn); if (!gl_FrontFacing) N = -N; vec3 V = normalize(-vp);" +
    " vec3 L1 = normalize(vec3(-0.5,0.8,0.6)), L2 = normalize(vec3(0.8,0.2,0.4)), L3 = normalize(vec3(0.0,-0.6,-0.8));" +
    " float d = 0.62*max(dot(N,L1),0.0) + 0.28*max(dot(N,L2),0.0) + 0.12*max(dot(N,L3),0.0);" +
    " vec3 amb = mix(vec3(0.20,0.21,0.23), vec3(0.36,0.37,0.39), 0.5+0.5*N.y);" +
    " vec3 H = normalize(L1+V); float s = pow(max(dot(N,H),0.0),48.0)*0.22; float rim = pow(1.0-max(dot(N,V),0.0),3.0)*0.18;" +
    " vec3 c = col*(amb+d) + vec3(s+rim); gl_FragColor = vec4(pow(c, vec3(1.0/1.15)), 1.0); }";

  function mul(a, b) { // column-major 4x4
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

  /** Create a viewer inside `host`. Returns { show(url, opts), destroy() }. */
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
    const loc = { p: gl.getAttribLocation(prog, "p"), n: gl.getAttribLocation(prog, "n"),
      mv: gl.getUniformLocation(prog, "mv"), pr: gl.getUniformLocation(prog, "pr"), col: gl.getUniformLocation(prog, "col") };
    const bufP = gl.createBuffer(), bufN = gl.createBuffer();
    gl.enable(gl.DEPTH_TEST);

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = { model: null, yaw: 0, pitch: 0.3, zoom: 1, home: { yaw: 0, pitch: 0.3 }, spin: !reduce, dirty: true, raf: 0, alive: true, token: 0 };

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
    function draw() {
      size();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const m = st.model;
      if (!m) return;
      const fov = 24 * Math.PI / 180, asp = canvas.width / canvas.height;
      const fit = asp < 1 ? 1 / asp : 1;
      const dist = m.radius / Math.sin(fov / 2) * 0.8 * fit * st.zoom;
      let mv = trans(-m.center[0], -m.center[1], -m.center[2]);
      mv = mul(rotY(st.yaw), mv);
      mv = mul(rotX(st.pitch), mv);
      mv = mul(trans(0, 0, -dist), mv);
      const f = 1 / Math.tan(fov / 2), near = Math.max(dist - m.radius * 3, dist * 0.01), far = dist + m.radius * 3;
      const pr = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
      gl.uniformMatrix4fv(loc.mv, false, mv);
      gl.uniformMatrix4fv(loc.pr, false, pr);
      gl.uniform3fv(loc.col, opts.color || [0.85, 0.86, 0.88]);
      gl.drawArrays(gl.TRIANGLES, 0, m.count);
    }
    let last = 0;
    function loop(t) {
      if (!st.alive) return;
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (st.spin && st.model) { st.yaw += dt * 0.00035; st.dirty = true; }
      if (st.dirty) { st.dirty = false; draw(); }
      st.raf = requestAnimationFrame(loop);
    }
    st.raf = requestAnimationFrame(loop);
    const ro = "ResizeObserver" in window ? new ResizeObserver(() => { st.dirty = true; }) : null;
    if (ro) ro.observe(canvas);

    // --- input: drag to rotate, wheel / pinch to zoom, double-click to reset
    const pts = new Map();
    let pinch0 = 0, zoom0 = 1;
    canvas.addEventListener("pointerdown", (ev) => {
      canvas.setPointerCapture(ev.pointerId);
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      st.spin = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = st.zoom; }
    });
    canvas.addEventListener("pointermove", (ev) => {
      const p = pts.get(ev.pointerId);
      if (!p) return;
      if (pts.size === 1) {
        st.yaw += (ev.clientX - p.x) * 0.0095;
        st.pitch = Math.max(-1.45, Math.min(1.45, st.pitch + (ev.clientY - p.y) * 0.0095));
      }
      p.x = ev.clientX; p.y = ev.clientY;
      if (pts.size === 2 && pinch0) {
        const [a, b] = [...pts.values()];
        st.zoom = Math.max(0.35, Math.min(3, zoom0 * pinch0 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))));
      }
      st.dirty = true;
    });
    const up = (ev) => { pts.delete(ev.pointerId); if (pts.size < 2) pinch0 = 0; };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      st.spin = false;
      st.zoom = Math.max(0.35, Math.min(3, st.zoom * Math.exp(ev.deltaY * 0.0012)));
      st.dirty = true;
    }, { passive: false });
    canvas.addEventListener("dblclick", () => reset());
    function reset() { st.yaw = st.home.yaw; st.pitch = st.home.pitch; st.zoom = 1; st.dirty = true; }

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
          reset();
          st.spin = !reduce;
          if (opts.onState) opts.onState("ready");
        }).catch(() => { if (tok === st.token && opts.onState) opts.onState("error"); });
      },
      reset,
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
