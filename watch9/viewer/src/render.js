// Frame pipeline: depth and normals, ambient occlusion, lit image, accumulation, glow, tone curve.
import * as T from "three";
import { shared, WALL_TEXTURE } from "./materials.js";
const FS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
const tri = new T.BufferGeometry();
tri.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
tri.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const quadScene = new T.Scene(), quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(tri);
quad.frustumCulled = false; quadScene.add(quad);
const pass = (fragmentShader, uniforms, extra = {}) => new T.ShaderMaterial({ vertexShader: FS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
const target = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o });
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Pipeline {
  constructor(canvas) {
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false, depth: false }));
    r.setPixelRatio(1); r.autoClear = false; r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = T.BasicShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
    this.w = this.h = 0; this.n = 0; this.frame = 0;
    this.prepass = new T.ShaderMaterial({
      vertexShader: `varying vec3 vN; varying float vZ; void main() { vec4 p = modelViewMatrix * vec4( position, 1.0 ); vN = normalMatrix * normal; vZ = -p.z; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying vec3 vN; varying float vZ; void main() { gl_FragColor = vec4( normalize( vN ) * ( gl_FrontFacing ? 1.0 : -1.0 ), vZ ); }`, side: T.DoubleSide, blending: T.NoBlending });
    this.ao = pass(/* glsl */ `
      uniform sampler2D tN; uniform vec2 uTan, uShift, uRes; uniform float uPx, uFrame, uR; varying vec2 vUv;
      vec3 pos( vec2 uv ) { float z = texture2D( tN, uv ).w; z = z < 1.0 ? 9e4 : z; return vec3( ( ( uv * 2.0 - 1.0 ) + uShift ) * uTan * z, -z ); }
      float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
      void main() {
        vec4 t = texture2D( tN, vUv ); if ( t.w < 1.0 ) { gl_FragColor = vec4( 1.0 ); return; }
        vec3 P = pos( vUv ), N = normalize( t.xyz ), V = normalize( -P ); P += N * t.w * 0.0004;
        float rad = clamp( uR * uPx / t.w, 3.0, 0.22 * uRes.y ), f = mod( uFrame, 64.0 );
        float n1 = ign( gl_FragCoord.xy + 5.588238 * f ), n2 = fract( ign( gl_FragCoord.yx + 2.083 * f ) + 0.618034 * f ), vis = 0.0;
        const int SL = 3, ST = 7;
        for ( int s = 0; s < SL; s ++ ) {
          float a = ( float( s ) + n1 ) * 3.14159265 / float( SL ); vec2 o = vec2( cos( a ), sin( a ) );
          vec3 d = vec3( o, 0.0 ), od = d - dot( d, V ) * V, ax = normalize( cross( d, V ) ), pn = N - ax * dot( N, ax ); float l = length( pn );
          float cn = clamp( dot( pn, V ) / max( l, 1e-5 ), 0.0, 1.0 ), g = sign( dot( od, pn ) ) * acos( cn );
          for ( int e = -1; e <= 1; e += 2 ) {
            float sd = float( e ), low = cos( g + sd * 1.5707963 ), hc = low;
            for ( int j = 0; j < ST; j ++ ) {
              float u = ( float( j ) + n2 ) / float( ST ); u *= u;
              vec2 q = vUv + o * sd * ( u * rad + 1.0 ) / uRes; if ( q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ) break;
              vec3 S = pos( q ) - P; float D = length( S ), k = clamp( 1.0 - D * D / ( uR * uR ), 0.0, 1.0 );
              hc = max( hc, mix( low, dot( S / D, V ), k ) );
            }
            float h = g + clamp( sd * acos( clamp( hc, -1.0, 1.0 ) ) - g, -1.5707963, 1.5707963 );
            vis += l * ( cn + 2.0 * h * sin( g ) - cos( 2.0 * h - g ) ) * 0.25;
          }
        }
        vis = clamp( vis / float( SL ), 0.0, 1.0 );
        gl_FragColor = vec4( pow( vis, 1.25 ), t.w, 0.0, 1.0 );
      }`, { tN: { value: null }, uTan: { value: new T.Vector2() }, uShift: { value: new T.Vector2() }, uRes: { value: new T.Vector2() }, uPx: { value: 1 }, uFrame: shared.uFrame, uR: { value: 42 } });
    const blur = /* glsl */ `
      uniform sampler2D tA, tN; uniform vec2 uD; varying vec2 vUv;
      void main() {
        float z = texture2D( tN, vUv ).w, s = 0.0, w = 0.0;
        for ( int i = -4; i <= 4; i ++ ) { vec2 t = texture2D( tA, vUv + uD * float( i ) ).rg; float k = exp( -float( i * i ) / 9.0 ) * exp( -abs( t.g - z ) * 260.0 / max( z, 1.0 ) ) + 1e-5; s += t.r * k; w += k; }
        gl_FragColor = vec4( s / w, z, 0.0, 1.0 );
      }`;
    this.blurH = pass(blur, { tA: { value: null }, tN: { value: null }, uD: { value: new T.Vector2() } });
    this.blurV = pass(blur, { tA: { value: null }, tN: { value: null }, uD: { value: new T.Vector2() } });
    this.mixer = pass(/* glsl */ `
      uniform sampler2D tNew, tOld, tN; uniform float uK, uClip; uniform vec2 uTan, uRes, uOff; uniform mat4 uBack; varying vec2 vUv;
      vec3 safe( vec3 c ) { return ( c.r + c.g + c.b < 1e6 ) ? min( c, vec3( 40.0 ) ) : vec3( 0.0 ); }
      vec3 enc( vec3 c ) { c = c / ( 1.0 + max( c.r, max( c.g, c.b ) ) ); return vec3( 0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * ( c.r - c.b ), -0.25 * c.r + 0.5 * c.g - 0.25 * c.b ); }
      vec3 dec( vec3 y ) { float t = y.x - y.z; vec3 c = max( vec3( t + y.y, y.x + y.z, t - y.y ), 0.0 ); return c / max( 1.0 - max( c.r, max( c.g, c.b ) ), 0.02 ); }
      void main() {
        vec3 a = safe( texture2D( tNew, vUv ).rgb );
        if ( uK > 0.999 ) { gl_FragColor = vec4( a, 1.0 ); return; }
        if ( uClip < 0.0 ) { gl_FragColor = vec4( mix( texture2D( tOld, vUv ).rgb, a, uK ), 1.0 ); return; }   // still picture: plain mean
        float z = 1e6; for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) { float q = texture2D( tN, vUv + vec2( x, y ) / uRes ).w; if ( q > 1.0 ) z = min( z, q ); }
        z = min( z, 9e4 );
        vec4 h = uBack * vec4( ( vUv * 2.0 - 1.0 + uOff ) * uTan * z, -z, 1.0 ); vec2 uv = h.xy / h.w * 0.5 + 0.5;
        if ( uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 ) { gl_FragColor = vec4( a, 1.0 ); return; }
        vec3 old = safe( texture2D( tOld, uv ).rgb ), c = enc( a );
        if ( uClip > 0.0 ) {
          vec3 m = vec3( 0.0 ), v = vec3( 0.0 );
          for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) { vec3 s = enc( safe( texture2D( tNew, vUv + vec2( x, y ) / uRes ).rgb ) ); m += s; v += s * s; }
          m /= 9.0; vec3 d = sqrt( max( v / 9.0 - m * m, 0.0 ) ) * uClip + 0.004;
          vec3 o = enc( old ), e = abs( ( o - m ) / d ); float k = max( e.x, max( e.y, e.z ) ); if ( k > 1.0 ) o = m + ( o - m ) / k;
          gl_FragColor = vec4( dec( mix( o, c, uK ) ), 1.0 );
        } else gl_FragColor = vec4( dec( mix( enc( old ), c, uK ) ), 1.0 );
      }`, { tNew: { value: null }, tOld: { value: null }, tN: { value: null }, uK: { value: 1 }, uClip: { value: 1 }, uTan: { value: new T.Vector2() }, uRes: { value: new T.Vector2() }, uOff: { value: new T.Vector2() }, uBack: { value: new T.Matrix4() } });
    this.down = pass(`uniform sampler2D tA; uniform vec2 uD; varying vec2 vUv;
      void main() { vec3 s = texture2D( tA, vUv ).rgb * 4.0; for ( int i = 0; i < 4; i ++ ) { vec2 o = vec2( i & 1, i >> 1 ) * 2.0 - 1.0; s += texture2D( tA, vUv + o * uD ).rgb; } gl_FragColor = vec4( s / 8.0, 1.0 ); }`, { tA: { value: null }, uD: { value: new T.Vector2() } });
    this.up = pass(`uniform sampler2D tA; uniform vec2 uD; varying vec2 vUv;
      void main() { vec3 s = vec3( 0.0 ); for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) s += texture2D( tA, vUv + vec2( x, y ) * uD ).rgb * ( x == 0 ? 2.0 : 1.0 ) * ( y == 0 ? 2.0 : 1.0 ); gl_FragColor = vec4( s / 16.0, 0.62 ); }`,
      { tA: { value: null }, uD: { value: new T.Vector2() } }, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendEquation: T.AddEquation });
    this.final = pass(/* glsl */ `
      uniform sampler2D tA, tB; uniform float uExp, uGlow, uSeed, uAspect; varying vec2 vUv;
      ${T.ShaderChunk.tonemapping_pars_fragment.replace("uniform float toneMappingExposure;", "const float toneMappingExposure = 1.0;")}
      float h( vec2 p ) { p = fract( p * vec2( 443.897, 441.423 ) ); p += dot( p, p.yx + 19.19 ); return fract( ( p.x + p.y ) * p.x ); }
      void main() {
        vec3 c = mix( texture2D( tA, vUv ).rgb, texture2D( tB, vUv ).rgb * 0.3, uGlow );
        vec2 q = ( vUv - 0.5 ) * vec2( mix( 1.0, uAspect, 0.5 ), 1.0 ); c *= 1.0 - 0.30 * smoothstep( 0.3, 1.2, dot( q, q ) * 2.2 );
        c = AgXToneMapping( c * uExp );
        float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c = pow( max( mix( vec3( l ), c, 1.26 ), 0.0 ), vec3( 1.16 ) ) * 1.075;
        c = mix( 12.92 * c, 1.055 * pow( max( c, 0.0 ), vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c ) );
        gl_FragColor = vec4( c + ( h( gl_FragCoord.xy + uSeed ) - 0.5 ) * 0.012, 1.0 );
      }`, { tA: { value: null }, tB: { value: null }, uExp: { value: 1 }, uGlow: { value: 0.05 }, uSeed: { value: 0 }, uAspect: { value: 1 } });
    this.envMix = pass(`uniform sampler2D a, b, c; uniform vec3 ka, kb, kc; varying vec2 vUv; void main() { gl_FragColor = vec4( texture2D( a, vUv ).rgb * ka + texture2D( b, vUv ).rgb * kb + texture2D( c, vUv ).rgb * kc, 1.0 ); }`,
      { a: { value: null }, b: { value: null }, c: { value: null }, ka: { value: new T.Vector3() }, kb: { value: new T.Vector3() }, kc: { value: new T.Vector3() } });
    const wt = new T.WebGLRenderTarget(2048, 2048, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false, anisotropy: 8 });
    this.draw(pass(WALL_TEXTURE, {}), wt); shared.tWall.value = wt.texture;
    this.envRT = target(1024, 512, { wrapS: T.RepeatWrapping });
    this.envRT.texture.mapping = T.EquirectangularReflectionMapping;
    this.pmrem = new T.PMREMGenerator(r);
    const S = {}; for (const k of ["nrm", "aoA", "aoB", "aoC", "main", "accA", "accB"]) S[k] = null;
    this.t = S; this.mip = [];
    this.exposure = 1; this.dof = 0; this.focus = 1000;
  }
  draw(m, to) { quad.material = m; this.r.setRenderTarget(to); this.r.render(quadScene, quadCam); }
  resize(w, h) {
    w = Math.max(16, w & ~1); h = Math.max(16, h & ~1);
    if (w === this.w && h === this.h) return false;
    this.w = w; this.h = h;
    for (const k in this.t) this.t[k]?.dispose();
    this.mip.forEach((m) => m.dispose());
    const N = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }, rg = { format: T.RGFormat };
    this.t = {
      nrm: target(w, h, { ...N, depthBuffer: true }), aoA: target(w >> 1, h >> 1, rg), aoB: target(w >> 1, h >> 1, rg), aoC: target(w, h, rg),
      main: target(w, h, { samples: 4, depthBuffer: true }), accA: target(w, h, { type: T.FloatType }), accB: target(w, h, { type: T.FloatType }),
    };
    this.mip = [2, 4, 8, 16, 32, 64].map((d) => target(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d))));
    this.n = 0; this.fresh = true;
    return true;
  }
  relight(k, tex) {
    const u = this.envMix.uniforms; u.a.value = tex.sky; u.b.value = tex.sun; u.c.value = tex.lamp; u.ka.value.set(...k.sky); u.kb.value.set(...k.sun); u.kc.value.set(...k.lamp);
    this.draw(this.envMix, this.envRT);
    const old = this.env; this.env = this.pmrem.fromEquirectangular(this.envRT.texture, old ?? null);
    return this.env.texture;
  }
  /** mode "still" collects a perfect picture, "live" follows a moving clock or camera, "fast" leaves trails like a long exposure. */
  render(scene, camera, lights, mode) {
    const r = this.r, t = this.t, still = mode === "still";
    this.frame++; shared.uFrame.value = this.frame % 4096; shared.uLive.value = still ? 0 : 1;
    if (still) this.n++; else this.n = 0;
    const px = this.h / 2 / Math.tan((camera.fov * T.MathUtils.DEG2RAD) / 2);
    shared.uRes.value.set(this.w, this.h); shared.uPx.value = px;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const base = camera.position.clone(), P = camera.projectionMatrix.elements;
    const tan = [1 / P[0], 1 / P[5]], off = [P[8], P[9]], vp = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), back = new T.Matrix4().multiplyMatrices(this.lastVP ?? vp, camera.matrixWorld); this.lastVP = vp;
    { // sub-pixel jitter smooths edges over several frames
      const i = (still ? this.n : this.frame % 16) + 1, a = still ? 1 : 0.7;
      P[8] += (((halton(i, 2) - 0.5) * 2) / this.w) * a; P[9] += (((halton(i, 3) - 0.5) * 2) / this.h) * a;
      if (still && this.dof > 0 && this.n > 1) {
        const q = 2 * Math.PI * halton(i, 5), d = Math.sqrt(halton(i, 7)) * this.dof, x = d * Math.cos(q), y = d * Math.sin(q);
        camera.translateX(x); camera.translateY(y); P[8] -= (P[0] * x) / this.focus; P[9] -= (P[5] * y) / this.focus;
      }
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
    }
    lights.place(camera, still ? this.n : 0);
    r.shadowMap.needsUpdate = true;
    // depth and normals of everything solid
    const mask = camera.layers.mask, bg = scene.background, env = scene.environment;
    camera.layers.set(0); scene.overrideMaterial = this.prepass; scene.background = null;
    const auto = r.shadowMap.enabled; r.shadowMap.enabled = false;
    r.setRenderTarget(t.nrm); r.setClearColor(0, 0); r.clear(); r.render(scene, camera);
    r.shadowMap.enabled = auto; scene.overrideMaterial = null; camera.layers.mask = mask; scene.background = bg; scene.environment = env;
    const u = this.ao.uniforms; u.tN.value = t.nrm.texture; u.uTan.value.set(1 / P[0], 1 / P[5]); u.uShift.value.set(P[8], P[9]); u.uRes.value.set(this.w >> 1, this.h >> 1); u.uPx.value = px / 2;
    this.draw(this.ao, t.aoA);
    let b = this.blurH.uniforms; b.tA.value = t.aoA.texture; b.tN.value = t.nrm.texture; b.uD.value.set(2 / this.w, 0); this.draw(this.blurH, t.aoB);
    b = this.blurV.uniforms; b.tA.value = t.aoB.texture; b.tN.value = t.nrm.texture; b.uD.value.set(0, 2 / this.h); this.draw(this.blurV, t.aoC);
    shared.tAO.value = t.aoC.texture; shared.tNrm.value = t.nrm.texture;
    r.setRenderTarget(t.main); r.setClearColor(0, 1); r.clear(); r.render(scene, camera);
    camera.position.copy(base); camera.updateMatrixWorld();
    const m = this.mixer.uniforms; m.tNew.value = t.main.texture; m.tOld.value = t.accA.texture; m.tN.value = t.nrm.texture; m.uTan.value.set(...tan); m.uOff.value.set(...off); m.uRes.value.set(this.w, this.h); m.uBack.value.copy(back);
    m.uK.value = this.fresh ? 1 : still ? 1 / (this.n + 2) : mode === "fast" ? 0.28 : 0.1; m.uClip.value = still ? -1 : mode === "fast" ? 0 : 1.35; this.fresh = false;
    this.draw(this.mixer, t.accB); [t.accA, t.accB] = [t.accB, t.accA];
    this.show(null);
  }
  show(to) {
    const t = this.t; let src = t.main.texture; const M = this.mip;
    this.down.uniforms.tA.value = t.accA.texture;
    M.forEach((m, i) => { const d = i ? M[i - 1] : t.accA; this.down.uniforms.tA.value = d.texture; this.down.uniforms.uD.value.set(1 / d.width, 1 / d.height); this.draw(this.down, m); src = m; });
    for (let i = M.length - 1; i > 0; i--) { this.up.uniforms.tA.value = M[i].texture; this.up.uniforms.uD.value.set(1 / M[i].width, 1 / M[i].height); this.draw(this.up, M[i - 1]); }
    const f = this.final.uniforms; f.tA.value = t.accA.texture; f.tB.value = M[0].texture; f.uExp.value = this.exposure; f.uSeed.value = this.frame % 97; f.uAspect.value = this.w / this.h;
    this.draw(this.final, to); this.r.setRenderTarget(null);
  }
}

