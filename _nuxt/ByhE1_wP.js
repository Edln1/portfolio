import{B as e,L as t,R as n,et as r,p as i,pt as a,u as o}from"./w3mIimqB.js";import{a as s,o as c}from"./DS3z09WF.js";import{n as l}from"#entry";import{Dt as u,Et as d,G as f,I as p,Ot as m,Tt as ee,_t as te,d as h,f as ne,g as re,gt as ie,it as ae,m as g,mt as oe,n as se,pt as ce,u as le}from"./CxsLJDnj.js";var _=10,ue=`
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,de=.55,fe=.13,pe=l({__name:`MistField`,props:{isPlaying:{type:Boolean,default:!0},resolution:{type:Number,default:.5},maxPixels:{type:Number,default:52e4},density:{type:Number,default:1},speed:{type:Number,default:.35},scrollBoost:{type:Number,default:1},form:{type:Number,default:1},shape:{type:String,default:`orb`},shafts:{type:Number,default:.85},light:{type:Number,default:1},wake:{type:Number,default:1},wakeRadius:{type:Number,default:.1},parallax:{type:Number,default:1},endOver:{type:Number,default:0},endShade:{type:Number,default:0},endAccent:{type:Number,default:1},endVignette:{type:Number,default:0},sceneTint:{type:Number,default:.85},tint:{type:String,default:`#2f9bb5`},accent:{type:Number,default:.45},vignette:{type:Number,default:0},shade:{type:Number,default:0},shadeAt:{type:Number,default:0},shadeOver:{type:Number,default:.7},shadeCover:{type:Number,default:0},vignetteIn:{type:Number,default:0},vignetteDelay:{type:Number,default:0},vignetteScrollFade:{type:Number,default:0},vignetteReturnAt:{type:Number,default:0},vignetteReturnOver:{type:Number,default:.7},hoverMode:{type:String,default:`beam`},bleed:{type:Number,default:0},bleedTarget:{type:String,default:``},bleedReach:{type:Number,default:.9},bleedRadius:{type:Number,default:20},seeThrough:{type:Number,default:0},disturb:{type:Number,default:0},veil:{type:Number,default:0},veilClear:{type:Number,default:.8},occlude:{type:Number,default:0},palette:{type:Array,default:()=>[`#CC4F8C`,`#E4393C`,`#23CF48`,`#17FFFF`,`#0646FF`]}},setup(l,{expose:pe}){let v=l,me=[`orb`,`ring`,`eye`],y=a(null),b=a(null),he=c(`(prefers-reduced-motion: reduce)`),x=null,ge=null,_e=null,ve=null,S=null,ye=null,C=null,w=null,be=0,xe=0,Se=0,Ce=0,we=!0,Te=null,Ee=0,De=0,Oe=-1,T={dull:0,thrill:0},ke={dull:0,thrill:0},Ae=3,je=0,Me=[0,1,2].map(()=>({x:0,y:0,z:-7,t:9,amp:0,col:0})),E=null,D=null,Ne=null,O=null,k=null,Pe=null,Fe=null,Ie=0,Le=0,A=null,Re=``,j=null,M=null,ze=0,Be=0,Ve=0,He=0,Ue=0,We=!1,Ge=!1,Ke=0,qe=-1,N=[0,0,0],Je=[0,0,0],Ye=3,P=null,F=null,Xe=0,Ze=0,Qe=3,$e=0,et=1,tt=0,I={warp:0,echo:0,twist:0,cx:0,cy:0},L={a:3,b:3,mix:0,turn:0,twist:0,phase:0,wild:0,note:[2,3.5],hue:[0,.1],colour:1,web:0},nt=0,rt=0,it=0,at=0,ot=3,R={beam:0,clear:0,swirl:0,inhale:0,lift:0,vivid:0},st={beam:0,clear:0,swirl:0,inhale:0,lift:0,vivid:0},ct=3,z=.5,B=.5,lt=0,ut=0,dt=.5,ft=.5,pt=!1,mt=.5,ht=.5,gt=`
  precision highp float;
  precision highp sampler3D;
  uniform sampler3D uNoise;
  uniform sampler2D uShapes;   // r = orb, g = ring, b = eye
  uniform sampler2D uCustom;   // a shape the page draws itself (customShape)
  uniform float uCustomW;      // how strongly the mist gathers into it
  uniform float uCustomCrisp;  // how far its blue channel keeps the noise from eating its edges
  uniform float uCustomInk;    // palette position of its crafted lines
  uniform float uCustomHue;    // how far its green channel recolours the mist (a palette position)
  uniform vec2  uCustomSize;   // world size of its plane: the whole screen
  uniform float uCustomWarp;   // how far a slow flow bends it, like smoke (0 = held still)
  uniform float uCustomEcho;   // copies of it falling back into the mist (0 = none)
  uniform float uCustomTwist;  // turn per copy
  uniform vec2  uCustomC;      // its centre on the plane: copies turn round it, the clearing sits on it
  // The figure (setFigure): a tunnel of shape outlines through the mist.
  uniform float uFig;        // strength, 0 = off
  uniform vec2  uFigN;       // sides of the shape it is leaving / becoming (0 = circle)
  uniform float uFigMix;     // 0..1 between the two
  uniform float uFigTurn;    // rotation
  uniform float uFigTwist;   // extra rotation per unit of depth
  uniform float uFigPhase;   // travel through the frames
  uniform float uFigWild;    // 0 = clean shape, 1 = full kaleidoscope
  uniform vec2  uFigNote;    // the kaleidoscope pattern's two notes
  uniform vec2  uFigHue;     // palette position, and its spread from frame to frame
  uniform float uFigColour;  // how far the figure takes its own colour
  uniform float uFigWeb;     // threads joining the frames, nodes and signals
  uniform vec2  uCursor;
  uniform vec2  uCursorVel;
  uniform vec3  uWeights;
  uniform vec3  uPal[5];
  uniform vec2  uRes;
  uniform vec2  uParallax;
  uniform float uTime;
  uniform float uTravel;
  uniform float uDensity;
  uniform float uOcclude;
  uniform float uForm;
  uniform float uEnergy;
  uniform float uShafts;
  uniform float uLight;
  uniform float uWakeAmt;
  uniform float uPulse;
  uniform vec4  uFx;   // beam, clear, swirl, inhale
  uniform float uFrame;
  uniform float uLift;
  uniform float uVignette;
  uniform float uShade;
  uniform float uShadeCover;
  uniform vec3  uTint;
  uniform float uAccent;
  uniform float uAccentWide;
  uniform float uWakeR;
  uniform vec4  uWin;      // window rect in buffer px: x0, y0, x1, y1
  uniform float uWinR;     // its corner radius, buffer px
  uniform float uWinSoft;  // how soft its edge is, buffer px
  uniform float uWinOn;    // 1 = window active
  uniform float uOutside;  // brightness outside the window (or overall)
  uniform float uInside;   // brightness inside the window
  uniform sampler2D uBleedTex; // the showreel, thumbnail size
  uniform vec4  uBleedRect;    // its rect in buffer px: x0, y0, x1, y1
  uniform float uBleed;        // strength, 0 = off
  uniform float uBleedReach;   // reach in buffer px
  uniform float uBleedR;       // the element's corner radius, buffer px
  uniform float uReel;         // 0..1: the real reel is showing; react harder
  uniform float uDisturb;      // how much the picture moves the mist
  uniform float uKick;         // recent change in the picture, 0..1
  // Mood (setMood): x = ordinary, y = exciting, each eased 0..1.
  uniform vec2  uMood;
  uniform float uCT;           // the cloud's own clock: slows when ordinary, races when exciting
  uniform vec4  uFlash[3];     // light blooming inside the cloud: camera-space xyz, strength
  uniform vec3  uFlashCol[3];
  // Pictures on the page that light the mist around them (ui/MistCard).
  // Six at a time; each has a strip of uCardTex holding its thumbnail.
  uniform sampler2D uCardTex;
  uniform vec4  uCardRect[${_}];  // rect in buffer px: x0, y0, x1, y1
  uniform vec4  uCardP[${_}];     // reach (buffer px), corner radius, strength, colourfulness
  varying vec2 vUv;

  const float SUBJECT_Z = 7.0;   // distance of the form from the camera
  const float SHAPE_SIZE = 4.4;  // world width of the shape plane
  const int   STEPS = 52;
  const float DT = 0.25;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  vec3 pal(float t) {
    t = clamp(t, 0.0, 1.0) * 4.0;
    vec3 c = mix(uPal[0], uPal[1], clamp(t, 0.0, 1.0));
    c = mix(c, uPal[2], clamp(t - 1.0, 0.0, 1.0));
    c = mix(c, uPal[3], clamp(t - 2.0, 0.0, 1.0));
    c = mix(c, uPal[4], clamp(t - 3.0, 0.0, 1.0));
    return c;
  }
  float coarse(vec3 p) {
    vec3 q = p * 0.085 + vec3(0.0, uCT * 0.004, 0.0);
    q.y *= 1.0 + uMood.x * 1.8;
    return texture(uNoise, q).r;
  }
  // Big shapes, bent by a warp field so they curl and tear like real
  // cloud, then two finer layers that eat detail into the edges.
  float cloud(vec3 p) {
    vec3 q = p * 0.085 + vec3(0.0, uCT * 0.004, 0.0);
    // Ordinary: the cloud settles into level layers, like an overcast sky.
    q.y *= 1.0 + uMood.x * 1.8;
    vec3 w = vec3(
      texture(uNoise, q * 0.6 + vec3(0.31, 0.07, 0.59)).r,
      texture(uNoise, q * 0.6 + vec3(0.53, 0.17, 0.71)).r,
      texture(uNoise, q * 0.6 + vec3(0.11, 0.83, 0.47)).r
    ) - 0.5;
    // The warp is what makes it curl: ordinary all but loses it,
    // exciting has it billowing.
    w *= 1.0 - 0.75 * uMood.x + 1.4 * uMood.y;
    float base = texture(uNoise, q + w * 0.6).r;
    float mid = texture(uNoise, q * 3.1 + w * 1.1 + vec3(uCT * 0.009, 0.0, 0.0)).r;
    float fine = texture(uNoise, q * 8.7 + w * 1.6 - vec3(0.0, uCT * 0.013, 0.0)).r;
    // Ordinary loses its fine detail: smooth, featureless.
    mid = mix(mid, 0.5, uMood.x * 0.5);
    fine = mix(fine, 0.5, uMood.x * 0.85);
    float n = base * 0.56 + mid * 0.28 + fine * 0.16;
    // The summed layers bunch around 0.5; stretch them back out
    // (less when ordinary, so it flattens into an even haze).
    return clamp((n - 0.5) * (2.7 - 1.1 * uMood.x + 0.4 * uMood.y) + 0.5, 0.0, 1.0);
  }

  // A regular polygon as a stretch of the distance from the centre:
  // multiply a point's radius by this and the polygon's outline sits
  // where a circle's would. n = sides, 0 = circle.
  // Shape codes: 3+ = sides of a regular polygon, 0 = circle, and the
  // screens: -1 wide screen, -2 phone, -3 window (rounded rectangles).
  vec2 figAx(float n) {
    return n > -1.5 ? vec2(1.5, 0.84) : (n > -2.5 ? vec2(0.62, 1.25) : vec2(1.25, 0.95));
  }
  // Polygons stand on a flat base with a corner (or, for a square, an
  // edge) straight up.
  float figSeg(float n, inout float a) {
    float seg = 6.2831853 / (n < 0.5 ? 8.0 : n);
    a -= 1.5707963;
    if (abs(n - 4.0) < 0.5) a += seg * 0.5;
    return seg;
  }
  float figPoly(float a, float n) {
    if (n < -0.5) {
      vec2 q = abs(vec2(cos(a), sin(a))) / figAx(n);
      return pow(pow(q.x, 7.0) + pow(q.y, 7.0), 1.0 / 7.0);
    }
    if (n < 0.5) return 1.0;
    float seg = figSeg(n, a);
    float aa = mod(a, seg) - seg * 0.5;
    return cos(aa) / cos(seg * 0.5) * 0.82;
  }
  // The web: threads running into the depth along each corner of the
  // shape (and, fainter, the middle of each side). rr = distance from
  // the centre, so a thread keeps one thickness all the way in.
  float figThread(float a, float n, float rr) {
    float k;
    float k2;
    if (n < -0.5) {
      vec2 ax = figAx(n);
      float aq = atan(abs(sin(a)), abs(cos(a)));
      k = abs(aq - atan(ax.y, ax.x));
      k2 = min(aq, 1.5707963 - aq);
    } else {
      float seg = figSeg(n, a);
      float aa = mod(a, seg) - seg * 0.5;
      k = seg * 0.5 - abs(aa);
      k2 = abs(aa);
    }
    float t1 = k * rr / 0.045;
    float t2 = k2 * rr / 0.032;
    return exp(-t1 * t1) + 0.4 * exp(-t2 * t2);
  }
  // The kaleidoscope: the still lines of a vibrating plate, folded into
  // mirrored wedges (twice the shape's sides) round the centre.
  float figPattern(float ang, float fr, float n) {
    float folds = n < -0.5 ? 4.0 : (n < 0.5 ? 10.0 : n * 2.0);
    float wdg = 6.2831853 / folds;
    float fa = abs(mod(ang, wdg) - wdg * 0.5);
    vec2 q = fr * 0.5 * vec2(cos(fa), sin(fa)) * 3.14159265;
    float f = cos(uFigNote.x * q.x) * cos(uFigNote.y * q.y) - cos(uFigNote.y * q.x) * cos(uFigNote.x * q.y);
    return exp(-f * f / 0.045);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    vec3 rd = normalize(vec3(uv, -1.4));
    // The figure: a ray keeps one angle round the centre all the way
    // in, so the angle and the flat kaleidoscope pattern are worked out
    // once per pixel, not once per step.
    float figAng = 0.0;
    float figFill = 0.0;
    if (uFig > 0.001) {
      figAng = atan(rd.y, rd.x);
      if (uFigWild > 0.01) {
        float fr = length(rd.xy / -rd.z) * SUBJECT_Z;
        float pa = figAng + uFigTurn;
        figFill = mix(figPattern(pa, fr, uFigN.x), figPattern(pa, fr, uFigN.y), uFigMix);
        figFill *= smoothstep(3.6, 2.0, fr) * smoothstep(0.15, 0.6, fr);
      }
    }
    // The cursor bends the mist around itself while it moves: a soft
    // push plus a slight turn, with no trail and nothing cut away. It
    // settles as soon as the cursor stops.
    vec2 dc = vUv - uCursor;
    dc.x *= uRes.x / uRes.y;
    float cf = exp(-dot(dc, dc) / uWakeR);
    vec2 wake = (uCursorVel * 0.55 + vec2(-dc.y, dc.x) * length(uCursorVel) * 1.4) * cf * uWakeAmt * (1.0 - 0.9 * uMood.x + 1.2 * uMood.y);

    // The light's colour drifts through the cool end, pink when energised.
    vec3 lightCol = pal(0.72 + 0.2 * sin(uTime * 0.05));
    lightCol = mix(lightCol, uPal[0], uEnergy * 0.55);
    lightCol = mix(lightCol, vec3(1.0), 0.3);

    float thr = mix(0.62, 0.56, uEnergy) - uLift * 0.035 - uMood.x * 0.09 - uMood.y * 0.03;
    float thrW = 0.11 + uMood.x * 0.22;
    // Ordinary: the light goes flat office white. Exciting: it runs
    // through the palette.
    lightCol = mix(lightCol, vec3(0.78, 0.8, 0.83), uMood.x * 0.85);
    lightCol = mix(lightCol, pal(abs(fract(uCT * 0.04) * 2.0 - 1.0)) * 1.2, uMood.y * 0.5);
    // Each pixel starts its march at a slightly different depth to hide
    // the steps. The offsets shift every frame in a sequence the eye
    // averages out, so there's no fixed weave and no visible speckle.
    vec2 jp = gl_FragCoord.xy + 5.588238 * uFrame;
    float t = 0.5 + fract(52.9829189 * fract(dot(jp, vec2(0.06711056, 0.00583715)))) * DT;
    // Hover: the light turns warm white and swells, like a projector.
    lightCol = mix(lightCol, vec3(1.0, 0.95, 0.86), uFx.x * 0.7);
    vec3 col = vec3(0.0);
    float trans = 1.0;
    vec3 lightPos = vec3(0.0, 0.0, -SUBJECT_Z);

    // The picture's push on the mist: direction away from the nearest
    // edge of the showreel, fading with distance, scaled by how bright
    // that part of the picture is and by how much it has just changed.
    vec2 dDir = vec2(0.0);
    float dG = 0.0;
    float dLum = 0.0;
    if (uDisturb > 0.001) {
      vec2 dC = (uBleedRect.xy + uBleedRect.zw) * 0.5;
      vec2 dH = max((uBleedRect.zw - uBleedRect.xy) * 0.5, vec2(1.0));
      vec2 dP = gl_FragCoord.xy - dC;
      vec2 dO = dP - clamp(dP, -dH, dH);
      float dS = length(dO);
      // The push starts from nothing at the element's edge and builds
      // over a short distance. (Switching on at full strength right at
      // the edge left a hard, square-cornered line around the element.)
      dDir = dO / max(dS, 0.001) * smoothstep(0.0, max(uBleedReach * 0.18, 8.0), dS);
      dG = exp(-dS / max(uBleedReach, 1.0) * 1.8) * uDisturb;
      vec3 dV = texture(uBleedTex, clamp(dP / dH, -1.0, 1.0) * 0.46 + 0.5).rgb;
      dLum = dot(dV, vec3(0.299, 0.587, 0.114));
    }
    // While the real reel is showing (the big state) the push and the
    // thickening are eased right back: a full-size picture with real
    // cuts would otherwise drag the mist into streaks and pile it up.
    float dCalm = 1.0 - 0.7 * uReel;
    vec2 dPush = dDir * dG * (uKick * 0.9 + (dLum - 0.25) * 0.5) * dCalm;
    float dThick = 1.0 + dG * (dLum * 0.9 + uKick * 0.6) * dCalm;

    for (int i = 0; i < STEPS; i++) {
      vec3 pc = rd * t;                       // camera space
      float near = 1.0 - smoothstep(1.0, 11.0, t);
      // Hover fields act around the subject and fall away from it.
      float r2 = dot(pc.xy, pc.xy);
      float zd = (pc.z + SUBJECT_Z) / 3.4;
      float around = exp(-zd * zd);
      vec3 ps = pc;
      // swirl: the cloud winds around the centre, tightest in the middle
      float ang = uFx.z * 1.7 * exp(-r2 / 14.0) * around;
      float ca = cos(ang);
      float sa = sin(ang);
      ps.xy = mat2(ca, -sa, sa, ca) * ps.xy;
      // inhale draws cloud in toward the centre; clear pushes it out
      ps.xy *= 1.0 + (uFx.w * 0.55 - uFx.y * 0.4) * exp(-r2 / 20.0) * around;
      vec3 pw = ps + vec3(uParallax * 0.5, -uTravel);
      pw.xy -= wake * (0.5 + 1.2 * near);     // the cursor's gentle bend
      pw.xy -= dPush * (0.5 + near);          // the picture's push

      float n = cloud(pw);
      float d = smoothstep(thr, thr + thrW, n);
      d *= 1.0 - uFx.y * 0.9 * exp(-r2 / 7.0) * around;      // cleared pocket
      d *= 1.0 + uFx.w * 1.4 * exp(-r2 / 5.0) * around;      // gathered core

      // The form: clear a pocket around the subject, then fill the shape.
      vec2 sp = pc.xy / SHAPE_SIZE + 0.5;
      vec3 sh = texture(uShapes, sp).rgb;
      float m = dot(sh, uWeights);
      // The page's own drawing, stretched over the whole screen.
      float cw = 0.0;
      float cmask = 0.0;
      float chue = 0.0;
      float ccol = 1.0;    // blue channel: how far this part takes the hue
      float cline = 0.0;   // the crafted lines, held to a thin sheet so they don't smear in depth
      float ccrisp = 0.0;  // ...and how well it holds its edge against the cloud
      float slab = (pc.z + SUBJECT_Z) / 1.15;
      float zf = exp(-slab * slab);
      float mC = 0.0;      // the drawing's own strength here
      float cz = zf;       // ...and how much of it is at this depth
      if (uCustomW > 0.001) {
        cw = uCustomW;
        vec2 cp = pc.xy;
        float front = 1.0;
        if (uCustomEcho > 0.001) {
          // Copies set back through the mist one behind another, each
          // turned a little more and fainter, like the services figure.
          float ez = pc.z + SUBJECT_Z;
          float fi = clamp(floor(ez / 1.5 + 0.5), -3.0, 0.0);
          float ff = (ez - fi * 1.5) / 1.15;
          cz = exp(-ff * ff) * (fi > -0.5 ? 1.0 : uCustomEcho * pow(0.62, -fi));
          front = fi > -0.5 ? 1.0 : 0.0;
          float ea = fi * uCustomTwist;
          vec2 rel = cp - uCustomC;
          cp = uCustomC + mat2(cos(ea), -sin(ea), sin(ea), cos(ea)) * rel;
        }
        if (uCustomWarp > 0.001) {
          // A slow flow bends the drawing so it wisps like smoke.
          vec3 wq = pw * 0.12 + vec3(0.0, 0.0, uCT * 0.012);
          vec2 flow = vec2(texture(uNoise, wq).r, texture(uNoise, wq + vec3(0.37, 0.11, 0.73)).r) - 0.5;
          cp += flow * uCustomWarp;
        }
        vec4 cs = texture(uCustom, cp / uCustomSize + 0.5);
        mC = cs.r * cw;
        cmask = mC * cz;
        chue = cs.g;
        ccol = cs.b;
        ccrisp = mC * cs.b * front;
        cline = ccrisp * exp(-slab * slab * 5.0);
      }
      float mAll = m * zf + mC * cz;
      float wsum = clamp(uWeights.x + uWeights.y + uWeights.z + cw * 0.6, 0.0, 1.0) * uForm;
      float pocketZ = (pc.z + SUBJECT_Z) / 3.2;
      vec2 pk = pc.xy - uCustomC * step(0.001, cw);
      float pocket = exp(-dot(pk, pk) / 16.0) * exp(-pocketZ * pocketZ);
      // Noise cuts into the shape so it stays cloud, not a solid.
      float formD = mAll * smoothstep(0.22, 0.75, n + (m + mC) * 0.35 + ccrisp * uCustomCrisp) * 1.5 * uForm;
      d = d * (1.0 - 0.8 * wsum * pocket) + formD;

      // The figure: frames of the shape set one behind another through
      // the cloud, coming toward the camera, each turned a little more.
      float fg = 0.0;
      float fgHue = 0.0;
      float fgSig = 0.0;
      if (uFig > 0.001) {
        float fz = pc.z + SUBJECT_Z;
        float az = figAng + uFigTurn + uFigTwist * fz;
        float rr = length(pc.xy);
        float rho = rr * mix(figPoly(az, uFigN.x), figPoly(az, uFigN.y), uFigMix);
        float wv = (rho - 1.25) / 0.085;
        float wall = exp(-wv * wv);
        float fzv = fz * 0.6 - uFigPhase;
        float fi = floor(fzv + 0.5);
        float ff = fzv - fi;
        float frame = exp(-ff * ff / 0.016);
        fg = wall * (0.1 + frame);
        if (uFigWeb > 0.001) {
          float th = mix(figThread(az, uFigN.x, rr), figThread(az, uFigN.y, rr), uFigMix) * uFigWeb;
          // A node where a thread meets a frame, and now and then a
          // signal running along a thread toward the camera.
          float node = exp(-ff * ff / 0.03);
          float sv = fract(fz * 0.11 + uTime * 0.2 + floor(az * 1.9) * 0.37);
          float sg = (sv - 0.5) / 0.03;
          float sig = exp(-sg * sg);
          fg += wall * th * (0.75 + node * 1.2 + sig * 1.6);
          fgSig = wall * th * (node * 0.5 + sig) * uFig;
        }
        fg += figFill * zf * uFigWild * 0.55;
        // Noise still cuts into it, so it stays cloud; less when clean.
        fg *= mix(1.0, smoothstep(0.2, 0.7, n + 0.3), 0.35 + 0.3 * uFigWild) * uFig * 1.7;
        fgHue = uFigHue.x + fi * uFigHue.y;
        d = d * (1.0 - 0.5 * uFig * exp(-r2 / 14.0)) + fg;
      }

      d *= smoothstep(0.5, 2.2, t) * smoothstep(13.0, 8.5, t);
      d *= uDensity * (1.0 + 0.25 * uEnergy) * dThick;

      if (d > 0.003) {
        vec3 L = lightPos - pc;
        float ld = length(L);
        // One tap toward the light: cloud in the way casts shadow.
        float occ = smoothstep(0.45, 0.62, coarse(pw + L / ld * 1.1));
        float shadow = 1.0 - uShafts * occ * 0.85;
        // Shafts: the light leaves the core in uneven beams that turn slowly.
        float beam = texture(uNoise, (L / ld) * 0.55 + vec3(uTime * 0.012, 0.0, uTime * 0.007)).r;
        shadow *= mix(1.0, 0.45 + 1.5 * smoothstep(0.34, 0.76, beam), min(uShafts * (1.0 + uFx.x * 0.6), 1.0));
        float atten = 1.0 / (1.0 + ld * ld * 0.32);
        float hue = texture(uNoise, pw * 0.031 + 0.37).r;
        // Home colour, drifting slightly between cyan and blue...
        vec3 tint = uTint * (0.8 + 0.45 * hue);
        tint = mix(tint, mix(uPal[3], uPal[4], hue * 0.6), 0.12);
        // ...with the other palette colours showing through in patches.
        float gw = 0.22 * uAccentWide;
        float glimpse = smoothstep(0.58 - gw, 0.74 - gw, texture(uNoise, pw * 0.021 + 0.71).r);
        vec3 other = pal(fract(texture(uNoise, pw * 0.013 + 0.19).r * 1.9));
        tint = mix(tint, other, glimpse * uAccent);
        float lum = dot(tint, vec3(0.299, 0.587, 0.114));
        tint = mix(vec3(lum), tint, mix(0.85, 1.0, uAccentWide));
        // Exciting: the colour blooms through the whole palette in big,
        // slowly travelling patches.
        if (uMood.y > 0.001) {
          float bh = hue * 1.4 + texture(uNoise, pw * 0.017 + 0.53).r * 1.3 + uCT * 0.035;
          // Blue through cyan to pink: the clean end of the palette (a
          // straight run through all five muddies where red meets green).
          float bt = abs(fract(bh) * 2.0 - 1.0);
          vec3 bloom = mix(uPal[4], uPal[3], smoothstep(0.05, 0.5, bt));
          bloom = mix(bloom, uPal[0], smoothstep(0.55, 0.95, bt));
          tint = mix(tint, bloom * 1.35, uMood.y * 0.85);
        }
        // Ordinary: the colour drains to a cool grey.
        tint = mix(tint, vec3(lum * 0.95, lum * 0.97, lum), uMood.x);
        // The page's drawing can carry its own colours (customShape hue).
        tint = mix(tint, pal(abs(fract(chue + uTime * 0.02) * 2.0 - 1.0)) * 1.25, clamp(cmask * 1.6, 0.0, 1.0) * uCustomHue * ccol);
        // ...and so does the figure, frame by frame.
        float fgk = clamp(fg * 1.4, 0.0, 1.0);
        tint = mix(tint, pal(1.0 - abs(fract(fgHue * 0.5) * 2.0 - 1.0)) * 1.3, fgk * uFigColour);

        // Lift: the whole cloud brightens evenly, with no source to look at.
        vec3 lit = tint * 0.6 * (1.0 + uLift * 0.9);
        // Ordinary: no shafts, no source; even, flat light.
        shadow = mix(shadow, 1.0, uMood.x * 0.85);
        lit += lightCol * atten * shadow * uLight * (1.1 + 1.8 * uEnergy) * (0.2 + 0.8 * wsum) * (1.0 - 0.7 * uMood.x + 0.8 * uMood.y);
        lit = mix(lit, vec3(dot(lit, vec3(0.333)) * 0.7 + 0.085), uMood.x * 0.8);
        lit *= 1.0 + 0.45 * uMood.y;
        // Exciting: light swelling up inside the cloud here and there,
        // lighting it from within, each a different colour.
        if (uMood.y > 0.001) {
          for (int fi = 0; fi < 3; fi++) {
            vec4 fl = uFlash[fi];
            if (fl.w < 0.003) continue;
            vec3 fd = pc - fl.xyz;
            lit += uFlashCol[fi] * fl.w * 4.0 / (1.0 + dot(fd, fd) * 0.45);
          }
        }
        // The projector: reaches much further than the resting light.
        lit += lightCol * shadow * uFx.x * 1.1 / (1.0 + ld * ld * 0.2);
        lit += lightCol * mAll * uForm * 0.3;
        lit += tint * fgk * 0.9;   // the figure glows in its own colour
        lit += vec3(0.85, 0.95, 1.0) * clamp(fgSig, 0.0, 1.5) * 1.1;   // nodes and signals: white light
        if (uPulse >= 0.0) {
          float ring = (ld - uPulse * 5.5) * 1.1;
          lit += lightCol * exp(-ring * ring) * exp(-uPulse * 1.2) * 3.0;
        }
        float a = 1.0 - exp(-d * DT * 0.9);
        col += trans * a * lit;
        trans *= 1.0 - a;
        if (trans < 0.03) break;
      }
      t += DT;
    }
    // Colour bleed: the showreel glows into the mist around it. Each
    // point takes the colour of the nearest part of the picture, so a
    // red corner of the video lights the mist beside that corner red.
    // Only the mist carries it; clear air stays dark.
    if (uBleed > 0.001) {
      vec2 bc = (uBleedRect.xy + uBleedRect.zw) * 0.5;
      vec2 bh = max((uBleedRect.zw - uBleedRect.xy) * 0.5, vec2(1.0));
      vec2 bp = gl_FragCoord.xy - bc;
      // Rounded like the element, so nothing lit pokes out past its corners.
      vec2 bq = abs(bp) - bh + uBleedR;
      float bsd = max(length(max(bq, 0.0)) + min(max(bq.x, bq.y), 0.0) - uBleedR, 0.0);
      float g = exp(-bsd / max(uBleedReach, 1.0) * 2.6) * uBleed;
      vec3 vc = texture(uBleedTex, clamp(bp / bh, -1.0, 1.0) * 0.46 + 0.5).rgb;
      float vl = dot(vc, vec3(0.299, 0.587, 0.114));
      // A real reel averages out paler than the colourful loop, so while
      // it's showing the colour is pushed harder, the picture throws
      // real light (bright frames visibly brighten the mist, dark
      // frames let it fall back), and every cut flashes through it.
      // How colourful this part of the picture is. A white or grey frame
      // (a website screen, a title card) has nothing to tint with, and
      // lighting the mist with it just washes the page out; a coloured
      // scene is what should glow.
      float chroma = max(vc.r, max(vc.g, vc.b)) - min(vc.r, min(vc.g, vc.b));
      float colourful = smoothstep(0.05, 0.35, chroma);
      vc = clamp(mix(vec3(vl), vc, 1.4 + 0.8 * uReel), 0.0, 1.0);
      float fog = 1.0 - trans;
      float cl = dot(col, vec3(0.299, 0.587, 0.114));
      // Tint the mist toward the picture's colour, but never let a
      // bright frame more than gently lift its brightness.
      vec3 tintCol = vc * 1.9 + 0.12;
      tintCol /= max(1.0, dot(tintCol, vec3(0.299, 0.587, 0.114)) / 1.25);
      col = mix(col, cl * tintCol, g * (0.6 + 0.2 * uReel));
      col += vc * fog * g * 0.5 * mix(1.0, 0.25 + 0.3 * colourful, uReel);
      // The reel's own light: carried by the mist only (clear air stays
      // dark), mostly from coloured scenes, with a small lift on cuts.
      col += vc * g * uReel * fog * (0.08 + 0.3 * vl + 0.25 * uKick) * (0.25 + 0.75 * colourful);
    }
    // Vignette follows the canvas shape: full strength reaches every
    // edge (top and bottom included), corners go first.
    float vd = length((vUv - 0.5) * 2.0);
    // The crafted parts of the page's drawing (its blue channel): light
    // in the fog, drawn straight to the screen so the lines stay clean,
    // with a soft halo and the cloud drifting across them.
    if (uCustomW > 0.001 && uCustomCrisp > 0.001) {
      vec2 suv = gl_FragCoord.xy / uRes;
      vec4 s0 = texture(uCustom, suv);
      float halo = 0.0;
      for (int i = 0; i < 8; i++) {
        float ha = float(i) * 0.7854;
        vec2 ho = vec2(cos(ha), sin(ha) * uRes.x / uRes.y) * (mod(float(i), 2.0) < 0.5 ? 0.005 : 0.012);
        vec4 hs = texture(uCustom, suv + ho);
        halo += hs.r * hs.b;
      }
      halo *= 0.125;
      float drift = texture(uNoise, vec3(uv * 0.45, uTime * 0.03) + 0.21).r;
      vec3 ink = mix(vec3(1.0), pal(uCustomInk), 0.8) * 1.5;
      col += ink * (s0.r * s0.b * 0.8 + halo * 0.9) * (0.45 + 1.0 * drift) * uCustomW * uCustomCrisp;
    }
    col *= 1.0 - min(uVignette * 1.25, 1.0) * smoothstep(0.3, 1.0, vd);
    // Patchy shade: two slow layers of large soft noise, moving against
    // each other so the dark areas wander and reshape over time.
    float shadeMul = 1.0;
    if (uShade > 0.001) {
      // The patches shift with the cloud when the cursor moves it, so
      // the two read as one layer.
      vec2 suv = uv + uParallax * 0.1;
      float s1 = texture(uNoise, vec3(suv * 0.3 + vec2(0.13, 0.57), uTime * 0.006)).r;
      float s2 = texture(uNoise, vec3(suv * 0.52 - vec2(uTime * 0.004, 0.0) + 0.31, 0.4 - uTime * 0.004)).r;
      float sn = clamp(((s1 * 0.65 + s2 * 0.35) - 0.5) * 3.2 + 0.5, 0.0, 1.0);
      shadeMul = 1.0 - uShade * smoothstep(0.36 - uShadeCover, 0.64 - uShadeCover, sn);
      col *= shadeMul;
    }
    // Picture light: the same idea as the showreel's bleed, for each
    // picture card on screen. Worked out here, per pixel of the mist, so
    // the light is as smooth as the mist itself (it used to be a small
    // canvas copy brightened 3-4x, which showed as blocky blotches).
    for (int ci = 0; ci < ${_}; ci++) {
      vec4 cpar = uCardP[ci];
      if (cpar.z < 0.002) continue;
      vec4 crc = uCardRect[ci];
      vec2 cc = (crc.xy + crc.zw) * 0.5;
      vec2 chh = max((crc.zw - crc.xy) * 0.5, vec2(1.0));
      vec2 cp = gl_FragCoord.xy - cc;
      vec2 cq = abs(cp) - chh + cpar.y;
      float csd = max(length(max(cq, 0.0)) + min(max(cq.x, cq.y), 0.0) - cpar.y, 0.0);
      float cg = exp(-csd / max(cpar.x, 1.0) * 2.6) * cpar.z;
      // The dark patches take most of the light too (Andrew, 20 Oct 2026:
      // the glow had gone flat and even; he wants it patchy, in the fog
      // only, like the rest of the page). Not all of it: fully shaded, a
      // quarter is left, so a picture is never left with no glow at all.
      cg *= mix(1.0, shadeMul, 0.75);
      if (cg < 0.004) continue;
      vec2 cuv = clamp(cp / chh, -1.0, 1.0) * vec2(0.46, 0.38) + 0.5;
      cuv.y = 1.0 - (float(ci) + 1.0 - cuv.y) / ${_}.0;
      vec3 cvc = texture(uCardTex, cuv).rgb;
      float cvl = dot(cvc, vec3(0.299, 0.587, 0.114));
      // Thin mist still carries some of it: where the cloud had cleared
      // (most of the case studies' stretch of the page) the light was
      // multiplied by almost nothing and the pictures stopped lighting
      // their surroundings at all (Andrew, 20 Oct 2026). Floor was 40%;
      // down to 10% so the light sits in the fog, not the clear air.
      float cfog = 0.1 + 0.9 * (1.0 - trans);
      float ccl = dot(col, vec3(0.299, 0.587, 0.114));
      // A picture with little colour of its own keeps its light and dark
      // but glows in the mist's colour.
      vec3 own = col / max(ccl, 0.02);
      cvc = clamp(mix(vec3(cvl), cvc, 1.4), 0.0, 1.0);
      cvc = mix(clamp(own * cvl, 0.0, 1.0), cvc, cpar.w);
      vec3 ctint = cvc * 1.9 + 0.12;
      ctint /= max(1.0, dot(ctint, vec3(0.299, 0.587, 0.114)) / 1.25);
      col = mix(col, ccl * ctint, min(cg * 0.6, 0.85) * cpar.w);
      col += cvc * cfog * cg * 0.5;
    }
    // (Drawn after the vignette and the patchy shade, not before: the
    // shade's dark patches wander across the page and were wiping out a
    // picture's light wherever one drifted past, so case studies lit the
    // mist some of the time and not at others. Andrew, 20 Oct 2026.)
    // The window: full strength inside a rounded rectangle, dimmer
    // outside it. One layer of mist made to look like a brighter sheet
    // shrinking over a quieter one. With no window, uOutside is simply
    // the overall level.
    float level = uOutside;
    if (uWinOn > 0.5) {
      vec2 wc = (uWin.xy + uWin.zw) * 0.5;
      vec2 wh = (uWin.zw - uWin.xy) * 0.5;
      vec2 wq = abs(gl_FragCoord.xy - wc) - wh + uWinR;
      float sd = length(max(wq, 0.0)) + min(max(wq.x, wq.y), 0.0) - uWinR;
      level = mix(uOutside, uInside, 1.0 - smoothstep(-uWinSoft, uWinSoft, sd));
    }
    col *= level;
    // Roll off the highlights so the core glows instead of clipping.
    col = 1.0 - exp(-col * 1.15);
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
    col = max(col, 0.0);
    float outA = min(max(col.r, max(col.g, col.b)), 1.0);
    // Occlude: thick cloud covers what's behind the mist, so a picture
    // behind it sits inside the fog, not on top of it.
    if (uOcclude > 0.001) outA = max(outA, clamp(uOcclude * (1.0 - trans) * level, 0.0, 1.0));
    gl_FragColor = vec4(col, outA);
  }
