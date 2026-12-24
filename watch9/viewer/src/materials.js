// Materials. Printed plastic shows its 0.2 mm layers, metal its machining, and every surface takes
// ambient occlusion and slightly rounded edges from the depth pass of the frame.
import * as T from "three";

export const shared = {
  tAO: { value: null }, tNrm: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uPx: { value: 1 }, uFrame: { value: 0 },
  uGobo: { value: new T.Matrix4() }, uGoboOn: { value: 0 }, uScreen: { value: 1 }, tWall: { value: null }, uLive: { value: 0 }, uDim: { value: 0 }, uAoOn: { value: 1 },
};

// ---- shadows: blocker search, then a penumbra that widens with distance
function hook(chunk, from, to, code) { // replaces the last piece between two marks
  const t = T.ShaderChunk[chunk], a = t.lastIndexOf(from), b = t.lastIndexOf("#endif", t.indexOf(to, a));
  if (a < 0 || b < a) throw new Error("three.js changed its shader " + chunk);
  T.ShaderChunk[chunk] = t.slice(0, a) + code + t.slice(b);
}
hook("shadowmap_pars_fragment", "float getShadow( sampler2D shadowMap", "NUM_SUN_LIGHT_SHADOWS > 0", /* glsl */ `
  uniform float uFrame, uLive;
  float ign9( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
  vec2 vogel9( int i, int n, float phi ) { float r = sqrt( ( float( i ) + 0.5 ) / float( n ) ), t = float( i ) * 2.39996323 + phi; return vec2( cos( t ), sin( t ) ) * r; }
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    // shadowRadius: penumbra in shadow map widths for one unit of depth
    vec3 c = shadowCoord.xyz / shadowCoord.w;
    if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0 || shadowIntensity <= 0.0 ) return 1.0;
    float phi = ign9( gl_FragCoord.xy + 5.588238 * mod( uFrame, 64.0 ) ) * 6.2831853;
    float z = c.z + shadowBias, texel = 1.0 / shadowMapSize.x;
    float search = clamp( shadowRadius * 0.16, 2.0 * texel, 0.06 );
    float sum = 0.0, n = 0.0;
    int nb = uLive > 0.5 ? 7 : 12, nf = uLive > 0.5 ? 10 : 20;
    for ( int i = 0; i < nb; i ++ ) {
      float d = texture2D( shadowMap, c.xy + vogel9( i, nb, phi ) * search ).r;
      if ( d < z ) { sum += d; n += 1.0; }
    }
    if ( n < 0.5 ) return 1.0;
    float w = max( ( z - sum / n ) * shadowRadius, 1.1 * texel );
    float lit = 0.0, slope = 0.35 * w / max( shadowRadius, 1e-4 );
    for ( int i = 0; i < nf; i ++ ) {
      vec2 o = vogel9( i, nf, phi + 1.7 );
      lit += step( z - slope * length( o ) * 0.5, texture2D( shadowMap, c.xy + o * w ).r );
    }
    return mix( 1.0, lit / float( nf ), shadowIntensity );
  }
`);
// sunlight comes through a window with six panes
T.ShaderChunk.lights_pars_begin += /* glsl */ `
uniform mat4 uGobo; uniform float uGoboOn;
float gobo9( vec3 viewPos ) {
  if ( uGoboOn < 0.5 ) return 1.0;
  vec2 p = ( uGobo * vec4( viewPos, 1.0 ) ).xy;                     // window coordinates, 0..1 in both directions
  const vec2 soft = vec2( 0.022, 0.014 );
  vec2 edge = smoothstep( -soft, soft, p ) * smoothstep( -soft, soft, 1.0 - p );
  float v = smoothstep( 0.0, soft.x * 2.0, abs( p.x - 0.5 ) - 0.012 );
  float h = smoothstep( 0.0, soft.y * 2.0, abs( p.y - 0.3333 ) - 0.007 ) * smoothstep( 0.0, soft.y * 2.0, abs( p.y - 0.6667 ) - 0.007 );
  return edge.x * edge.y * v * h;
}`;
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(/(vDirectionalShadowCoord\[ i \] \) : 1\.0;\s*#endif)/, `$1
		#if ( UNROLLED_LOOP_INDEX == 1 )
		directLight.color *= gobo9( - vViewPosition );
		#endif`);
if (!T.ShaderChunk.lights_fragment_begin.includes("gobo9")) throw new Error("three.js changed its shader lights_fragment_begin");

const PARS = /* glsl */ `
uniform sampler2D tAO, tNrm; uniform vec2 uRes; uniform float uPx, uScreen, uAoOn;
uniform highp mat3 normalMatrix;
uniform vec4 uSurf;     // layer bump, bed side (+1 front, -1 back, 0 none), grain, seed
varying vec3 vP9, vN9;
float h31( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float vnoise( vec3 p ) {
  vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( h31( i ), h31( i + vec3( 1, 0, 0 ) ), f.x ), mix( h31( i + vec3( 0, 1, 0 ) ), h31( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( h31( i + vec3( 0, 0, 1 ) ), h31( i + vec3( 1, 0, 1 ) ), f.x ), mix( h31( i + vec3( 0, 1, 1 ) ), h31( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
float fbm9( vec3 p ) { return 0.5 * vnoise( p ) + 0.27 * vnoise( p * 2.03 + 7.1 ) + 0.15 * vnoise( p * 4.1 + 3.7 ) + 0.08 * vnoise( p * 8.3 ); }
float rough9 = 0.0;     // detail too fine to see becomes roughness
vec3 round9( vec3 n ) { // edges of real parts are never perfectly sharp
  if ( uScreen < 0.5 ) return n;
  vec2 uv = gl_FragCoord.xy / uRes; float z = vViewPosition.z, r = clamp( 0.28 * uPx / z, 0.8, 6.0 );
  vec3 s = n * 1.5;
  for ( int i = 0; i < 8; i ++ ) {
    float a = 0.785398 * float( i ) + 0.3, k = ( i & 1 ) == 0 ? 1.0 : 0.6;
    vec4 t = texture2D( tNrm, uv + vec2( cos( a ), sin( a ) ) * r * k / uRes );
    if ( abs( t.w - z ) < 0.9 ) s += t.xyz;
  }
  return normalize( s );
}
`;
const FDM = /* glsl */ `
vec3 bump9( vec3 n ) {
  vec3 o = normalize( vN9 ), d = vec3( 0.0 ); float up = abs( o.z );
  if ( up < 0.86 ) {
    float q = vP9.z / 0.2, w = fwidth( q ), k = 1.0 - smoothstep( 0.35, 0.9, w ), a = uSurf.x * ( 1.0 - up );
    float s = fract( q ) - 0.5; d.z += a * ( s * 1.7 + 5.0 * s * s * s ) * k; rough9 += a * a * 0.5 * ( 1.0 - k );
    d.z += 0.05 * ( vnoise( vec3( floor( q ) * 7.3, vP9.xy * 0.35 ) ) - 0.5 ) * k;
  } else if ( o.z * uSurf.y > 0.0 ) {
    vec3 g = vP9 * 5.2; float w = fwidth( g.x ) + fwidth( g.y ), k = 1.0 - smoothstep( 0.6, 1.6, w );    // textured print bed
    d.xy += 0.32 * uSurf.x * k * ( vec2( vnoise( g ), vnoise( g + 19.7 ) ) - 0.5 ); rough9 += 0.02 * ( 1.0 - k );
  } else {
    float q = dot( vP9.xy, vec2( 0.7071, uSurf.w > 0.5 ? 0.7071 : -0.7071 ) ) / 0.42, w = fwidth( q ), k = 1.0 - smoothstep( 0.35, 0.9, w );
    float s = fract( q ) - 0.5; d.xy += vec2( 0.7071, uSurf.w > 0.5 ? 0.7071 : -0.7071 ) * 0.42 * uSurf.x * ( s * 1.4 + 5.0 * s * s * s ) * k; rough9 += uSurf.x * uSurf.x * 0.12 * ( 1.0 - k );
  }
  return normalize( n + normalMatrix * d );
}`;
const METAL = /* glsl */ `
vec3 bump9( vec3 n ) {
  float r = length( vP9.xy ), q = r * 9.0, w = fwidth( q ), k = 1.0 - smoothstep( 0.4, 1.2, w );
  float g = vnoise( vec3( q, 0.0, uSurf.w * 9.0 ) ) - 0.5; vec3 e = vec3( vP9.xy / max( r, 0.01 ), 0.0 );
  rough9 += 0.004 * ( 1.0 - k );
  return normalize( n + normalMatrix * ( e * g * 0.1 * uSurf.x * k ) );
}`;
const BRUSHED = /* glsl */ `
vec3 bump9( vec3 n ) {      // drawn steel, lines along the bar
  float q = ( abs( vN9.x ) > 0.5 ? vP9.z : vP9.x ) * 7.0, w = fwidth( q ), k = 1.0 - smoothstep( 0.5, 1.5, w ), y = vP9.y * 0.035;
  float g = vnoise( vec3( q, y, 3.0 ) ) - 0.5 + 0.6 * ( vnoise( vec3( q * 0.21, y * 0.6, 9.0 ) ) - 0.5 ); rough9 += 0.015 * ( 1.0 - k );
  vec3 e = abs( vN9.x ) > 0.5 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
  return abs( vN9.y ) > 0.7 ? n : normalize( n + normalMatrix * ( e * g * 0.16 * mix( 0.5, 1.0, k ) ) );
}`;
const PLAIN = `vec3 bump9( vec3 n ) { return n; }`;
const WALL = /* glsl */ `
uniform sampler2D tWall; vec4 wall9;
vec3 bump9( vec3 n ) {
  wall9 = texture2D( tWall, vP9.xy / 640.0 ); vec4 far9 = texture2D( tWall, vP9.yx / 2900.0 + 0.37 ); wall9.b = 0.6 * wall9.b + 0.4 * far9.b;
  return normalize( n - normalMatrix * vec3( ( wall9.rg - 0.5 ) * 0.5 + ( far9.rg - 0.5 ) * 0.07, 0.0 ) * uSurf.x );
}`;
/** Drawn once at the start: slope of trowelled plaster in r and g, tint in b. Repeats after 640 mm. */
export const WALL_TEXTURE = /* glsl */ `
varying vec2 vUv;
float h( vec2 p, float n ) { p = mod( p, n ); vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float v( vec2 p, vec2 n ) { p *= n; vec2 i = floor( p ), f = fract( p ); f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); i = mod( i, n ); vec2 j = mod( i + 1.0, n );
  return mix( mix( h( i, 1e4 ), h( vec2( j.x, i.y ), 1e4 ), f.x ), mix( h( vec2( i.x, j.y ), 1e4 ), h( j, 1e4 ), f.x ), f.y ); }
float fb( vec2 p, vec2 n ) { return 0.5 * v( p, n ) + 0.27 * v( p + 0.31, n * 2.0 ) + 0.15 * v( p + 0.67, n * 4.0 ) + 0.08 * v( p + 0.13, n * 8.0 ); }
float H( vec2 p ) { return 1.5 * fb( p, vec2( 7.0, 11.0 ) ) + 0.2 * fb( p + 0.5, vec2( 58.0 ) ) + 0.09 * v( p, vec2( 352.0 ) ); }
void main() { float e = 1.0 / 2048.0, a = H( vUv ); vec2 d = vec2( H( vUv + vec2( e, 0.0 ) ), H( vUv + vec2( 0.0, e ) ) ) - a; gl_FragColor = vec4( d / ( e * 640.0 ) / 0.5 + 0.5, fb( vUv + 0.21, vec2( 3.0 ) ), 1.0 ); }`;
const FLOOR = /* glsl */ `
vec3 plank9( vec2 p, out float edge ) {
  float w = 118.0, i = floor( p.y / w ), s = fract( sin( i * 91.7 ) * 437.5 ) * 1700.0, j = floor( ( p.x + s ) / 1700.0 );
  vec2 f = vec2( mod( p.x + s, 1700.0 ), mod( p.y, w ) );
  edge = min( min( f.x, 1700.0 - f.x ), min( f.y, w - f.y ) ); float id = fract( sin( i * 13.3 + j * 71.1 ) * 951.3 );
  float g = fbm9( vec3( p.x * 0.0045, p.y * 0.055, id * 50.0 ) ), l = fbm9( vec3( p.x * 0.02, p.y * 0.42, id * 90.0 ) );
  return mix( vec3( 0.20, 0.105, 0.047 ), vec3( 0.42, 0.245, 0.125 ), clamp( g * 0.85 + l * 0.5 - 0.15 + ( id - 0.5 ) * 0.35, 0.0, 1.0 ) ) * smoothstep( 0.2, 1.8, edge );
}
vec3 bump9( vec3 n ) { return n; }`;

/** kind: fdm, metal, plain, wall, floor. surf: [bump, bed side, grain, seed] */
export function make(kind, o, surf = [0, 0, 0, 0]) {
  const { ring, ...rest } = o;
  const m = new T.MeshPhysicalMaterial({ roughness: 0.5, metalness: 0, ...rest });
  m.userData = { kind, surf: { value: new T.Vector4(...surf) } };
  if (ring) m.anisotropy = ring;
  const lib = { fdm: FDM, metal: METAL, plain: PLAIN, brushed: BRUSHED, wall: WALL, floor: FLOOR }[kind];
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, { uSurf: m.userData.surf, uGhost: (m.userData.ghost ??= { value: 0 }), uLit: (m.userData.lit ??= { value: 0 }) });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP9, vN9;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvP9 = position; vN9 = normal;");
    let f = s.fragmentShader.replace("#include <clipping_planes_pars_fragment>", "#include <clipping_planes_pars_fragment>\nuniform float uGhost, uLit, uDim;\n" + PARS + lib)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + (kind === "wall" || kind === "floor" ? "" : "normal = round9( normal );") + " nonPerturbedNormal = normal; normal = bump9( normal );\n#ifdef USE_CLEARCOAT\nvec3 cc9 = normalize( mix( nonPerturbedNormal, normal, 0.35 ) );\n#endif")
      .replace("#include <clearcoat_normal_fragment_begin>", "#ifdef USE_CLEARCOAT\nvec3 clearcoatNormal = cc9;\n#endif")
      .replace("#include <lights_physical_fragment>", `
        ${kind === "fdm" ? "float mott = fbm9( vP9 * 0.09 + uSurf.w * 7.0 ) - 0.5; diffuseColor.rgb *= 1.0 + 0.10 * mott * uSurf.z; roughnessFactor *= 1.0 + 0.25 * mott * uSurf.z;" : ""}
        ${kind === "metal" ? "roughnessFactor *= 1.0 + 0.5 * uSurf.z * ( fbm9( vP9 * vec3( 0.12, 0.12, 0.4 ) + uSurf.w ) - 0.5 );" : ""}
        ${kind === "wall" ? "diffuseColor.rgb *= 0.95 + 0.1 * wall9.b;" : ""}
        ${kind === "floor" ? "float edge9; diffuseColor.rgb = plank9( vP9.xy, edge9 ); roughnessFactor = 0.42 + 0.2 * fbm9( vec3( vP9.x * 0.01, vP9.y * 0.08, 1.0 ) );" : ""}
        roughnessFactor = sqrt( min( 1.0, roughnessFactor * roughnessFactor + rough9 ) );
        #include <lights_physical_fragment>`)
      .replace("#include <aomap_fragment>", `
        float ao9 = uAoOn > 0.5 ? texture2D( tAO, gl_FragCoord.xy / uRes ).r : 1.0;
        vec3 alb9 = material.diffuseColor, ma = 2.0404 * alb9 - 0.3324, mb = -4.7951 * alb9 + 0.6417, mc = 2.7552 * alb9 + 0.6903;
        vec3 mao = max( vec3( ao9 ), ( ( ao9 * ma + mb ) * ao9 + mc ) * ao9 );       // light bounced between nearby walls
        reflectedLight.indirectDiffuse *= mao;
        float nv9 = saturate( dot( geometryNormal, geometryViewDir ) ), so9 = computeSpecularOcclusion( nv9, ao9, material.roughness );
        reflectedLight.indirectSpecular *= mix( vec3( so9 ), mix( vec3( so9 ), vec3( 1.0 ), 0.35 * so9 ), metalnessFactor );
        reflectedLight.directDiffuse *= mix( 1.0, ao9, 0.18 );
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= computeSpecularOcclusion( nv9, ao9, material.clearcoatRoughness );
        #endif`)
      .replace("#include <opaque_fragment>", `
        if ( uGhost > 0.5 ) { float fr = pow( 1.0 - saturate( abs( dot( nonPerturbedNormal, geometryViewDir ) ) ), 2.2 ); diffuseColor.a = mix( 0.07, 0.55, fr ); outgoingLight = outgoingLight * 0.9 + diffuse * 0.12; }
        ${kind === "wall" || kind === "floor" ? "" : "outgoingLight = mix( outgoingLight, vec3( dot( outgoingLight, vec3( 0.3, 0.59, 0.11 ) ) ) * vec3( 0.46, 0.5, 0.56 ), uDim * ( 1.0 - uLit ) );"}
        #include <opaque_fragment>`);
    if (ring) f = f.replace("#include <normal_fragment_begin>", T.ShaderChunk.normal_fragment_begin.replace(/mat3 tbn = getTangentFrame\([\s\S]*?\);/, "vec3 t9 = normalize( normalMatrix * vec3( -vP9.y, vP9.x, 0.0001 ) ); t9 = normalize( t9 - normal * dot( t9, normal ) ); mat3 tbn = mat3( t9, cross( normal, t9 ), normal );"));
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => kind + (ring ? "r" : "");
  return m;
}