/** Two shadowing lights: a soft one (window sky or lamp) and the sun through the window. */
export class Lights {
  constructor(scene) {
    this.soft = new T.DirectionalLight(0xffffff, 1); this.sun = new T.DirectionalLight(0xffffff, 1);
    this.dir = { soft: new T.Vector3(-0.62, 0.42, 0.66).normalize(), sun: new T.Vector3(-0.7, 0.3, 0.6).normalize() }; this.size = { soft: 0.2, sun: 0.006 };
    for (const l of [this.soft, this.sun]) { l.castShadow = true; l.shadow.mapSize.set(3072, 3072); l.shadow.camera.near = 10; l.shadow.camera.far = 3000; scene.add(l, l.target); }
    this.focus = new T.Vector3(); this.span = 600; this.inv = new T.Matrix4();
  }
  place(camera, n) {
    const up = new T.Vector3(0, 1, 0);
    [["soft", this.soft], ["sun", this.sun]].forEach(([k, l], i) => {
      const d = this.dir[k].clone(); let size = this.size[k];
      if (n > 1) { // a still collects many points of the light, which gives exact shadows
        const a = 2 * Math.PI * halton(n, 2 + i * 9), q = Math.sqrt(halton(n, 3 + i * 10)) * size, x = new T.Vector3().crossVectors(d, up).normalize(), y = new T.Vector3().crossVectors(x, d);
        d.addScaledVector(x, q * Math.cos(a)).addScaledVector(y, q * Math.sin(a)).normalize(); size *= 0.12;
      }
      const s = l.shadow, c = s.camera, R = this.span;
      l.target.position.copy(this.focus); l.position.copy(this.focus).addScaledVector(d, 1500); l.updateMatrixWorld(); l.target.updateMatrixWorld();
      if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix(); }
      s.radius = (size * (c.far - c.near)) / (2 * R); s.bias = -0.35 / (c.far - c.near) - (0.9 * R) / 3072 / (c.far - c.near); s.normalBias = Math.max(0.12, (R / 3072) * 1.6);
      s.autoUpdate = l.intensity > 0.001; s.intensity = l.intensity > 0.001 ? 1 : 0;
    });
    // window as seen along the sun: a plane 1.7 m wide and 2.1 m high, placed so its light falls on the clock
    const d = this.dir.sun, x = new T.Vector3().crossVectors(up, d).normalize(), y = new T.Vector3().crossVectors(d, x), g = this.gobo ?? { x: 0, y: 0, w: 1500, h: 1500 };
    const m = new T.Matrix4().set(x.x / g.w, x.y / g.w, x.z / g.w, 0.5 - g.x / g.w, y.x / g.h, y.y / g.h, y.z / g.h, 0.5 - g.y / g.h, d.x, d.y, d.z, 0, 0, 0, 0, 1);
    shared.uGobo.value.multiplyMatrices(m, camera.matrixWorld); shared.uGoboOn.value = this.sun.intensity > 0.001 ? 1 : 0;
  }
}