`;function _t(){let e=new Uint8Array(262144),t=[{period:4,amp:.5},{period:8,amp:.27},{period:16,amp:.15},{period:32,amp:.08}],n=e=>e*e*(3-2*e),r=new Float32Array(262144);for(let{period:e,amp:i}of t){let t=new Float32Array(e*e*e);for(let e=0;e<t.length;e++)t[e]=Math.random();let a=(n,r,i)=>t[(i%e*e+r%e)*e+n%e],o=e/64;for(let e=0;e<64;e++){let t=e*o,s=Math.floor(t),c=n(t-s);for(let t=0;t<64;t++){let l=t*o,u=Math.floor(l),d=n(l-u);for(let l=0;l<64;l++){let f=l*o,p=Math.floor(f),m=n(f-p),ee=a(p,u,s)*(1-m)+a(p+1,u,s)*m,te=a(p,u+1,s)*(1-m)+a(p+1,u+1,s)*m,h=a(p,u,s+1)*(1-m)+a(p+1,u,s+1)*m,ne=a(p,u+1,s+1)*(1-m)+a(p+1,u+1,s+1)*m,re=(ee*(1-d)+te*d)*(1-c)+(h*(1-d)+ne*d)*c;r[(e*64+t)*64+l]+=re*i}}}}for(let t=0;t<r.length;t++)e[t]=Math.max(0,Math.min(255,r[t]*255));let i=new re(e,64,64,64);return i.format=ce,i.type=ee,i.minFilter=p,i.magFilter=p,i.wrapS=i.wrapT=i.wrapR=oe,i.unpackAlignment=1,i.needsUpdate=!0,i}function vt(){let e=()=>{let e=document.createElement(`canvas`);return e.width=e.height=256,e},t=e(),n=t.getContext(`2d`),r=n.createRadialGradient(128,128,0,128,128,92.16);r.addColorStop(0,`rgba(255,255,255,1)`),r.addColorStop(.5,`rgba(255,255,255,0.4)`),r.addColorStop(1,`rgba(255,255,255,0)`),n.fillStyle=r,n.fillRect(0,0,256,256);let i=e();n=i.getContext(`2d`),n.filter=`blur(7px)`,n.strokeStyle=`#fff`,n.lineWidth=12.8,n.beginPath(),n.arc(128,128,69.12,0,Math.PI*2),n.stroke();let a=e(),o=e(),s=o.getContext(`2d`,{willReadFrequently:!0}),c=()=>{let e=t.getContext(`2d`).getImageData(0,0,256,256).data,n=i.getContext(`2d`).getImageData(0,0,256,256).data,r=a.getContext(`2d`).getImageData(0,0,256,256).data,o=s.createImageData(256,256);for(let t=0;t<65536;t++)o.data[t*4]=e[t*4+3],o.data[t*4+1]=n[t*4+3],o.data[t*4+2]=r[t*4+3],o.data[t*4+3]=255;s.putImageData(o,0,0),C&&(C.needsUpdate=!0)};c(),C=new h(o),C.wrapS=C.wrapT=ne;let l=new Image;l.onload=()=>{let e=a.getContext(`2d`);e.filter=`blur(3px)`,e.drawImage(l,118.37439999999998/2,112.63999999999999/2,137.62560000000002,143.36),c(),w||Y()},l.src=`/img/logo-1.svg`}function yt(){let e=y.value;if(!e)return;try{x=new se({canvas:e,antialias:!1,alpha:!0})}catch{x=null;return}x.setClearColor(0,0),It(x.getContext()),Pt(),ge=new ie,_e=new le,ye=_t();let t=document.createElement(`canvas`);t.width=16,t.height=9,O=t.getContext(`2d`,{willReadFrequently:!1}),O.fillStyle=`#000`,O.fillRect(0,0,16,9),E=new h(t),E.minFilter=E.magFilter=p,E.generateMipmaps=!1;let n=document.createElement(`canvas`);n.width=16,n.height=90,Ne=n.getContext(`2d`),Ne.fillStyle=`#000`,Ne.fillRect(0,0,16,90),D=new h(n),D.minFilter=D.magFilter=p,D.generateMipmaps=!1;let r=document.createElement(`canvas`);r.width=16,r.height=9,Pe=r.getContext(`2d`,{willReadFrequently:!0}),vt(),S=new te({vertexShader:ue,fragmentShader:gt,uniforms:{uNoise:{value:ye},uShapes:{value:C},uCustom:{value:C},uCustomW:{value:0},uCustomHue:{value:0},uCustomInk:{value:1},uCustomCrisp:{value:0},uFig:{value:0},uFigN:{value:new d(3,3)},uFigMix:{value:0},uFigTurn:{value:0},uFigTwist:{value:0},uFigPhase:{value:0},uFigWild:{value:0},uFigNote:{value:new d(2,3.5)},uFigHue:{value:new d(0,.1)},uFigColour:{value:1},uFigWeb:{value:0},uCustomSize:{value:new d(5,5)},uCustomWarp:{value:0},uCustomEcho:{value:0},uCustomTwist:{value:0},uCustomC:{value:new d},uCursor:{value:new d(.5,.5)},uCursorVel:{value:new d},uWeights:{value:new u},uPal:{value:v.palette.map(e=>new g(e))},uRes:{value:new d(1,1)},uParallax:{value:new d},uTime:{value:0},uTravel:{value:0},uDensity:{value:v.density},uOcclude:{value:0},uForm:{value:v.form},uEnergy:{value:0},uShafts:{value:v.shafts},uLight:{value:v.light},uWakeAmt:{value:0},uPulse:{value:-1},uFx:{value:new m},uFrame:{value:0},uLift:{value:0},uVignette:{value:v.vignette},uShade:{value:0},uAccentWide:{value:0},uWakeR:{value:.1},uShadeCover:{value:0},uTint:{value:new g(v.tint)},uAccent:{value:v.accent},uWin:{value:new m},uWinR:{value:0},uWinSoft:{value:.75},uWinOn:{value:0},uOutside:{value:1},uInside:{value:1},uBleedTex:{value:E},uBleedRect:{value:new m},uBleed:{value:0},uBleedReach:{value:1},uBleedR:{value:0},uReel:{value:0},uDisturb:{value:0},uKick:{value:0},uMood:{value:new d},uCT:{value:0},uFlash:{value:[new m,new m,new m]},uFlashCol:{value:[new g,new g,new g]},uCardTex:{value:D},uCardRect:{value:Array.from({length:_},()=>new m)},uCardP:{value:Array.from({length:_},()=>new m)}},depthTest:!1,depthWrite:!1,blending:0}),ve=new f(new ae(2,2),S),ve.frustumCulled=!1,ge.add(ve);let i=me.indexOf(v.shape);for(let e=0;e<3;e++)N[e]=Je[e]=+(e===i);zt(),bt=!1;let a=()=>{bt=!0,w||Y()};x.compileAsync?x.compileAsync(ge,_e).then(a,a):a()}let bt=!1,xt=1,V=1,St=0,H=0,Ct=0,wt=0,Tt=1,Et=0,U=``,Dt=0,Ot=1/60,kt=[];function At(e){if(!e||e>.1||(kt.push(e),kt.length<120))return;let t=kt.slice().sort((e,t)=>e-t);kt.length=0;let n=t[Math.floor(t.length*.05)];Ot=Math.min(Math.max(n,1/250),1/50)}let jt=!0,Mt=0,Nt=0;function Pt(){try{let e=new URLSearchParams(location.search).get(`mist60`);e!==null&&sessionStorage.setItem(`ps-mist60`,e===`0`?`0`:`1`),jt=sessionStorage.getItem(`ps-mist60`)!==`0`}catch{jt=!0}}let Ft=()=>jt&&Ot<.011;function It(e){try{let t=e.getExtension(`WEBGL_debug_renderer_info`),n=t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER);U=`ps-mist-q:${String(n).slice(0,120)}`;let r=parseFloat(localStorage.getItem(U));r>=de&&r<1&&(xt=V=r)}catch{U=``}}function Lt(e){if(!(!U||e-Dt<2e3)){Dt=e;try{V>=.999?localStorage.removeItem(U):localStorage.setItem(U,V.toFixed(3))}catch{}}}function Rt(e){if(!e||e>.25)return;At(e),H=H?H+(e-H)*.08:e;let t=performance.now();if(H>Ot*1.3?(Ct+=e,wt=0):H<Ot*1.1?(wt+=e,Ct=0):(Ct=0,wt=0),Ct>.5&&V>de)Tt=Math.min(V,Et>t?Tt:1),Et=t+2e4,V=Math.max(de,V*.85),Ct=0,Lt(t);else if(wt>4&&V<1){let e=Et>t?Tt*.999:1,n=Math.min(1,V/.85,e);n>V+.001&&(V=n,Lt(t)),wt=0}let n=V-xt;Math.abs(n)>.001&&t-St>120&&(xt+=Math.sign(n)*Math.min(Math.abs(n),.02),St=t,zt())}function zt(){if(!x||!y.value)return;let e=y.value.clientWidth||1,t=y.value.clientHeight||1,n=v.maxPixels>0?Math.sqrt(v.maxPixels/(e*t)):v.resolution;x.setPixelRatio(Math.min(v.resolution,n)*xt),x.setSize(e,t,!1),x.getDrawingBufferSize(S.uniforms.uRes.value),w||Y()}let W=0,G=.016,Bt=1,K=!1,Vt=()=>K?0:window.scrollY,q=0;function Ht(e=4){q=e}let J={vig:0,shade:0,wide:0,outside:1};function Ut(e=1.8){if(!S)return;let t=S.uniforms;J.vig=t.uVignette.value,J.shade=t.uShade.value,J.wide=t.uAccentWide.value,J.outside=t.uOutside.value,Bt=Math.max(e,.01),W=Bt,q=0,Ze=0,Qe=3/Bt,$e=0,tt=0,rt=0,K=window.scrollY>4,w||(W=0,K=!1,t.uWinOn.value=0,Y()),t.uWinOn.value=0}function Y(){if(!x||!bt)return;let e=S.uniforms;un(e),e.uTime.value=xe,e.uTravel.value=Se,e.uDensity.value=v.density,e.uOcclude.value=v.occlude,e.uForm.value=v.form,e.uEnergy.value=it,e.uShafts.value=v.shafts,e.uLight.value=v.light,e.uWakeAmt.value=v.wake,e.uCursor.value.set(mt,ht),e.uCursorVel.value.set(lt,ut),e.uPulse.value=Oe,e.uFrame.value=Ce%64,e.uLift.value=R.lift;let t=$t(),n=Math.max(t,Math.min(R.vivid,1)),r=Math.max(Nn(),v.endVignette*t),i=Pn()*(1-t*(1-v.endShade));if(!(q>0)){if(W>0){let t=1-W/Bt;t=t*t*(3-2*t),e.uVignette.value=J.vig+(r-J.vig)*t,e.uShade.value=J.shade+(i-J.shade)*t,e.uAccentWide.value=J.wide+(n-J.wide)*t,e.uOutside.value=J.outside+(1-J.outside)*t}else e.uVignette.value=r,e.uShade.value=i,e.uAccentWide.value=n}e.uWakeR.value=Math.max(v.wakeRadius,.005),wn+=(Cn-wn)*(1-Math.exp(-G*1.2)),e.uShadeCover.value=v.shadeCover+fe*wn,Jt.set(v.tint),Q&&v.sceneTint>0&&(Yt.setRGB(Q.rgb[0],Q.rgb[1],Q.rgb[2]),Jt.lerp(Yt,Math.min(Q.w,1)*v.sceneTint)),Zt||=(Xt.copy(Jt),!0),Xt.lerp(Jt,In>1?1-.965**In:.035),e.uTint.value.copy(Xt),e.uAccent.value=v.accent+(Math.max(v.endAccent,1)-v.accent)*e.uAccentWide.value,e.uFx.value.set(R.beam,R.clear,R.swirl,R.inhale),e.uMood.value.set(T.dull,T.thrill),e.uCT.value=je;for(let t=0;t<3;t++){let n=Me[t],r=n.t<.09?n.t/.09:Math.exp(-(n.t-.09)*2.6),i=n.t>.22?.45*Math.exp(-(n.t-.22)*4.5)*Math.min((n.t-.22)/.05,1):0;e.uFlash.value[t].set(n.x,n.y,n.z,n.amp*(r+i)*T.thrill),e.uFlashCol.value[t].set(v.palette[n.col%v.palette.length])}jn(e),e.uWeights.value.set(N[0],N[1],N[2]),e.uCustomW.value=Xe,e.uCustomHue.value=$e,e.uCustomInk.value=et,e.uCustomCrisp.value=tt,e.uCustomWarp.value=I.warp,e.uCustomEcho.value=I.echo,e.uCustomTwist.value=I.twist,e.uCustomC.value.set(I.cx?(I.cx/Math.max(window.innerWidth,1)-.5)*e.uCustomSize.value.x:0,I.cy?(.5-I.cy/Math.max(window.innerHeight,1))*e.uCustomSize.value.y:0),e.uFig.value=nt,e.uFigN.value.set(L.a,L.b),e.uFigMix.value=L.mix,e.uFigTurn.value=L.turn,e.uFigTwist.value=L.twist,e.uFigPhase.value=L.phase,e.uFigWild.value=L.wild,e.uFigNote.value.set(L.note[0],L.note[1]),e.uFigHue.value.set(L.hue[0],L.hue[1]),e.uFigColour.value=L.colour,e.uFigWeb.value=L.web,e.uCustomSize.value.set(5*e.uRes.value.x/Math.max(e.uRes.value.y,1),5),e.uParallax.value.set(-(z-.5)*2*v.parallax,-(B-.5)*2*v.parallax),x.render(ge,_e);let a=Z.size>0||v.veil>0&&k&&k.isConnected,o=a?qt():y.value;Kt=a,Sn(o),bn(),Q=null;for(let e of Z)e(o);Ce++}let X=null,Wt=null,Gt=null,Kt=!1;function qt(){let e=y.value;return X||(X=document.createElement(`canvas`),Wt=X.getContext(`2d`),X.getBoundingClientRect=()=>Gt),(X.width!==e.width||X.height!==e.height)&&(X.width=e.width,X.height=e.height),Gt=e.getBoundingClientRect(),Wt.globalCompositeOperation=`copy`,Wt.globalAlpha=1,Wt.drawImage(e,0,0),X}let Z=new Set,Q=null,Jt=new g,Yt=new g,Xt=new g,Zt=!1;function Qt(e,t){t>.01&&(!Q||t>Q.w)&&(Q={rgb:e,w:t})}function $t(){if(v.endOver<=0||K)return 0;let e=(document.documentElement.scrollHeight-window.innerHeight-window.scrollY)/window.innerHeight,t=Math.min(Math.max(1-e/v.endOver,0),1);return t*t*(3-2*t)}function en(e){return Z.add(e),()=>Z.delete(e)}let $=new Map,tn=Array(_).fill(null),nn=1,rn=1,an=3;function on(e=1,t=3){rn=e,an=t}function sn(e,t){let n=$.get(e);n?(t.img&&t.img!==n.img&&(n.drawn=!1),n.dying=!1,Object.assign(n,t)):$.set(e,{slot:-1,drawn:!1,...t})}function cn(e){let t=$.get(e);if(t){if(t.slot>=0&&t.drawn&&(t.gain||0)>.01){t.dying=!0;return}t.slot>=0&&(tn[t.slot]=null),$.delete(e)}}function ln(e){let t=e.img;e.shrinking=!0;let n=n=>{e.shrinking=!1,e.img===t&&(e.tiny&&e.tiny!==e.img&&e.tiny.close&&e.tiny.close(),e.tiny=n,e.tinyFor=t)};if(typeof createImageBitmap!=`function`||typeof fetch!=`function`){n(t);return}let r={resizeWidth:16,resizeHeight:9,resizeQuality:`low`},i=t.currentSrc||t.src;(i?fetch(i,{mode:`cors`,credentials:`omit`}).then(e=>e.ok?e.blob():Promise.reject(Error(`fetch`))).then(e=>createImageBitmap(e,r)):Promise.reject(Error(`no src`))).catch(()=>createImageBitmap(t,r)).then(n).catch(()=>n(t))}function un(e){if(!y.value)return;let t=e.uCardP.value;for(let e=0;e<_;e++)t[e].z=0;if(!$.size)return;let n=y.value.getBoundingClientRect();if(!n.width)return;let r=e.uRes.value.x/n.width,i=e.uRes.value.y,a=window.innerHeight;for(let[o,s]of $){if(!s.dying&&(!s.el||!s.el.isConnected)&&cn(o),!$.has(o))continue;if(s.dying){if(s.gain=(s.gain||0)*Math.exp(-G*5),s.gain<.01){tn[s.slot]=null,$.delete(o);continue}t[s.slot].z=(s.sNow??s.strength)*nn*s.gain;continue}let c=s.el.getBoundingClientRect(),l=s.reach||0,u=s.strength>.002&&c.width>0&&c.bottom>-l&&c.top<a+l&&(!s.el.checkVisibility||s.el.checkVisibility({visibilityProperty:!0,opacityProperty:!0}));if(!u&&s.slot<0)continue;if(s.slot<0){let e=tn.indexOf(null);if(e<0)continue;tn[e]=o,s.slot=e,s.drawn=!1,s.gain=0}let d=a/2,f=Math.min(Math.abs((c.top+c.bottom)/2-d)/(d+c.height/2),1),p=Math.min(Math.max((f-.45)/.55,0),1),m=1-p*p*(3-2*p);if(s.gain=(s.gain||0)+((u?m:0)-(s.gain||0))*(1-Math.exp(-G*3)),s.sNow=s.sNow===void 0?0:s.sNow,s.sNow+=(s.strength-s.sNow)*(1-Math.exp(-G*3)),!u&&s.gain<.01){s.sNow=0,tn[s.slot]=null,s.slot=-1,s.drawn=!1;continue}if(!s.drawn&&s.img){if(s.tinyFor!==s.img){s.shrinking||ln(s);continue}try{Ne.globalAlpha=1,Ne.drawImage(s.tiny,0,s.slot*9,16,9),D.needsUpdate=!0,s.drawn=!0}catch{continue}}s.drawn&&(e.uCardRect.value[s.slot].set((c.left-n.left)*r,i-(c.bottom-n.top)*r,(c.right-n.left)*r,i-(c.top-n.top)*r),t[s.slot].set(Math.max(l*r,1),Math.max((s.radius||0)*r,.01),s.sNow*nn*s.gain,s.vivid??1))}}function dn(e=k){let t=/inset\(\s*([\d.]+)%(?:\s+([\d.]+)%)?(?:\s+([\d.]+)%)?/.exec(getComputedStyle(e).clipPath),n=t?parseFloat(t[1])/100:0,r=t&&t[3]!==void 0?parseFloat(t[3])/100:n;Be=Math.min(n,.99),ze=Math.min(r,.5),Ve=t?Math.min(parseFloat(t[2]??t[1])/100,.5):0}function fn(){if(We=!1,Ge=!1,v.bleed<=0&&v.veil<=0&&v.disturb<=0&&v.seeThrough<=0||!v.bleedTarget||!O||(k=document.querySelector(v.bleedTarget),k&&k.checkVisibility&&!k.checkVisibility({opacityProperty:!0,visibilityProperty:!0})&&(k=null),!k))return;dn();let e=Object.values(st).some(e=>e>0)||at>0,t=k.querySelectorAll(`video`),n=t[0];if(!n){let e=k.querySelector(`mux-player`);n=e?.media?.nativeEl||e?.shadowRoot?.querySelector(`mux-video`)?.shadowRoot?.querySelector(`video`)||void 0}let r=k.dataset.reveal===`1`;Ge=!1;let i=k.querySelector(`video[data-reveal-video]`);if(r&&i&&i.readyState>=2?(n=i,Ge=!0):e&&t[1]&&t[1].readyState>=2&&(n=t[1]),!n||n.readyState<2||!n.videoWidth)return;let a=n.videoHeight*Be,o=Math.max(n.videoHeight*(1-Be-ze),1),s=n.videoWidth*Ve,c=Math.max(n.videoWidth*(1-2*Ve),1),l=Ge?.6:.35;if(hn||typeof createImageBitmap!=`function`){try{vn(n,s,a,c,o,l),We=!0}catch{}return}We=mn,!pn&&(pn=!0,createImageBitmap(n,s,a,c,o,{resizeWidth:16,resizeHeight:9,resizeQuality:`low`}).then(e=>{if(pn=!1,!O){e.close();return}try{vn(e,0,0,e.width,e.height,l),mn=!0}catch{mn=!1}e.close()}).catch(()=>{pn=!1,mn=!1,hn=!0}))}let pn=!1,mn=!1,hn=!1,gn=0,_n=!1;function vn(e,t,n,r,i,a){if(O.globalAlpha=a,O.drawImage(e,t,n,r,i,0,0,16,9),E.needsUpdate=!0,v.disturb>0&&Pe&&!_n){let a=performance.now();Pe.drawImage(e,t,n,r,i,0,0,16,9);let o=Pe.getImageData(0,0,16,9).data;if(performance.now()-a>8&&++gn>=2&&(_n=!0),Fe){let e=0;for(let t=0;t<o.length;t+=4)e+=Math.abs(o[t]-Fe[t])+Math.abs(o[t+1]-Fe[t+1])+Math.abs(o[t+2]-Fe[t+2]);e/=110160,Ie=Math.min(Ie+Math.max(e-.015,0)*5,1)}Fe=o}}function yn(){A&&(A.style.maskImage=``,A.style.webkitMaskImage=``),A=null,Re=``}function bn(){if(!(v.seeThrough>0&&k&&k.isConnected&&y.value)){yn();return}A!==k&&(yn(),A=k);let e=y.value.getBoundingClientRect(),t=k.getBoundingClientRect(),n=Math.max(t.width/(e.width||1),t.height/(e.height||1)),r=Math.min(Math.max((n-.45)/.25,0),1),i=(1-v.seeThrough*(1-r*r*(3-2*r))).toFixed(3);if(i===Re)return;Re=i;let a=i===`1.000`?``:`linear-gradient(rgba(0,0,0,${i}),rgba(0,0,0,${i}))`;A.style.maskImage=a,A.style.webkitMaskImage=a}function xn(){j&&j.parentNode&&j.parentNode.removeChild(j)}function Sn(e){if(!(v.veil>0&&k&&k.isConnected&&y.value)){xn();return}j||(j=document.createElement(`canvas`),j.setAttribute(`aria-hidden`,`true`),j.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:2;border-radius:inherit;`,M=j.getContext(`2d`)),j.parentNode!==k&&k.appendChild(j);let t=e||y.value,n=t.getBoundingClientRect(),r=k.getBoundingClientRect();if(!n.width||!r.width||!r.height)return;let i=t.width/n.width,a=Math.max(Math.round(r.width*i),2),o=Math.max(Math.round(r.height*i),2);(j.width!==a||j.height!==o)&&(j.width=a,j.height=o);let s=Math.max(r.width/n.width,r.height/n.height),c=Math.min(Math.max((s-.45)/.25,0),1),l=v.veil*(1-c*c*(3-2*c));if(M.globalCompositeOperation=`source-over`,M.globalAlpha=1,M.clearRect(0,0,a,o),!(l<.004)&&(M.globalAlpha=Math.min(l,1),M.drawImage(t,(r.left-n.left)*i,(r.top-n.top)*i,r.width*i,r.height*i,0,0,a,o),v.veilClear>0)){M.globalAlpha=1,M.globalCompositeOperation=`destination-out`,M.save(),M.translate(a/2,o/2),M.scale(a/2,o/2);let e=M.createRadialGradient(0,0,0,0,0,1.15);e.addColorStop(0,`rgba(0,0,0,${v.veilClear})`),e.addColorStop(.45,`rgba(0,0,0,${v.veilClear*.8})`),e.addColorStop(1,`rgba(0,0,0,0)`),M.fillStyle=e,M.fillRect(-1,-1,2,2),M.restore()}}let Cn=0,wn=0;function Tn(e){Cn=Math.min(Math.max(e,0),1)}r(()=>v.bleedTarget,()=>{Cn=0});let En=1;function Dn(e){En=Math.max(e,0)}r(()=>v.bleedTarget,()=>{En=1});let On=null,kn=1,An=0;function jn(e){e.uBleed.value=v.bleed*Ue*En,e.uDisturb.value=v.disturb*Ue,e.uKick.value=Le,e.uReel.value=Ke,k&&k.isConnected&&(On=k);let t=k&&k.isConnected?k:On&&On.isConnected?On:null;if(Ue<.002||!t||!y.value){t||(e.uBleed.value=0,e.uDisturb.value=0,On=null);return}let n=y.value.getBoundingClientRect(),r=t.getBoundingClientRect(),i=e.uRes.value.x/(n.width||1),a=e.uRes.value.y;dn(t);let o=ze*r.height,s=Ve*r.width,c=r.top+Be*r.height,l=c+r.height-2*o,u=1.5;e.uBleedRect.value.set((r.left+s+u-n.left)*i,a-(l-u-n.top)*i,(r.right-s-u-n.left)*i,a-(c+u-n.top)*i);let d=r.width/(t.offsetWidth||r.width);e.uBleedR.value=Math.max(v.bleedRadius*d*i,.01);let f=Math.min(Math.max(1-2*Ve,0),1),p=f*f*(3-2*f);e.uBleed.value*=p,e.uDisturb.value*=p;let m=Math.max(1-2*ze,1e-4),ee=Math.min(Math.max((1-Be-ze)/m,0),1),te=performance.now(),h=Math.min((te-(An||te))/1e3,.1);An=te;let ne=ee*ee*(3-2*ee);kn+=(ne-kn)*(1-Math.exp(-h*(ne<kn?2.2:6))),kn<.999&&(e.uBleed.value*=kn,e.uDisturb.value*=kn);let re=Math.min((r.height-2*o)*v.bleedReach,n.height*.24);e.uBleedReach.value=Math.max(re*i,1)}function Mn(){let e=b.value;if(!e)return!0;let t=getComputedStyle(e);return t.visibility!==`hidden`&&parseFloat(t.opacity)>.01}function Nn(){let e=v.vignette;if(v.vignetteIn>0){let t=qe<0?0:Math.min(Math.max(qe-v.vignetteDelay,0)/v.vignetteIn,1);e*=t*t*(3-2*t)}if(v.vignetteScrollFade>0){let t=Vt()/window.innerHeight,n=1-Math.min(Math.max(t/v.vignetteScrollFade,0),1);if(v.vignetteReturnAt>0){let e=(t-v.vignetteReturnAt)/Math.max(v.vignetteReturnOver,.01),r=Math.min(Math.max(e,0),1);n=Math.max(n,r*r*(3-2*r))}e*=n}return e}function Pn(){if(v.shade<=0)return 0;if(v.shadeAt<=0)return v.shade;let e=(Vt()/window.innerHeight-v.shadeAt)/Math.max(v.shadeOver,.01),t=Math.min(Math.max(e,0),1);return v.shade*t*t*(3-2*t)}function Fn(e){w=requestAnimationFrame(Fn),Rt((e-be)/1e3);let t=Math.min((e-be)/1e3||0,.05);be=e;let n=window.scrollY;G=t||.016,W>0&&(W=Math.max(W-t,0)),q>0&&(q=Math.max(q-t,0)),K&&(window.scrollY<=4||W<=0)&&(K=!1),nn+=(rn-nn)*(1-Math.exp(-t*an));let r=t>0&&W<=0?Math.abs(n-De)/window.innerHeight/t:0;De=n,Ee+=(Math.min(r,6)-Ee)*.08,qe>=0?qe+=t:Mn()&&(qe=0),xe+=t,He+=t,He>.12&&(He=0,fn()),Ke+=((Ge&&We?1:0)-Ke)*(1-Math.exp(-t*2)),Ie*=Math.exp(-t*1.4),Le+=(Ie-Le)*(1-Math.exp(-t*3.5)),Ue+=(+!!We-Ue)*(1-Math.exp(-t*2.5));let i=1-Math.exp(-t*Ae);for(let e in T)T[e]+=(ke[e]-T[e])*i;je+=t*(1-.8*T.dull+1.8*T.thrill),Se+=t*(v.speed+it*.5+R.lift*.35+Ee*v.scrollBoost*2.5)*(1-.85*T.dull)+t*T.thrill*1.1;for(let e of Me)e.t+=t;if(T.thrill>.05&&Math.random()<t*2.4*T.thrill){let e=Me.reduce((e,t)=>t.t>e.t?t:e);e.x=(Math.random()<.5?-1:1)*(1.2+Math.random()*3),e.y=(Math.random()*2-1)*2.2,e.z=-(5+Math.random()*4.5),e.t=0,e.amp=.6+Math.random()*.6,e.col=[0,2,3,4][Math.floor(Math.random()*4)]}let a=1-Math.exp(-t*Ye);for(let e=0;e<3;e++)N[e]+=(Je[e]-N[e])*a;Xe+=(Ze-Xe)*(1-Math.exp(-t*Qe)),nt+=(rt-nt)*(1-Math.exp(-t*2.2)),rt===0&&nt<.002&&(nt=0),it+=(at-it)*(1-Math.exp(-t*ot));let o=1-Math.exp(-t*ct);for(let e in R)R[e]+=(st[e]-R[e])*o;if(Oe>=0&&(Oe+=t,Oe>4&&(Oe=-1)),t>0){let e=(z-dt)/t,n=(B-ft)/t,r=1-Math.exp(-t*2.2);lt+=(Math.max(-1.2,Math.min(1.2,e))-lt)*r,ut+=(Math.max(-1.2,Math.min(1.2,n))-ut)*r;let i=1-Math.exp(-t*4);mt+=(z-mt)*i,ht+=(B-ht)*i}if(dt=z,ft=B,Ft()){if(Nt+=t,++Mt&1){Ln();return}G=Nt||G,In=2}else In=1;Nt=0,Y()}let In=1;function Ln(){if(!(!X||!Kt)&&(Z.size>0||v.veil>0&&k&&k.isConnected)){Gt=y.value?y.value.getBoundingClientRect():Gt,Sn(X),bn(),Q=null;for(let e of Z)e(X)}}function Rn(){return v.isPlaying&&we&&!document.hidden&&!he.value}function zn(){Rn()?w||=(be=performance.now(),De=window.scrollY,requestAnimationFrame(Fn)):w&&=(cancelAnimationFrame(w),null)}function Bn(e){let t=y.value;if(!t)return;let n=t.getBoundingClientRect();!n.width||!n.height||(z=(e.clientX-n.left)/n.width,B=1-(e.clientY-n.top)/n.height,pt||(pt=!0,dt=z,ft=B))}function Vn(e,t=0,n=1,r=1,i=0){if(!S||!y.value)return;let a=S.uniforms;if(a.uOutside.value=n,a.uInside.value=r,!e)a.uWinOn.value=0;else{let n=a.uRes.value.x/(y.value.clientWidth||1),r=a.uRes.value.y;a.uWin.value.set(e.left*n,r-e.bottom*n,e.right*n,r-e.top*n),a.uWinR.value=Math.max(t*n,.01),a.uWinSoft.value=Math.max(i*n,.75),a.uWinOn.value=1}w||Y()}function Hn(e,t=1){let n=me.indexOf(e);for(let e=0;e<3;e++)Je[e]=+(e===n);Ye=3/Math.max(t,.05)}function Un(e,t=1){at=e,ot=3/Math.max(t,.05)}function Wn(e={},t=1){for(let t in ke)ke[t]=e[t]??0;Ae=3/Math.max(t,.05),t<=0&&Object.assign(T,ke)}function Gn(){Oe=0}function Kn(e={},t=1){for(let t in st)st[t]=e[t]??0;ct=3/Math.max(t,.05)}let qn={lift:{lift:1},beam:{beam:1,clear:.45},clear:{clear:1},swirl:{swirl:1,inhale:.3},swirlLift:{swirl:1,lift:.6,vivid:1},inhale:{inhale:1,beam:.25}};function Jn(e,t=1){let n=e>=.5;if(v.hoverMode===`ring`){Hn(n?`ring`:v.shape,t),Un(+!!n,t);return}Kn(n?qn[v.hoverMode]||qn.beam:{},t)}function Yn(e=512,t=288){return S?(F||(F=document.createElement(`canvas`),F.width=e,F.height=t,P=new h(F),P.wrapS=P.wrapT=ne,S.uniforms.uCustom.value=P),{canvas:F,update:()=>{P.needsUpdate=!0,w||Y()},setHue:e=>{$e=e},setInk:e=>{et=e},setCrisp:e=>{tt=e},setFlow:e=>{I.warp=e},setEcho:(e,t=0)=>{I.echo=e,I.twist=t},setCentre:(e,t)=>{I.cx=e,I.cy=t},setWeight:(e,t=1)=>{Ze=e,Qe=3/Math.max(t,.05),t<=0&&(Xe=e)}}):null}function Xn(e={},t=!1){`on`in e&&(rt=e.on,t&&(nt=e.on));for(let t in L)t in e&&(L[t]=e[t]);w||Y()}return pe({setShape:Hn,setEnergy:Un,setFx:Kn,pulse:Gn,setWindow:Vn,setFormation:Jn,fireRipple:()=>Gn(),fireExplosion:()=>Gn(),getFrameCount:()=>Ce,setWebflowTint:()=>{},settle:Ut,hold:Ht,dimLights:on,customShape:Yn,setFigure:Xn,setMood:Wn,onFrame:en,claimTint:Qt,setLight:sn,clearLight:cn,setPatchy:Tn,setBleedGain:Dn,homeTint:()=>v.tint}),t(()=>{if(yt(),!x){b.value&&(b.value.dataset.mist=`off`);return}b.value&&(b.value.__mist={setWindow:Vn,setBleedGain:Dn,setPatchy:Tn,onFrame:en,claimTint:Qt,setFx:Kn,setMood:Wn,pulse:Gn,setLight:sn,clearLight:cn,settle:Ut,hold:Ht,dimLights:on,peek:()=>{let e=S.uniforms;return[e.uVignette.value,e.uShade.value,e.uAccentWide.value,e.uAccent.value,e.uOutside.value,e.uWinOn.value,e.uBleed.value,e.uDensity.value,e.uShadeCover.value,nn,$.size,e.uTint.value.getHexString(),e.uLift.value,e.uEnergy.value,e.uCardP.value.map(e=>e.z.toFixed(2)).join(`/`),q,W].map(e=>typeof e==`number`?+e.toFixed(3):e).join(` `)},homeTint:()=>v.tint}),Se=Math.random()*40,Y(),window.addEventListener(`resize`,zt),window.addEventListener(`mousemove`,Bn,{passive:!0}),document.addEventListener(`visibilitychange`,zn);let{stop:e}=s(y,e=>{we=e[e.length-1].isIntersecting,zn()});Te=e,zn()}),r(()=>v.isPlaying,zn),r(he,zn),r(()=>v.resolution,zt),n(()=>{w&&cancelAnimationFrame(w),w=null,window.removeEventListener(`resize`,zt),window.removeEventListener(`mousemove`,Bn),document.removeEventListener(`visibilitychange`,zn),Te&&Te(),ve&&ve.geometry.dispose(),S&&S.dispose(),ye&&ye.dispose(),C&&C.dispose(),P&&P.dispose(),E&&E.dispose(),D&&D.dispose(),$.clear(),Z.clear(),xn(),yn(),j=null,k=null,x&&(x.dispose(),x.forceContextLoss()),x=null}),(t,n)=>(e(),i(`div`,{ref_key:`rootEl`,ref:b,class:`mist-field`},[o(`canvas`,{ref_key:`canvasEl`,ref:y,class:`mist-field__canvas`,"aria-hidden":`true`},null,512)],512))}},[[`__scopeId`,`data-v-375afbf5`]]);export{pe as t};