const hex = (h) => new T.Color(h);
/** Filament colours of the clock as printed. */
export const PLA = {
  base: "#2c4353", frame: "#5d7e93", works: "#47677c", ochre: "#dd9a35", copper: "#b06b35", tan: "#c99650", brown: "#96603a", olive: "#76894a",
  teal: "#14706e", red: "#ad3524", cream: "#ece2cd", navy: "#132b49", wine: "#641617", sand: "#cfa653", grey: "#93a4ae", blue: "#2d5f97", amber: "#dc8d2d", night: "#17294a", gold: "#e8c98a",
};
let seed = 0;
export function plastic(name, bed = -1, opt = {}) {
  seed = (seed * 7 + 3) % 11;
  return make("fdm", { color: hex(PLA[name]), roughness: opt.rough ?? 0.47, specularIntensity: 0.9, clearcoat: 0, ...opt.mat }, [opt.bump ?? 0.42, bed, 1, seed / 11]);
}
/** The same clock built the old way: brass wheels, blued steel, enamel. */
export const METALS = {
  brass: (r = 0.27) => make("metal", { color: new T.Color(0.83, 0.6, 0.27), metalness: 1, roughness: r, ring: 0.55 }, [1, 0, 1, 0.3]),
  steel: (r = 0.3) => make("metal", { color: new T.Color(0.6, 0.6, 0.58), metalness: 1, roughness: r, ring: 0.4 }, [1, 0, 1, 0.7]),
  blued: () => make("metal", { color: new T.Color(0.035, 0.075, 0.25), metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1 }, [0.4, 0, 0.6, 0.2]),
  bronze: () => make("metal", { color: new T.Color(0.56, 0.32, 0.17), metalness: 1, roughness: 0.34, ring: 0.45 }, [1, 0, 1, 0.5]),
  frame: () => make("metal", { color: new T.Color(0.05, 0.062, 0.075), metalness: 0.85, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.35 }, [0.3, 0, 1, 0.1]),
  enamel: (c) => make("plain", { color: hex(c), roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06 }),
  ruby: () => make("plain", { color: hex("#8f1022"), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
};
export const HARDWARE = {
  rod: () => make("metal", { color: new T.Color(0.86, 0.63, 0.29), metalness: 1, roughness: 0.2 }, [0.2, 0, 0.5, 0.4]),
  steel: () => make("metal", { color: new T.Color(0.56, 0.57, 0.58), metalness: 1, roughness: 0.26 }, [0.5, 0, 0.8, 0.6]),
  zinc: () => make("metal", { color: new T.Color(0.62, 0.63, 0.65), metalness: 1, roughness: 0.38 }, [0.5, 0, 1, 0.8]),
  weight: () => make("metal", { color: new T.Color(0.84, 0.61, 0.28), metalness: 1, roughness: 0.24 }, [0.25, 0, 0.7, 0.2]),
  bar: () => make("brushed", { color: new T.Color(0.68, 0.67, 0.655), metalness: 1, roughness: 0.3 }, [1, 0, 1, 0]),
  brassbar: () => make("brushed", { color: new T.Color(0.84, 0.61, 0.28), metalness: 1, roughness: 0.27 }, [1, 0, 1, 0]),
  dark: () => make("plain", { color: hex("#0a0b0c"), roughness: 0.8 }),
  cord: () => make("plain", { color: hex("#cbb48c"), roughness: 0.95 }),
};
