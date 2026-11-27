import{B as e,L as t,R as n,U as r,Ut as i,d as a,et as o,f as s,it as c,p as l,pt as u,r as d,u as f,v as p}from"./w3mIimqB.js";import{a as m,s as h}from"./Bk1ctoL5.js";import{a as g,o as _}from"./DS3z09WF.js";import{n as v,nt as y}from"#entry";import{Et as b,G as x,_t as S,c as C,gt as w,it as T,l as E,m as D,n as O,ot as k,rt as A}from"./CxsLJDnj.js";import{t as j}from"./CNs_Ozdc.js";import{t as M}from"./DQ-rUBXp.js";var N=34,P=`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`,F=`
  precision highp float;
  uniform vec2  uRes;
  uniform float uTime;
  uniform float uTravel;
  uniform float uOpacity;
  uniform float uGlow;
  uniform float uVeil;
  uniform float uVignette;
  uniform float uShock;
  uniform vec2  uParallax;
  uniform vec3  uPal[5];

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + 11.7;
      a *= 0.5;
    }
    return v;
  }
  vec3 pal(float t) {
    t = clamp(t, 0.0, 1.0) * 4.0;
    vec3 c = mix(uPal[0], uPal[1], clamp(t, 0.0, 1.0));
    c = mix(c, uPal[2], clamp(t - 1.0, 0.0, 1.0));
    c = mix(c, uPal[3], clamp(t - 2.0, 0.0, 1.0));
    c = mix(c, uPal[4], clamp(t - 3.0, 0.0, 1.0));
    return c;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    vec3 col = vec3(0.0);
    float cloud = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      // 0 = far away, 1 = passing the camera.
      float p = fract(uTravel * 0.035 * (1.0 + uVeil * 0.8) + fi / 3.0 + uVeil * 0.17);
      float scale = mix(3.4, 0.4, p * p);
      // Nearer sheets shift more with the cursor.
      vec2 q = (uv + uParallax * (0.02 + 0.08 * p)) * scale + fi * 17.31 + uVeil * 53.0;
      vec2 warp = vec2(
        fbm(q + vec2(0.0, uTime * 0.015)),
        fbm(q + vec2(5.2, -uTime * 0.012))
      );
      float n = fbm(q + 1.3 * warp);
      float density = smoothstep(mix(0.42, 0.56, uVeil), mix(0.82, 0.94, uVeil), n);
      float fade = sin(3.14159 * p);
      fade *= fade;
      // Mostly the cool end of the palette (cyan to blue), with pink
      // breaking through in patches. Red and green side by side is
      // what turns a mist muddy, so they only appear in passing.
      float hue = fbm(q * 0.45 + 31.7 + fi * 3.1);
      vec3 tint = pal(0.62 + hue * 0.6);
      tint = mix(tint, uPal[0], smoothstep(0.58, 0.74, fbm(q * 0.3 + 71.3 - fi * 5.7)));
      float lum = dot(tint, vec3(0.299, 0.587, 0.114));
      tint = mix(vec3(lum), tint, 0.5);
      col += tint * density * fade;
      cloud += density * fade;
    }
    // Thinner through the middle so the subject in front stays clear.
    float r = length(uv);
    col *= mix(mix(0.4, 1.0, smoothstep(0.1, 0.85, r)), 1.0, uVeil);
    col *= uOpacity;
    // The subject lights the mist: cloud near the centre catches its
    // colour (so you see the cloud's shape in the light), over a faint
    // wide halo. The colour drifts slowly through the palette.
    vec3 lightCol = pal(0.5 + 0.5 * sin(uTime * 0.05));
    lightCol = mix(lightCol, vec3(1.0), 0.25);
    float nearLight = exp(-r * r * 4.5);
    float wideLight = exp(-r * r * 1.6);
    col += lightCol * uGlow * (cloud * nearLight * 0.5 + wideLight * 0.035);
    // Shockwave: a ring of light travelling out through the cloud.
    if (uShock >= 0.0) {
      float ring = r - uShock * 0.55;
      float band = exp(-ring * ring * 60.0) * exp(-uShock * 1.5);
      col += lightCol * band * (cloud * 0.9 + 0.06);
    }
    // Break up banding in the soft gradients.
    col += (hash(gl_FragCoord.xy + uTime) - 0.5) / 255.0;
    col = max(col, 0.0);
    float a = max(col.r, max(col.g, col.b));
    // Vignette (front layer): darkening goes in alpha over black.
    a += uVignette * smoothstep(0.45, 1.2, r);
    a = clamp(max(a, max(col.r, max(col.g, col.b))), 0.0, 1.0);
    gl_FragColor = vec4(col, a);
  }
`,I=`
  attribute vec3  aSeed;   // xy in [-1,1], z in [0,1]
  attribute float aRand;
  attribute vec3  aColor;
  uniform float uTravel;
  uniform float uTime;
  uniform float uDepth;
  uniform float uFocus;
  uniform float uSize;
  uniform float uPx;       // buffer height * projection factor
  uniform float uMaxPx;
  uniform vec2  uSpread;
  uniform vec2  uParallax;
  uniform float uSurge;
  uniform float uStreak;
  uniform float uAspect;
  uniform float uShock;
  uniform vec2  uSubject;  // x = distance, y = radius
  varying float vAlpha;
  varying float vSoft;
  varying vec3  vColor;
  varying vec2  vDir;
  varying float vStretch;

  void main() {
    float z = mod(aSeed.z * uDepth + uTravel * (0.7 + aRand * 0.6), uDepth);
    vec3 p = vec3(aSeed.xy * uSpread, z - uDepth);
    // Slow sideways wander so it isn't a rigid tunnel.
    p.x += sin(uTime * 0.11 + aRand * 40.0) * 0.35;
    p.y += cos(uTime * 0.09 + aRand * 27.0) * 0.35;
    p.xy += uParallax * 0.6;
    // Bend around the subject, and ride its shockwave outward.
    vec3 fromSubject = p - vec3(0.0, 0.0, -uSubject.x);
    float sd = max(length(fromSubject), 0.001);
    vec3 away = fromSubject / sd;
    float R = uSubject.y;
    if (R > 0.0) p += away * R * 0.9 * exp(-(sd * sd) / (R * R * 1.5));
    if (uShock >= 0.0) {
      float ring = (sd - uShock * 9.0) / 1.5;
      p += away * 1.8 * exp(-ring * ring) * exp(-uShock * 1.2);
    }
    float dist = max(-p.z, 0.2);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Streaks: on a scroll surge, points stretch along the line from
    // the screen centre, more toward the edges and when close.
    vec2 screen = gl_Position.xy / gl_Position.w;
    screen.x *= uAspect;
    float rad = length(screen);
    vDir = rad > 0.0001 ? screen / rad : vec2(0.0, 1.0);
    vStretch = 1.0 + uSurge * uStreak * 3.0 * clamp(rad, 0.0, 1.0) * (1.0 - dist / uDepth);

    float coc = abs(dist - uFocus) / uFocus;
    vSoft = clamp(coc, 0.0, 1.0);
    float size = uSize * (0.45 + aRand * 1.1) * (1.0 + coc * 2.6);
    gl_PointSize = min(size * uPx / dist * vStretch, uMaxPx * vStretch);

    float fadeFar = smoothstep(uDepth, uDepth * 0.55, dist);
    float fadeNear = smoothstep(0.4, 2.2, dist);
    float twinkle = 0.75 + 0.25 * sin(uTime * (0.8 + aRand * 2.4) + aRand * 61.0);
    vAlpha = fadeFar * fadeNear * twinkle / (1.0 + coc * coc * 8.0) / sqrt(vStretch);
    vColor = aColor;
  }
`,ee=`
  precision highp float;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSoft;
  varying vec3  vColor;
  varying vec2  vDir;
  varying float vStretch;
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    c.y = -c.y;
    float along = dot(c, vDir);
    float across = dot(c, vec2(-vDir.y, vDir.x));
    float d = length(vec2(along, across * vStretch));
    if (d > 1.0) discard;
    // In focus: bright core, soft halo. Out of focus: flat, even disc.
    float inFocus = pow(1.0 - d, 2.2);
    // Slightly brighter rim, as a real lens gives.
    float bokeh = (1.0 - smoothstep(0.8, 1.0, d)) * (0.65 + 0.35 * smoothstep(0.45, 0.9, d));
    float a = mix(inFocus, bokeh, vSoft);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`,L=v({__name:`ParticleAtmosphere`,props:{paused:{type:Boolean,default:!1},speed:{type:Number,default:.9},scrollBoost:{type:Number,default:1},mistOpacity:{type:Number,default:.3},glow:{type:Number,default:.55},dustCount:{type:Number,default:2600},dustSize:{type:Number,default:.055},dustOpacity:{type:Number,default:.75},focus:{type:Number,default:9},parallax:{type:Number,default:1},veil:{type:Boolean,default:!1},vignette:{type:Number,default:0},streak:{type:Number,default:1},subjectDistance:{type:Number,default:9},subjectRadius:{type:Number,default:2.3},pixelRatioCap:{type:Number,default:1.25},palette:{type:Array,default:()=>[`#CC4F8C`,`#E4393C`,`#23CF48`,`#17FFFF`,`#0646FF`]}},setup(r,{expose:i}){let a=r,s=u(null),c=_(`(prefers-reduced-motion: reduce)`),d=null,f=null,p=null,m=null,h=null,v=null,y=0,j=0,M=0,L=!0,R=0,z=0,B=0,V=0,H=0,U=0,W=null,G=0,K=-1;function q(){h&&=(f.remove(h),h.geometry.dispose(),h.material.dispose(),null);let e=Math.max(0,Math.round(a.dustCount));if(!e)return;let t=new Float32Array(e*3),n=new Float32Array(e),r=new Float32Array(e*3),i=a.palette.map(e=>new D(e)),o=new D(`#ffffff`),s=new D;for(let a=0;a<e;a++)t[a*3]=Math.random()*2-1,t[a*3+1]=Math.random()*2-1,t[a*3+2]=Math.random(),n[a]=Math.random(),s.copy(i[Math.floor(Math.random()*i.length)]),s.lerp(o,Math.random()<.18?.15:.55+Math.random()*.35),r[a*3]=s.r,r[a*3+1]=s.g,r[a*3+2]=s.b;let c=new E;c.setAttribute(`position`,new C(new Float32Array(e*3),3)),c.setAttribute(`aSeed`,new C(t,3)),c.setAttribute(`aRand`,new C(n,1)),c.setAttribute(`aColor`,new C(r,3));let l=new S({vertexShader:I,fragmentShader:ee,uniforms:{uTravel:{value:0},uTime:{value:0},uDepth:{value:N},uFocus:{value:a.focus},uSize:{value:a.dustSize},uPx:{value:1},uMaxPx:{value:64},uSpread:{value:new b(20,12)},uParallax:{value:new b},uOpacity:{value:a.dustOpacity},uSurge:{value:0},uStreak:{value:a.streak},uAspect:{value:1},uShock:{value:-1},uSubject:{value:new b(a.subjectDistance,a.subjectRadius)}},transparent:!0,depthTest:!1,depthWrite:!1,blending:2});h=new k(c,l),h.frustumCulled=!1,h.renderOrder=1,f.add(h),Y()}function J(){let e=s.value;e&&(d=new O({canvas:e,antialias:!1,alpha:!0}),d.setClearColor(0,0),d.setPixelRatio(Math.min(window.devicePixelRatio,a.pixelRatioCap)),f=new w,p=new A(60,1,.1,100),m=new x(new T(2,2),new S({vertexShader:P,fragmentShader:F,uniforms:{uRes:{value:new b(1,1)},uTime:{value:0},uTravel:{value:0},uOpacity:{value:a.mistOpacity},uGlow:{value:a.glow},uVeil:{value:+!!a.veil},uVignette:{value:a.vignette},uShock:{value:-1},uParallax:{value:new b},uPal:{value:a.palette.map(e=>new D(e))}},depthTest:!1,depthWrite:!1,blending:0})),m.frustumCulled=!1,m.renderOrder=0,f.add(m),q(),Y())}function Y(){if(!d||!s.value)return;let e=s.value.clientWidth||1,t=s.value.clientHeight||1;d.setSize(e,t,!1),p.aspect=e/t,p.updateProjectionMatrix();let n=d.getDrawingBufferSize(new b);if(m.material.uniforms.uRes.value.copy(n),h){let e=h.material.uniforms;e.uPx.value=n.y*.866,e.uAspect.value=p.aspect,e.uMaxPx.value=n.y*.09;let t=Math.tan(Math.PI/6)*N*.75;e.uSpread.value.set(t*p.aspect,t)}v||X()}function X(){if(!d)return;B+=(H-B)*.05,V+=(U-V)*.05;let e=m.material.uniforms;if(e.uTime.value=j,e.uTravel.value=M,e.uOpacity.value=a.mistOpacity,e.uGlow.value=a.glow,e.uVignette.value=a.vignette,e.uShock.value=K,e.uParallax.value.set(-B*a.parallax,-V*a.parallax),m.visible=a.mistOpacity>.001||a.glow>.001||a.vignette>.001,h){let e=h.material.uniforms;e.uTime.value=j,e.uTravel.value=M,e.uFocus.value=a.focus,e.uSize.value=a.dustSize,e.uOpacity.value=a.dustOpacity,e.uSurge.value=G,e.uStreak.value=a.streak,e.uShock.value=K,e.uSubject.value.set(a.subjectDistance,a.subjectRadius),e.uParallax.value.set(-B*a.parallax,-V*a.parallax)}d.render(f,p)}function Z(e){v=requestAnimationFrame(Z);let t=Math.min((e-y)/1e3||0,.05);y=e;let n=window.scrollY,r=t>0?Math.abs(n-z)/window.innerHeight/t:0;z=n,R+=(Math.min(r,6)-R)*.08,G=Math.min(R/2.5,1),K>=0&&(K+=t,K>4&&(K=-1)),j+=t,M+=t*(a.speed+R*a.scrollBoost*2.5),X()}function te(){return!a.paused&&L&&!document.hidden&&!c.value}function Q(){te()?v||=(y=performance.now(),z=window.scrollY,requestAnimationFrame(Z)):v&&=(cancelAnimationFrame(v),null)}function ne(){K=0}i({shock:ne});function $(e){H=e.clientX/window.innerWidth*2-1,U=-(e.clientY/window.innerHeight*2-1)}return t(()=>{J(),M=7,X(),window.addEventListener(`resize`,Y),window.addEventListener(`mousemove`,$,{passive:!0}),document.addEventListener(`visibilitychange`,Q);let{stop:e}=g(s,([e])=>{L=e.isIntersecting,Q()});W=e,Q()}),o(()=>a.paused,Q),o(c,Q),o(()=>a.dustCount,()=>{f&&(q(),X())}),n(()=>{v&&cancelAnimationFrame(v),v=null,window.removeEventListener(`resize`,Y),window.removeEventListener(`mousemove`,$),document.removeEventListener(`visibilitychange`,Q),W&&W(),h&&(h.geometry.dispose(),h.material.dispose()),m&&(m.geometry.dispose(),m.material.dispose()),d&&(d.dispose(),d.forceContextLoss()),d=null}),(t,n)=>(e(),l(`canvas`,{ref_key:`canvasEl`,ref:s,class:`particle-atmosphere`,"aria-hidden":`true`},null,512))}},[[`__scopeId`,`data-v-a35a85aa`]]),R={class:`atmo-lab`},z={class:`atmo-lab__panel`},B=[`onUpdate:modelValue`,`min`,`max`,`step`],V=v({__name:`atmosphere`,setup(t){j({layout:!1}),y({title:`Atmosphere Lab`,meta:[{name:`robots`,content:`noindex, nofollow`}]});let n=u(!0),o=u(!0),g=u(!1),_=u(!1),v=u(.3),b=u(.9),x=u(2600),S=u(.75),C=u(9),w=u(3.2),T=u(.55),E=u(.16),D=u(.35),O=u(1),k=u(null),A=u(null);function N(){k.value?.shock(),A.value?.shock()}let P=u(.6),F=[{label:`Mist`,model:v,min:0,max:1,step:.01},{label:`Sphere light on mist`,model:T,min:0,max:2,step:.05},{label:`Mist in front`,model:E,min:0,max:.6,step:.01},{label:`Vignette`,model:D,min:0,max:1,step:.01},{label:`Scroll streaks`,model:O,min:0,max:3,step:.05},{label:`Travel speed`,model:b,min:0,max:6,step:.05},{label:`Dust count`,model:x,min:0,max:8e3,step:100},{label:`Dust brightness`,model:S,min:0,max:1.5,step:.01},{label:`Focus distance`,model:C,min:2,max:25,step:.5},{label:`Sphere dot size`,model:w,min:1,max:5,step:.1},{label:`Sphere size spread`,model:P,min:0,max:1,step:.05}];return(t,u)=>(e(),l(`div`,R,[f(`div`,{class:`atmo-lab__stage`,onClick:N},[o.value?(e(),a(L,{key:0,ref_key:`atmoRef`,ref:k,streak:O.value,"mist-opacity":v.value,glow:T.value,speed:b.value,"dust-count":_.value?x.value:0,"dust-opacity":S.value,focus:C.value},null,8,[`streak`,`mist-opacity`,`glow`,`speed`,`dust-count`,`dust-opacity`,`focus`])):s(``,!0),g.value?(e(),a(M,{key:`${n.value}-${w.value}-${P.value}`,"is-playing":!0,"soft-sprite":n.value,"soft-size-boost":w.value,"size-variation":P.value,"canvas-click-explodes":!0,class:`atmo-lab__scene`},null,8,[`soft-sprite`,`soft-size-boost`,`size-variation`])):s(``,!0),o.value?(e(),a(L,{key:2,ref_key:`veilRef`,ref:A,veil:``,"mist-opacity":E.value,glow:0,"dust-count":0,speed:b.value,vignette:D.value,"pixel-ratio-cap":.75},null,8,[`mist-opacity`,`speed`,`vignette`])):s(``,!0)]),f(`div`,z,[u[8]||=f(`div`,{class:`atmo-lab__title`},`ATMOSPHERE LAB`,-1),f(`label`,null,[c(f(`input`,{"onUpdate:modelValue":u[0]||=e=>g.value=e,type:`checkbox`},null,512),[[m,g.value]]),u[4]||=p(` Sphere`,-1)]),f(`label`,null,[c(f(`input`,{"onUpdate:modelValue":u[1]||=e=>n.value=e,type:`checkbox`},null,512),[[m,n.value]]),u[5]||=p(` Soft dots (off = live look)`,-1)]),f(`label`,null,[c(f(`input`,{"onUpdate:modelValue":u[2]||=e=>o.value=e,type:`checkbox`},null,512),[[m,o.value]]),u[6]||=p(` Mist`,-1)]),f(`label`,null,[c(f(`input`,{"onUpdate:modelValue":u[3]||=e=>_.value=e,type:`checkbox`},null,512),[[m,_.value]]),u[7]||=p(` Dust`,-1)]),(e(),l(d,null,r(F,e=>f(`label`,{key:e.label,class:`atmo-lab__slider`},[f(`span`,null,[p(i(e.label)+` `,1),f(`b`,null,i(e.model.value),1)]),c(f(`input`,{"onUpdate:modelValue":t=>e.model.value=t,type:`range`,min:e.min,max:e.max,step:e.step},null,8,B),[[h,e.model.value,void 0,{number:!0}]])])),64)),u[9]||=f(`div`,{class:`atmo-lab__hint`},`Scroll to feel the surge. Click for the shockwave.`,-1)]),u[10]||=f(`div`,{class:`atmo-lab__spacer`},null,-1)]))}},[[`__scopeId`,`data-v-08e6ef43`]]);export{V as default};