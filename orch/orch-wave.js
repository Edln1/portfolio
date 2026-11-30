// Orchestrated case-surface renderer with the authorized original shaders.
const vertexSource = `#version 300 es
in vec2 aUV0;
uniform vec4 uRect; // left, top, width, height in CSS px (viewport space, y down)
uniform vec2 uViewport;
uniform float uCanvasH;     // px the canvas spans (minus overscan); may exceed uViewport.y (touch)
uniform float uOverscan;    // scroll-attached canvas (touch): px of canvas above/below the viewport
uniform float uStretch; // signed: > 0 scrolling down (content moving up)
uniform float uBow;
uniform float uPinch;
uniform float uTime;
uniform float uFlare;
uniform float uZone;
uniform float uPullBand;   // the pull past the end of a case (setPull): the lower screen joins the band
uniform float uCurve;
uniform float uWave;
uniform sampler2D uCloth;   // x/y/z displacement per cloth node, in image heights
uniform float uClothOn;
uniform vec2 uClothGrid;    // cols, rows
uniform float uClothPersp;
uniform vec2 uCursor;       // CSS px
uniform float uActivity;    // |scroll speed|, 0..1 (the smoothed follower)
uniform float uFlareSlow;   // flare multiplier at rest / slow scroll
uniform float uFlareFast;   // flare multiplier at full speed
uniform float uFlow;        // flow amplitude at full speed, \xd7 image height
uniform float uFlowWaves;   // waves across the image height
uniform float uFlowPhase;   // advances with the scroll distance
uniform float uFlowShade;
uniform float uEffects;     // stretch / flare / flow strength (a morph: 0, coming back after it)
uniform float uClothAmt;    // cloth strength (likewise)
uniform vec3 uRipple;       // a landing ripple (ScrollStretch.ripple): front (0 top … 1 bottom), strength, width
// a morph to a full-screen case (ItemMorph): four corners (px) at the end, the ripple
uniform float uMorph;
uniform vec4 uQuadA;        // top-left x, y, top-right x, y
uniform vec4 uQuadB;        // bottom-right x, y, bottom-left x, y
uniform float uMorphWave;
uniform float uMorphPhase;
// …along the carpet's path (ItemMorph.path): a U in the (y, z) plane — down a back wall, a bend,
// along the floor toward the viewer, a bend, up a near wall
uniform vec4 uPathA;       // start y (the image's bottom edge), back wall length, bend radius, floor length
uniform vec4 uPathB;        // travel of the leading edge, sheet length, centre x, width
uniform vec4 uPathC;        // vanishing point x, y, perspective distance, blend to the corners
uniform float uPathTurn;    // how far the rows pulled into the panel have turned over (their back to the viewer)
out vec2 vUv;
out float vZone;
out float vScreenX;
out float vShade;
out float vFlowShade;
out float vFacing;

vec3 cloth(vec2 at) {
  return texture(uCloth, (at * (uClothGrid - 1.0) + 0.5) / uClothGrid).xyz;
}

// The carpet's path at arc length a (px from where it starts; < 0 = above that, on the back
// wall): position (y, z) and the direction it runs (ty, tz) — z toward the viewer, y down
vec4 carpetPath(float a) {
  float y0 = uPathA.x;
  float wall = uPathA.y;
  float r = uPathA.z;
  float floorLength = uPathA.w;
  float bend = 1.5707963 * r;
  if (a <= wall) {
    return vec4(y0 + a, 0.0, 1.0, 0.0);
  }
  a -= wall;
  float yb = y0 + wall;
  if (a <= bend) {
    float t = a / r;
    return vec4(yb + r * sin(t), r - r * cos(t), cos(t), sin(t));
  }
  a -= bend;
  float yf = yb + r;
  if (a <= floorLength) {
    return vec4(yf, r + a, 0.0, 1.0);
  }
  a -= floorLength;
  float zf = r + floorLength;
  if (a <= bend) {
    float t = a / r;
    return vec4(yf - r + r * cos(t), zf + r * sin(t), -sin(t), cos(t));
  }
  a -= bend;
  return vec4(yf - r - a, zf + r, -1.0, 0.0);
}

void main() {
  vec2 uv = aUV0;
  vUv = uv;
  float yTop = 1.0 - uv.y;
  float s = abs(uStretch) * uEffects;
  float dir = uStretch < 0.0 ? -1.0 : 1.0;
  // 0 at the LEADING edge (the one moving first), 1 at the trailing edge: the image stays
  // pinned where it leads and its tail lags behind, like an elastic sheet being pulled
  float trail = uStretch < 0.0 ? 1.0 - yTop : yTop;
  float px = uRect.x + uv.x * uRect.z;
  float py = uRect.y + yTop * uRect.w;

  // Cloth, in the image's own frame BEFORE stretch/flare: in-plane drag, then depth as
  // perspective (a lift toward the viewer enlarges the surface around the image centre)
  vShade = 0.0;
  if (uClothOn > 0.5) {
    vec3 d = cloth(uv) * uClothAmt;
    px += d.x * uRect.w;
    py -= d.y * uRect.w;
    vec2 c = uRect.xy + uRect.zw * 0.5;
    float grow = 1.0 + d.z * uClothPersp;
    px = c.x + (px - c.x) * grow;
    py = c.y + (py - c.y) * grow;
    // Fold normal (x right, y up) from the depth slope between neighbouring nodes
    vec2 node = 1.0 / (uClothGrid - 1.0);
    float aspect = uRect.z / uRect.w;
    float sx = (cloth(uv + vec2(node.x, 0.0)).z - cloth(uv - vec2(node.x, 0.0)).z) / (2.0 * node.x * aspect);
    float sy = (cloth(uv + vec2(0.0, node.y)).z - cloth(uv - vec2(0.0, node.y)).z) / (2.0 * node.y);
    vec3 n = normalize(vec3(-sx, -sy, 1.0));
    // Lit from the cursor, a little above the surface: 0 on a flat surface, \xb1 on the folds
    vec3 l = normalize(vec3(uCursor.x - px, py - uCursor.y, uRect.w * 0.6));
    vShade = (dot(n, l) - l.z) * uClothAmt;
  }
  // A landing ripple: ONE soft swell flowing up over the image and out at the top — no
  // simulation, so nothing reflects off the edges; the rows it passes widen a little and lift
  // (perspective), its front catches the light, its back falls into shade
  if (uRipple.y > 0.0) {
    float dy = (yTop - uRipple.x) / uRipple.z;
    float bump = exp(-dy * dy) * uRipple.y;
    float cx = uRect.x + uRect.z * 0.5;
    px = cx + (px - cx) * (1.0 + bump);
    py -= bump * uRect.w * 0.35;
    vShade += dy * exp(-dy * dy) * uRipple.y * 3.0;
  }
  // uniform stretch + a bow: the middle of the tail lags more than its corners
  py += dir * s * uRect.w * trail * (1.0 + uBow * sin(uv.x * 3.14159265));
  // the tail narrows slightly, so the stretch reads as elastic rather than a plain scale
  px += (0.5 - uv.x) * uRect.z * uPinch * s * trail * trail;

  // Entry flare, from where this vertex is ON SCREEN: 0 at the top of the bottom band, 1 at the
  // viewport's bottom edge (and below). Smoothstep then a power: the flare stays low and
  // blooms out near the edge, so the sides curve like a bell instead of forming a wedge.
  float f = py / uViewport.y;
  float z = clamp((f - (1.0 - uZone)) / max(uZone, 0.001), 0.0, 1.0);
  float zone = pow(z * z * (3.0 - 2.0 * z), uCurve);
  // pulling on past the end of a case: the lower part of the screen joins the band with the pull,
  // wherever the band itself is — the last image sits high there (flare, flow and oil all follow)
  zone = max(zone, uPullBand * smoothstep(0.0, 0.8, f));

  // Flow: while in the band, a soft wave travels UP through the image — fabric rippling as it
  // is pulled — with amplitude from the scroll SPEED and motion from the scroll DISTANCE (it
  // moves when you move, fades when you stop). Its slope shades the crests/troughs as folds.
  vFlowShade = 0.0;
  if (uFlow > 0.0 && zone > 0.001) {
    float strength = uActivity * zone * uEffects;
    float arg = yTop * uFlowWaves * 6.2831 + uFlowPhase;
    py += uFlow * strength * uRect.w * sin(arg);
    px += uFlow * 0.35 * strength * uRect.w * sin(arg * 0.7 + uv.x * 3.1416 + uFlowPhase * 0.3);
    vFlowShade = uFlowShade * strength * cos(arg);
  }

  // slow ripple travelling down the flare, a little out of phase left vs right
  float organic = 1.0 + uWave * sin(f * 6.0 - uTime * 0.8 + (uv.x - 0.5) * 2.2);
  // Curve follows the scroll speed: subtle when slow, full on a flick, relaxing as it settles
  float flareNow = uFlare * mix(uFlareSlow, uFlareFast, uActivity);
  px += (uv.x - 0.5) * uRect.z * flareNow * zone * organic * uEffects;

  // The morph: the carpet — its back (vFacing < 0) the case colour — with a ripple travelling
  // along it, blending into the four corners (bilinear) at the end
  vFacing = 1.0;
  if (uMorph > 0.5) {
    // The carpet: each row sits on the path at its own distance behind the leading (bottom)
    // edge, so the sheet bends through the U; perspective from a camera above the floor. Its
    // front faces the viewer on the back wall, up on the floor, AWAY on the near wall — there
    // its back (the case colour) shows. At the end it blends into the corners (the panel).
    vec4 at = carpetPath(uPathB.x - (1.0 - yTop) * uPathB.y);
    vec2 normal = vec2(-at.w, at.z);
    vec3 p3 = vec3(uPathB.z + (uv.x - 0.5) * uPathB.w, at.x, at.y);
    float ripple = uMorphWave * sin(yTop * 6.2831853 + uMorphPhase) * (0.65 + 0.35 * sin(uv.x * 3.1415927));
    p3.yz += normal * ripple;
    vec2 view = vec2(uPathC.y - p3.y, uPathC.z - p3.z);
    float facing = dot(normal, view) / max(length(view), 1.0);
    // (no light on it — a shading of the bends / floor read as a hard shadow, Joris 2026-10-27)
    vShade = 0.0;
    // the landing ripple already runs on the way back (Joris: "much earlier, one whole with the
    // transition") — the same swell as on the flat image below, before the projection: on the
    // back wall (where the carpet lands, k = 1) it is exactly that one, no step at the hand-over
    if (uRipple.y > 0.0) {
      float dy = (yTop - uRipple.x) / uRipple.z;
      float bump = exp(-dy * dy) * uRipple.y;
      p3.x = uPathB.z + (p3.x - uPathB.z) * (1.0 + bump);
      p3.y -= bump * uPathB.y * 0.35;
      vShade = dy * bump * 3.0;
    }
    float k = uPathC.z / max(uPathC.z - p3.z, 200.0);
    vec2 onPath = uPathC.xy + (p3.xy - uPathC.xy) * k;
    vec2 topEdge = mix(uQuadA.xy, uQuadA.zw, uv.x);
    vec2 bottomEdge = mix(uQuadB.zw, uQuadB.xy, uv.x);
    vec2 onCorners = mix(topEdge, bottomEdge, yTop);
    vec2 p = mix(onPath, onCorners, uPathC.w);
    px = p.x;
    py = p.y;
    // pulled into the panel's plane, a row turns with it: its back toward the viewer (the part
    // still lying on the floor showed its front — the image — into the panel). Each row flips
    // where the turn passes its own facing — a turn over, never a fade (the image side is never
    // dimmed, Joris 2026-10-27)
    vFacing = mix(facing, -1.0, max(uPathC.w, uPathTurn));
  }

  // (the oil with the other effects: off on a morph, coming back after it)
  vZone = zone * uEffects;
  vScreenX = px / uViewport.x;
  // (fixed canvas: uOverscan 0 → the viewport; touch: the canvas spans viewport \xb1 overscan)
  float cy = (py + uOverscan) / (uCanvasH + 2.0 * uOverscan);
  gl_Position = vec4(px / uViewport.x * 2.0 - 1.0, 1.0 - cy * 2.0, 0.0, 1.0);
}`;
const fragmentSource = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uPoster;  // a video's fallback image (images: their own texture, unused)
uniform float uPosterMix;   // 0 = video frames … 1 = fallback image
uniform vec2 uScale;
uniform vec2 uOffset;
uniform float uTime;
uniform float uOil;
uniform float uClothShade;
uniform float uAlpha;
uniform float uMorph;       // a morph to a full-screen case (ItemMorph)
uniform vec3 uCaseColor;
uniform vec3 uMorphRound;   // its size (px, from its corners) and corner radius (px)
// video control, drawn IN the image (VideoControl state): in frame px from the bottom-left
uniform vec4 uCtrl;     // visible, ring scale, progress, play
uniform vec3 uBars;     // bar0, bar1 (scaleY), anchored at top (1) / bottom (0)
uniform vec2 uFrame;    // frame size
uniform vec3 uRing;     // centre x, centre y, radius (to the stroke centre)
uniform vec4 uCtrlPull; // the magnetic pull (controlPull): the disc's x, y + the icon's on top of it
// the site's glass (CSS --glass-bg / --glass-blur / --glass-outline, readGlass): colour + alpha,
// blur radius (px), outline alpha — the ring's track is the glass's outline
uniform vec4 uGlass;
uniform float uGlassBlur;
uniform float uGlassOutline;
uniform vec4 uGlassHover;         // …hovered (--glass-bg-hover, --glass-outline-hover)
uniform float uGlassOutlineHover;
// "View case", drawn IN the image like the control (ImagePill), frame px, y up:
uniform vec4 uPill;       // shown, hover (the glass's colours), spotlight, the glass's scale
uniform vec4 uPillBox;    // the glass: centre x, y, half width, half height (a full capsule)
uniform vec4 uPillText;   // the copy's box: left, bottom, width, height
uniform vec2 uPillSpot;   // the spotlight's centre
uniform float uPillTurn;  // the click jump's turn (radians, clockwise on screen) about the glass's centre
uniform sampler2D uPillLabel; // the copy, white (alpha)
in vec2 vUv;
in float vZone;
in float vScreenX;
in float vShade;
in float vFlowShade;
in float vFacing;
out vec4 fragColor;

