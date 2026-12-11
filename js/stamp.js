/* =========================================================
   Rubber stamp (card stamp)
   Plain-JS port of the CaseStamp Framer component: a round stamp
   with text along the top and bottom, a logo (or a word) in the
   middle, and inked, bitten edges with paper grain.

   Stamp.draw(canvas, options, folder)
     canvas  : the <canvas> to paint into (its CSS size is used)
     options : see DEFAULTS below. Anything left out uses the default.
     folder  : where a relative logo path is found (e.g. "case-studies/plant-app/")

   One shared WebGL context renders every stamp on the page, so any
   number of cards is fine.
   ========================================================= */
(function () {
  "use strict";

  // ---- The house stamp. Every card uses these unless its content.js says otherwise ----
  var DEFAULTS = {
    logo: "assets/logo.png",   // image in the middle (a case study's `middle` word replaces it)
    top: "Self initiated",     // text along the top
    bottom: "2026",            // text along the bottom
    middle: "",                // word in the middle when there's no logo
    ink: "#3E7D1E",            // ink colour
    rotation: -8,              // degrees
    size: 1,                   // 1 = fills the stamp box
    border: 12,                // outer ring thickness (0 = none)
    innerLine: 6,              // second ring thickness (0 = none)
    lineGap: 22,               // space between the two rings
    logoSize: 0.95,
    threshold: 0.55,           // how dark a logo pixel must be to print
    invertLogo: false,         // print the light parts of the logo instead
    textSize: 150,
    tracking: 4,
    textRadius: 0.8,
    weight: 500,
    uppercase: true,
    middleSize: 1.7,
    grain: 0.3,                // paper holes in the ink, 0–1
    roughness: 0.55            // bitten edges, 0–1
  };
  // ------------------------------------------------------------------------------------

  var ART = 1400;
  var FONT = '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';

  var VS = "#version 300 es\n" +
    "precision highp float; in vec2 aP; out vec2 vUV;" +
    "void main(){ vUV = aP*0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }";

  var FS = "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec2 vUV;\n" +
    "uniform sampler2D uArt; uniform vec3 uInk; uniform vec2 uPos;\n" +
    "uniform float uAspect, uSize, uRot, uGrain, uRough;\n" +
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453123); }\n" +
    "float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);\n" +
    "  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }\n" +
    "float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*vnoise(p); p *= 2.03; a *= 0.5; } return v; }\n" +
    "float inkAt(vec2 uv){\n" +
    "  vec2 p = (uv - 0.5)*vec2(uAspect, 1.0) - uPos;\n" +
    "  float ca = cos(-uRot), sa = sin(-uRot);\n" +
    "  p = vec2(p.x*ca - p.y*sa, p.x*sa + p.y*ca)/max(uSize, 0.001);\n" +
    "  vec2 st = p + 0.5;\n" +
    "  if (st.x < -0.02 || st.x > 1.02 || st.y < -0.02 || st.y > 1.02) return 0.0;\n" +
    "  vec2 disp = (vec2(fbm(st*70.0), fbm(st*70.0 + 19.0)) - 0.5)*uRough*0.035;\n" +
    "  float a = texture(uArt, clamp(st + disp, 0.0, 1.0)).a;\n" +
    "  float fib = fbm(st*190.0 + 3.0);\n" +
    "  float holes = 1.0 - uGrain*smoothstep(0.52, 0.78, fib);\n" +
    "  return clamp(a*holes, 0.0, 1.0);\n" +
    "}\n" +
    "out vec4 frag;\n" +
    "void main(){ float ink = inkAt(vUV); if (ink < 0.004) discard; frag = vec4(uInk, ink); }";

  /* ---------------- shared WebGL renderer ---------------- */
  var GL = null;
  function renderer() {
    if (GL !== null) return GL;
    GL = false;
    var cv = document.createElement("canvas");
    var gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) return GL;
    function sh(t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return GL;
    gl.useProgram(prog);
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var la = gl.getAttribLocation(prog, "aP");
    gl.enableVertexAttribArray(la);
    gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ["uArt", "uInk", "uPos", "uAspect", "uSize", "uRot", "uGrain", "uRough"].forEach(function (n) {
      U[n] = gl.getUniformLocation(prog, n);
    });
    gl.uniform1i(U.uArt, 0);
    gl.uniform2f(U.uPos, 0, 0);
    var tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    GL = { cv: cv, gl: gl, U: U };
    return GL;
  }

  /* ---------------- artwork (flat black stamp on 1400×1400) ---------------- */
  function inkify(img, w, h, P) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, w | 0);
    c.height = Math.max(1, h | 0);
    var g = c.getContext("2d");
    g.drawImage(img, 0, 0, c.width, c.height);
    try {
      // a logo becomes ink or nothing, there is no grey on a rubber stamp
      var d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      for (var i = 0; i < a.length; i += 4) {
        var al = a[i + 3] / 255;
        var lum = (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]) / 255;
        var dark = P.invertLogo ? lum > 1 - P.threshold : lum < P.threshold;
        a[i] = a[i + 1] = a[i + 2] = 0;
        a[i + 3] = al > 0.45 && dark ? 255 : 0;
      }
      g.putImageData(d, 0, 0);
    } catch (e) {
      // Browser won't let us read the logo's pixels (page opened from disk):
      // print its shape instead.
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#000";
      g.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }

  function arcText(x, text, cx, cy, r, mid, flip, P) {
    if (!text) return;
    var chars = Array.from(text);
    var w = chars.map(function (ch) { return x.measureText(ch).width + P.tracking; });
    var total = w.reduce(function (a, b) { return a + b; }, 0);
    var ang = mid - (total / r / 2) * (flip ? -1 : 1);
    for (var i = 0; i < chars.length; i++) {
      var step = (w[i] / r) * (flip ? -1 : 1);
      var a2 = ang + step / 2;
      x.save();
      x.translate(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r);
      x.rotate(a2 + (flip ? -Math.PI / 2 : Math.PI / 2));
      x.fillText(chars[i], 0, 0);
      x.restore();
      ang += step;
    }
  }

  function buildArt(P, logoImg) {
    var art = document.createElement("canvas");
    art.width = art.height = ART;
    var x = art.getContext("2d");
    x.fillStyle = x.strokeStyle = "#000";
    x.lineJoin = "round";
    var c = ART / 2, R = ART * 0.47;
    if (P.border > 0.5) {
      x.lineWidth = P.border;
      x.beginPath(); x.arc(c, c, R - P.border / 2, 0, Math.PI * 2); x.stroke();
    }
    if (P.innerLine > 0.5) {
      x.lineWidth = P.innerLine;
      x.beginPath(); x.arc(c, c, R - P.border - P.lineGap, 0, Math.PI * 2); x.stroke();
    }
    var cased = function (t) { return P.uppercase ? String(t || "").toUpperCase() : String(t || ""); };
    x.font = (P.weight | 0) + " " + P.textSize + "px " + FONT;
    x.textAlign = "center";
    x.textBaseline = "middle";
    var tr = R * P.textRadius;
    arcText(x, cased(P.top), c, c, tr, -Math.PI / 2, false, P);
    arcText(x, cased(P.bottom), c, c, tr, Math.PI / 2, true, P);
    var box = ART * P.logoSize * 0.58;
    if (logoImg) {
      var r = logoImg.width / logoImg.height;
      var w = r > 1 ? box : box * r, h = r > 1 ? box / r : box;
      x.drawImage(inkify(logoImg, w * 2, h * 2, P), c - w / 2, c - h / 2, w, h);
    } else if (P.middle) {
      x.font = Math.min((P.weight | 0) + 100, 900) + " " + P.textSize * P.middleSize + "px " + FONT;
      x.fillText(cased(P.middle), c, c);
    }
    return art;
  }

  function rgb(h) {
    var m = /#?([0-9a-f]{6})/i.exec(h || "");
    var n = parseInt(m ? m[1] : "3e7d1e", 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  /* ---------------- paint one stamp ---------------- */
  function paint(target, P, art) {
    var box = target.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.max(1, Math.round((box.width || 72) * dpr));
    var H = Math.max(1, Math.round((box.height || 72) * dpr));
    target.width = W;
    target.height = H;
    var out = target.getContext("2d");
    out.clearRect(0, 0, W, H);

    var R = renderer();
    if (R) {
      try {
        // render larger than shown, then scale down, so the grain stays crisp
        var k = Math.max(1, Math.ceil(320 / Math.min(W, H)));
        var gl = R.gl, U = R.U;
        R.cv.width = W * k;
        R.cv.height = H * k;
        gl.viewport(0, 0, R.cv.width, R.cv.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform3fv(U.uInk, rgb(P.ink));
        gl.uniform1f(U.uAspect, W / H);
        gl.uniform1f(U.uSize, P.size);
        gl.uniform1f(U.uRot, (P.rotation * Math.PI) / 180);
        gl.uniform1f(U.uGrain, P.grain);
        gl.uniform1f(U.uRough, P.roughness);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        out.imageSmoothingQuality = "high";
        out.drawImage(R.cv, 0, 0, W, H);
        return;
      } catch (e) { /* fall through to the plain version */ }
    }

    // Plain version (no WebGL, or logo not readable from disk): clean ink, no grain
    var tint = document.createElement("canvas");
    tint.width = tint.height = ART;
    var t = tint.getContext("2d");
    t.drawImage(art, 0, 0);
    t.globalCompositeOperation = "source-in";
    t.fillStyle = P.ink;
    t.fillRect(0, 0, ART, ART);
    var s = Math.min(W, H) * P.size;
    out.save();
    out.translate(W / 2, H / 2);
    out.rotate((-P.rotation * Math.PI) / 180);
    out.drawImage(tint, -s / 2, -s / 2, s, s);
    out.restore();
  }

  /* ---------------- public ---------------- */
  var fontReady = null;
  function fonts(P) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    fontReady = fontReady || Promise.all([
      document.fonts.load("600 62px \"Geist Mono\""),
      document.fonts.load((P.weight | 0) + " 62px \"Geist Mono\"")
    ]).catch(function () {});
    return fontReady;
  }

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var im = new Image();
      if (/^https?:/.test(src)) im.crossOrigin = "anonymous";
      im.onload = function () { resolve(im); };
      im.onerror = function () { resolve(null); };
      im.src = src;
    });
  }

  function resolvePath(path, folder) {
    if (!path) return "";
    if (/^(https?:|data:|blob:|\/)/.test(path) || /^assets\//.test(path)) return path;
    return (folder || "") + path;
  }

  window.Stamp = {
    defaults: DEFAULTS,
    draw: function (canvas, options, folder) {
      var P = {};
      Object.keys(DEFAULTS).forEach(function (k) { P[k] = DEFAULTS[k]; });
      Object.keys(options || {}).forEach(function (k) { if (options[k] != null) P[k] = options[k]; });
      // logo: "file.png" → from the case study's folder; false → no logo;
      // left out or "" → the house logo, unless a middle word is given
      var o = options || {};
      var logo = o.logo === false ? ""
        : o.logo ? resolvePath(o.logo, folder)
        : o.middle ? ""
        : DEFAULTS.logo;
      return Promise.all([fonts(P), loadImage(logo)]).then(function (r) {
        var art = buildArt(P, r[1]);
        paint(canvas, P, art);
      });
    }
  };
})();