float wave(float x, float t) {
  return sin(x * 4.2 + t * 1.3) * 0.55 + sin(x * 9.7 - t * 2.0) * 0.3 + sin(x * 17.0 + t * 0.7) * 0.15;
}

// Coverage of the control at p (frame px, y up): ring (track = the glass's outline, progress arc from 12 o'clock,
// clockwise), pause bars, play triangle — all scaled with the ring, anti-aliased with fwidth so it
// stays crisp however the image is stretched or folded.
float bar(vec2 d, float cx, float s, float fromTop, float aa) {
  if (s < 0.002) {
    return 0.0;
  }
  float h = 12.0 * s;
  float cy = fromTop > 0.5 ? 6.0 - h * 0.5 : -6.0 + h * 0.5;
  vec2 q = abs(d - vec2(cx, cy)) - vec2(1.0, h * 0.5);
  float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  return 1.0 - smoothstep(-aa, aa, sd);
}

float control(vec2 p) {
  vec2 d = (p - uRing.xy - uCtrlPull.xy) / uCtrl.y;
  vec2 di = d - uCtrlPull.zw / uCtrl.y; // the icon: pulled a little further than the disc
  float aa = max(fwidth(d.x), fwidth(d.y)) * 0.75 + 1e-4;
  float r = length(d);
  float ring = 1.0 - smoothstep(0.75 - aa, 0.75 + aa, abs(r - uRing.z));
  float angle = atan(d.x, d.y);
  float along = (angle < 0.0 ? angle + 6.2831853 : angle) / 6.2831853;
  float done = 1.0 - smoothstep(uCtrl.z - aa / max(uRing.z * 6.2831853, 1.0), uCtrl.z, along);
  float cover = ring * mix(uGlassOutline, 1.0, done);
  cover = max(cover, bar(di, -3.0, uBars.x, uBars.z, aa));
  cover = max(cover, bar(di, 3.0, uBars.y, uBars.z, aa));
  if (uCtrl.w > 0.002) {
    // play triangle (11\xd713, optically nudged right), scaling in from 60%
    vec2 t = (di - vec2(1.0, 0.0)) / mix(0.6, 1.0, uCtrl.w);
    float e1 = -5.5 - t.x;
    float e2 = dot(t - vec2(-5.5, 6.5), normalize(vec2(6.5, 11.0)));
    float e3 = dot(t - vec2(-5.5, -6.5), normalize(vec2(6.5, -11.0)));
    float sd = max(e1, max(e2, e3));
    cover = max(cover, (1.0 - smoothstep(-aa, aa, sd)) * uCtrl.w);
  }
  return cover * uCtrl.x;
}

vec3 hueShift(vec3 c, float h) {
  const vec3 k = vec3(0.57735);
  float cosA = cos(h);
  float sinA = sin(h);
  return c * cosA + cross(k, c) * sinA + k * dot(k, c) * (1.0 - cosA);
}

// the image (or the video with its fallback mixed in) at q, with explicit gradients: these lookups also run
// in a loop inside a branch, where implicit derivatives are undefined (checker fringes)
vec3 sampleImage(vec2 q, vec2 gx, vec2 gy) {
  vec3 c = textureGrad(uTex, q, gx, gy).rgb;
  if (uPosterMix > 0.001) {
    c = mix(c, textureGrad(uPoster, q, gx, gy).rgb, uPosterMix);
  }
  return c;
}

// the image blurred around uv (like backdrop-filter: --glass-blur) — under the glass
vec3 glassBlur(vec2 uv, vec2 gx, vec2 gy) {
  vec3 blurred = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 2.3999632;
    vec2 o = vec2(cos(a), sin(a)) * uGlassBlur * sqrt((float(i) + 0.5) / 16.0);
    blurred += sampleImage(uv + o / uFrame * uScale, gx, gy);
  }
  return blurred / 16.0;
}

void main() {
  vec2 uv = (vUv - 0.5) * uScale + 0.5 + uOffset;
  vec2 gx = dFdx(uv);
  vec2 gy = dFdy(uv);
  vec3 color = sampleImage(uv, gx, gy);

  // Oil — the same thin-film colour cycle + hue drift as the fullscreen transition's zone,
  // living only in the entry band (strongest at the bottom edge, gone at the band's top)
  if (uOil > 0.0 && vZone > 0.001) {
    float ripple = wave(vScreenX * 1.6 + 0.7, uTime * 1.3);
    float oilT = vZone * 1.4 + ripple * 0.35 + uTime * 0.08;
    vec3 irid = 0.5 + 0.5 * cos(6.2831 * (oilT + vec3(0.0, 0.33, 0.67)));
    float oil = vZone * uOil;
    color = hueShift(color, oil * 0.7 * sin(oilT * 2.0));
    color = mix(color, color * (0.7 + 0.6 * irid) + irid * 0.03, oil);
  }
  // Cloth folds catch and lose the cursor light (multiplicative — an additive lift greys it)
  color *= clamp(1.0 + vShade * uClothShade + vFlowShade, 0.55, 1.45);
  // the control sits on a disc of the site's glass (Joris 2026-10-20: the inverted ring clashed with the image):
  // the image blurred underneath (like backdrop-filter, --glass-blur) under the glass colour (--glass-bg), the
  // icon white — the same glass as every pill (the art director's round, 2026-10-27)
  if (uCtrl.x > 0.002) {
    vec2 p = vUv * uFrame;
    vec2 d = (p - uRing.xy - uCtrlPull.xy) / uCtrl.y;
    float aa = max(fwidth(d.x), fwidth(d.y)) * 0.75 + 1e-4;
    // ends under the middle of the ring's 1.5px stroke, its soft edge hidden by the stroke (Joris 2026-10-22:
    // at ring + 1.5 a thin grey line showed outside the ring)
    float discR = uRing.z;
    float disc = (1.0 - smoothstep(discR - aa, discR + aa, length(d))) * uCtrl.x;
    if (disc > 0.001) {
      color = mix(color, mix(glassBlur(uv, gx, gy), uGlass.rgb, uGlass.a), disc);
    }
    color = mix(color, vec3(1.0), control(p));
  }
  // "View case": the glass-button look (the glass-button mixins) — the blurred image under the
  // glass colour, the 1px outline inside its edge, the spotlight (90px, 14% white) and the copy;
  // the glass scales about its centre on hover, the copy does not
  if (uPill.x > 0.002) {
    vec2 p = vUv * uFrame;
    // turned with the jump: sample the pill's own space (clockwise on screen = negative in y up)
    vec2 r = p - uPillBox.xy;
    float cs = cos(uPillTurn), sn = sin(uPillTurn);
    p = uPillBox.xy + vec2(cs * r.x - sn * r.y, sn * r.x + cs * r.y);
    float aa = max(fwidth(p.x), fwidth(p.y)) * 0.75 + 1e-4;
    float radius = uPillBox.w;
    vec2 e = abs((p - uPillBox.xy) / uPill.w) - vec2(uPillBox.z - radius, 0.0);
    float sd = (length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - radius) * uPill.w;
    float body = 1.0 - smoothstep(-aa, aa, sd);
    if (body > 0.001) {
      vec4 glass = mix(uGlass, uGlassHover, uPill.y);
      color = mix(color, mix(glassBlur(uv, gx, gy), glass.rgb, glass.a), body * uPill.x);
      float outline = clamp(body - (1.0 - smoothstep(-aa, aa, sd + 1.0)), 0.0, 1.0);
      color = mix(color, vec3(1.0), outline * mix(uGlassOutline, uGlassOutlineHover, uPill.y) * uPill.x);
      float spot = 0.08 * max(0.0, 1.0 - length(p - uPillSpot) / 90.0) * uPill.z; // (= the CSS spotlight)
      color = mix(color, vec3(1.0), spot * body * uPill.x);
    }
    vec2 t = (p - uPillText.xy) / uPillText.zw;
    if (t.x >= 0.0 && t.y >= 0.0 && t.x <= 1.0 && t.y <= 1.0) {
      color = mix(color, vec3(1.0), textureLod(uPillLabel, t, 0.0).a * uPill.x);
    }
  }
  float alpha = uAlpha;
  if (uMorph > 0.5) {
    // turned over, its back IS the case colour (lit by the lift)
    if (vFacing < 0.0) {
      color = uCaseColor * (1.0 + vShade * 0.6);
    }
    // rounded corners (the panel's): only inside the corner boxes — the straight edges stay
    // the geometry's own
    float radius = uMorphRound.z;
    vec2 q = abs((vUv - 0.5) * uMorphRound.xy) - (uMorphRound.xy * 0.5 - radius);
    if (radius > 0.0 && q.x > 0.0 && q.y > 0.0) {
      float d = length(q) - radius;
      float aa = max(fwidth(d), 0.0001);
      alpha *= 1.0 - smoothstep(-aa, aa, d);
    }
  }
  fragColor = vec4(color * alpha, alpha);
}`;

const settings = {
  strength: .09, bow: .45, pinch: .16, velocityFull: 3200, attack: .06, release: .30,
  flare: .2, flareZone: .45, flareCurve: 3, flareWave: .25, flareSlow: .35, flareFast: 3.1,
  oil: .58, flow: .035, flowWaves: 3.55, flowSpeed: 1.4, flowShade: .22,
  depth: .255, lift: .32, riseRange: .8, riseEase: 3
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const follow = (value, goal, elapsed, period) => value + (goal - value) * (1 - Math.exp(-elapsed / period));
const clothSettings = {
  tension: 1.56, stiffness: 13.4, damping: 8.15, push: 3, drag: 2,
  radius: .14, maxDisplacement: .105, shade: 2.2, perspective: .8,
  speedCurve: 1.6, speedRef: 1.5
};

function compile(gl, type, source, program) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program, shader);
  gl.deleteShader(shader);
}

function mesh(gl, cols, rows) {
  const uv = new Float32Array(2 * (cols + 1) * (rows + 1));
  const faces = new Uint16Array(6 * cols * rows);
  for (let row = 0; row <= rows; row += 1) for (let col = 0; col <= cols; col += 1) {
    const index = row * (cols + 1) + col;
    uv.set([col / cols, row / rows], index * 2);
    if (row === rows || col === cols) continue;
    const nextRow = index + cols + 1;
    faces.set([index, index + 1, nextRow, index + 1, nextRow + 1, nextRow], (row * cols + col) * 6);
  }
  const vao = gl.createVertexArray();
  const inputs = gl.createBuffer();
  const indices = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, inputs);
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  return { vao, inputs, indices, count: faces.length };
}

function makeTexture(gl, linear = true) {
  const texture = gl.createTexture();
  const filter = linear ? gl.LINEAR : gl.NEAREST;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function uploadMedia(gl, entry) {
  const { media } = entry;
  let width;
  let height;
  let time = 0;
  let source = media;
  if (media instanceof HTMLVideoElement) {
    if (media.readyState >= 2 && media.videoWidth) {
      width = media.videoWidth;
      height = media.videoHeight;
      time = media.currentTime;
    } else if (media.poster) {
      if (!entry.poster) {
        entry.poster = new Image();
        entry.poster.src = media.poster;
      }
      source = entry.poster;
    } else return false;
  }
  if (!width) {
    if (!source.complete || !source.naturalWidth) return false;
    width = source.naturalWidth;
    height = source.naturalHeight;
  }
  if (!entry.texture) entry.texture = makeTexture(gl);
  else gl.bindTexture(gl.TEXTURE_2D, entry.texture);
  const url = source.currentSrc;
  if (entry.source === source && entry.frame === time && entry.url === url) return true;
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  try {
    if (entry.width === width && entry.height === height) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    }
  } catch {
    return false;
  } finally {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  Object.assign(entry, { source, frame: time, url, width, height });
  return true;
}

class Cloth {
  constructor(aspect) {
    this.aspect = aspect;
    this.cols = 32;
    this.rows = clamp(Math.round(32 / aspect), 12, 40);
    this.accumulator = 0;
    this.energy = 0;
    const cells = this.cols * this.rows;
    this.positions = new Float32Array(cells * 3);
    this.velocity = new Float32Array(cells * 3);
    this.acceleration = new Float32Array(cells * 3);
    this.nodes = new Float32Array(cells * 4);
  }

  step(dt, cursor) {
    const { cols, rows, aspect, positions, velocity, acceleration } = this;
    const { tension, stiffness, damping, radius, speedRef, speedCurve, push, drag, maxDisplacement } = clothSettings;
    const dx = aspect / (cols - 1);
    const dy = 1 / (rows - 1);
    const dtStep = Math.min(1 / 120, .85 / (tension * Math.hypot(1 / dx, 1 / dy)));
    const xTension = (tension / dx) ** 2;
    const yTension = (tension / dy) ** 2;
    const cursorSpeed = cursor ? Math.hypot(cursor.vx, cursor.vy) : 0;
    const capped = Math.min(30, cursorSpeed);
    const normalized = cursorSpeed ? capped / cursorSpeed : 0;
    const speedFactor = capped > .001 ? (capped / speedRef) ** (speedCurve - 1) : 0;
    this.accumulator = Math.min(this.accumulator + dt, .05);
    while (this.accumulator >= dtStep) {
      this.accumulator -= dtStep;
      for (let row = 0; row < rows; row += 1) for (let col = 0; col < cols; col += 1) {
        const cell = (row * cols + col) * 3;
        const left = (row * cols + (col > 0 ? col - 1 : col + 1)) * 3;
        const right = (row * cols + (col < cols - 1 ? col + 1 : col - 1)) * 3;
        const lower = ((row > 0 ? row - 1 : row + 1) * cols + col) * 3;
        const upper = ((row < rows - 1 ? row + 1 : row - 1) * cols + col) * 3;
        let weight = 0;
        if (cursor && capped > .001) {
          const along = (col / (cols - 1) - cursor.u) * aspect;
          const across = row / (rows - 1) - cursor.v;
          weight = Math.exp(-(along ** 2 + across ** 2) / radius ** 2) * speedFactor;
        }
        for (let axis = 0; axis < 3; axis += 1) {
          const origin = positions[cell + axis];
          const waveX = xTension * (positions[left + axis] + positions[right + axis] - 2 * origin);
          const waveY = yTension * (positions[lower + axis] + positions[upper + axis] - 2 * origin);
          let pressure = 0;
          if (weight) pressure = axis === 0 ? drag * cursor.vx * normalized * weight :
            axis === 1 ? drag * cursor.vy * normalized * weight : -push * capped * weight;
          acceleration[cell + axis] = waveX + waveY - stiffness * origin - damping * velocity[cell + axis] + pressure;
        }
      }
      let energy = 0;
      for (let i = 0; i < positions.length; i += 1) {
        let rate = velocity[i] + acceleration[i] * dtStep;
        let position = positions[i] + rate * dtStep;
        if (Math.abs(rate) >= 50) rate = 0;
        if (Math.abs(position) >= 10) position = 0;
        const cushion = .7 * maxDisplacement;
        if (Math.abs(position) > cushion) {
          const buffer = maxDisplacement - cushion;
          position = Math.sign(position) * (cushion + buffer * Math.tanh((Math.abs(position) - cushion) / buffer));
          if (Math.sign(rate) === Math.sign(position)) rate *= .6;
        }
        velocity[i] = rate;
        positions[i] = position;
        energy += Math.abs(position) + .1 * Math.abs(rate);
      }
      this.energy = energy / positions.length;
    }
    for (let i = 0; i < cols * rows; i += 1) {
      this.nodes[i * 4] = positions[i * 3];
      this.nodes[i * 4 + 1] = positions[i * 3 + 1];
      this.nodes[i * 4 + 2] = positions[i * 3 + 2];
    }
  }
}

function updateCloth(entry, rect, pointerX, pointerY, dt, fine) {
  const radius = clothSettings.radius;
  const aspect = rect.w / rect.h;
  const u = (pointerX - rect.x) / rect.w;
  const v = 1 - (pointerY - rect.y) / rect.h;
  const hovered = fine && u > -radius / aspect && u < 1 + radius / aspect && v > -radius && v < 1 + radius;
  if (hovered && (!entry.cloth || Math.abs(entry.cloth.aspect - aspect) > .15)) entry.cloth = new Cloth(aspect);
  if (!entry.cloth) return null;
  const last = entry.cursor;
  let cursor = null;
  if (hovered) {
    let vx = last ? follow(last.vx, (u - last.u) * aspect / dt, dt, .03) : 0;
    let vy = last ? follow(last.vy, (v - last.v) / dt, dt, .03) : 0;
    const speedLimit = Math.min(1, 30 / (Math.hypot(vx, vy) || 1));
    vx *= speedLimit;
    vy *= speedLimit;
    cursor = { u, v, vx, vy };
  }
  entry.cursor = cursor;
  entry.cloth.step(dt, cursor);
  if (!hovered && entry.cloth.energy < .00002) entry.cloth = null;
  return entry.cloth;
}

export function createWaveLayer(canvas, items = []) {
  const noop = { update() {}, disable() {}, destroy() {} };
  if (!canvas) return noop;
  let gl, program, grid;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance'
    });
    if (!gl) return noop;
    program = gl.createProgram();
    compile(gl, gl.VERTEX_SHADER, vertexSource, program);
    compile(gl, gl.FRAGMENT_SHADER, fragmentSource, program);
    gl.bindAttribLocation(program, 0, 'aUV0');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    grid = mesh(gl, 24, 48);
  } catch {
    return noop;
  }
  const entries = items
    .filter(item => item.element && item.media)
    .map(item => {
      const [x] = getComputedStyle(item.media).objectPosition.split(' ');
      const positionX = x.endsWith('%') ? Number.parseFloat(x) / 100 : .5;
      return { ...item, positionX, cloth: null, shown: false };
    });
  const touch = matchMedia('(pointer: coarse)');
  const locations = new Map();
  const loc = name => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name);
  };
  const u = (name, value) => gl.uniform1f(loc(name), value);
  const u2 = (name, x, y) => gl.uniform2f(loc(name), x, y);
  const u3 = (name, x, y, z) => gl.uniform3f(loc(name), x, y, z);
  const u4 = (name, x, y, z, w) => gl.uniform4f(loc(name), x, y, z, w);
  const bind = (unit, value) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, value);
  };

  const clothTexture = makeTexture(gl, Boolean(gl.getExtension('OES_texture_float_linear')));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(4));
  const blank = makeTexture(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  bind(1, clothTexture);
  bind(2, blank);
  gl.useProgram(program);
  for (const [name, unit] of [['uTex', 0], ['uPoster', 0], ['uCloth', 1], ['uPillLabel', 2]]) {
    gl.uniform1i(loc(name), unit);
  }
  u('uBow', settings.bow);
  u('uPinch', settings.pinch);
  u('uZone', settings.flareZone);
  u('uCurve', settings.flareCurve);
  u('uWave', settings.flareWave);
  u('uFlareSlow', settings.flareSlow);
  u('uFlareFast', settings.flareFast);
  u('uFlowWaves', settings.flowWaves);
  u('uFlowShade', settings.flowShade);
  u('uClothShade', clothSettings.shade);
  u('uClothPersp', clothSettings.perspective);
  u2('uClothGrid', 1, 1);
  u4('uPill', 0, 0, 0, 1);
  u4('uCtrl', 0, 1, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let lastTime = 0;
  let lastScroll;
  let activity = 0;
  let speed = 0;
  let phase = 0;
  let alive = true;

  function show(entry, active) {
    if (entry.shown === active) return;
    entry.shown = active;
    const nativeStyle = entry.media.style;
    if (active) {
      entry.nativeVisibility = nativeStyle.getPropertyValue('visibility');
      entry.nativeVisibilityPriority = nativeStyle.getPropertyPriority('visibility');
      nativeStyle.setProperty('visibility', 'hidden', 'important');
      entry.element.dataset.waveVisible = '';
    } else {
      if (entry.nativeVisibility) {
        nativeStyle.setProperty('visibility', entry.nativeVisibility, entry.nativeVisibilityPriority);
      } else nativeStyle.removeProperty('visibility');
      delete entry.element.dataset.waveVisible;
    }
  }

  function disable() {
    for (const entry of entries) {
      show(entry, false);
      entry.cloth = null;
      entry.cursor = null;
    }
    delete canvas.dataset.orchWave;
    if (alive) gl.clear(gl.COLOR_BUFFER_BIT);
    lastTime = 0;
    lastScroll = undefined;
    activity = 0;
    speed = 0;
  }

  function update(options = {}) {
    if (!alive || document.hidden) return;
    if (options.active === false || options.motion === false) {
      if (lastTime) disable();
      return;
    }
    const now = performance.now();
    if (lastTime && now - lastTime < 29) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const time = now / 1000;
    const scroll = options.scroll ?? window.scrollY;
    const dt = lastTime ? clamp((now - lastTime) / 1000, 1 / 240, .1) : 1 / 35;
    const delta = lastScroll === undefined ? 0 : scroll - lastScroll;
    const goal = clamp(delta / dt / settings.velocityFull, -1, 1);
    const rising = (Math.sign(activity) === Math.sign(goal) || activity === 0) && Math.abs(goal) > Math.abs(activity);
    activity = follow(activity, goal, dt, rising ? settings.attack : settings.release);
    speed = follow(speed, Math.abs(goal), dt, Math.abs(goal) > speed ? settings.attack : settings.release);
    phase = (phase + delta / height * settings.flowSpeed * Math.PI * 2) % (2000 * Math.PI);
    const pointerX = width * (options.pointerX ?? .5);
    const pointerY = height * (options.pointerY ?? .5);
    lastTime = now;
    lastScroll = scroll;
    const density = Math.min(window.devicePixelRatio || 1, 1.25, 1570 / width, 1140 / height);
    const w = Math.round(width * density);
    const h = Math.round(height * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(grid.vao);
    u2('uViewport', width, height);
    u2('uCursor', pointerX, pointerY);
    u('uCanvasH', height);
    u('uTime', time);
    u('uStretch', activity * settings.strength);
    u('uActivity', speed);
    u('uFlare', settings.flare);
    u('uOil', settings.oil);
    u('uFlow', settings.flow);
    u('uFlowPhase', phase);
    u('uEffects', 1);
    u('uClothAmt', 1);
    let drawn = 0;
    for (const entry of entries) {
      const rect = entry.element.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.top >= height + 100 || rect.bottom <= -100) {
        show(entry, false);
        entry.cloth = null;
        entry.cursor = null;
        continue;
      }
      gl.activeTexture(gl.TEXTURE0);
      if (!uploadMedia(gl, entry)) {
        show(entry, false);
        continue;
      }
      const depth = entry.depth ?? .75;
      const rise = clamp((rect.top / height - (1 - settings.riseRange)) / settings.riseRange, 0, 1);
      const offset = settings.depth * depth * (rect.top + rect.height / 2 - height / 2)
        + settings.lift * height * Math.pow(rise, settings.riseEase);
      const region = { x: rect.left, y: rect.top + offset, w: rect.width, h: rect.height };
      u4('uRect', region.x, region.y, region.w, region.h);
      const mediaAspect = entry.width / entry.height;
      const frameAspect = region.w / region.h;
      const scaleX = Math.min(1, frameAspect / mediaAspect);
      u2('uScale', scaleX, Math.min(1, mediaAspect / frameAspect));
      u2('uOffset', (entry.positionX - .5) * (1 - scaleX), 0);
      u2('uFrame', region.w, region.h);
      u('uAlpha', 1);
      const sim = updateCloth(entry, region, pointerX, pointerY, dt, !touch.matches);
      if (sim) {
        bind(1, clothTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, sim.cols, sim.rows, 0, gl.RGBA, gl.FLOAT, sim.nodes);
        u2('uClothGrid', sim.cols, sim.rows);
      }
      u('uClothOn', Number(Boolean(sim)));
      u3('uRipple', 0, 0, .22);
      gl.drawElements(gl.TRIANGLES, grid.count, gl.UNSIGNED_SHORT, 0);
      show(entry, true);
      drawn += 1;
    }
    if (drawn) canvas.dataset.orchWave = 'active';
    else delete canvas.dataset.orchWave;
  }

  function lost(event) {
    event.preventDefault();
    alive = false;
    disable();
  }
  canvas.addEventListener('webglcontextlost', lost);
  function onHidden() { if (document.hidden) disable(); }
  document.addEventListener('visibilitychange', onHidden);

  function destroy() {
    disable();
    alive = false;
    canvas.removeEventListener('webglcontextlost', lost);
    document.removeEventListener('visibilitychange', onHidden);
    for (const entry of entries) if (entry.texture) gl.deleteTexture(entry.texture);
    gl.deleteTexture(blank);
    gl.deleteTexture(clothTexture);
    gl.deleteBuffer(grid.inputs);
    gl.deleteBuffer(grid.indices);
    gl.deleteVertexArray(grid.vao);
    gl.deleteProgram(program);
  }
  return { update, disable, destroy };
}
