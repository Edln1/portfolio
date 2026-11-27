import{B as e,Bt as t,Ht as n,L as r,R as ee,d as i,et as a,f as te,it as o,j as s,l as c,o as l,p as u,pt as d,u as f}from"./w3mIimqB.js";import{c as ne}from"./Bk1ctoL5.js";import{o as p,s as re}from"./DS3z09WF.js";import{t as m}from"./DWxn8li7.js";import{n as h}from"#entry";import{At as ie,Et as g,G as _,I as v,_t as y,dt as b,gt as x,ht as S,it as C,m as ae,n as oe,nt as w}from"./CxsLJDnj.js";import{r as T}from"./DvMGtyuP.js";var se=`// Fullscreen vertex pass — preserve UV verbatim. The fragment shader
// handles its own aspect-ratio / projection logic.
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,ce=`precision highp float;

uniform sampler2D uTexture;
uniform vec2  uResolution;       // viewport size (px)
uniform vec2  uTextureResolution;// video native size (px)
uniform vec2  uCenter;           // rectangle centre in viewport UV (0..1)
uniform vec2  uMouse;            // mouse position in viewport UV (0..1)
uniform float uTime;

uniform float uMix;              // 0..1 hover intensity (drives fade-in)
uniform float uStrength;         // overall opacity multiplier
uniform float uVignette;         // 0..2 — radial fade-to-black strength
uniform float uAberration;       // edge chromatic aberration
uniform float uScanlineFreq;     // px per scanline
uniform float uScanlineStrength; // 0..1
uniform float uScanRollSpeed;    // bright band drift speed
uniform float uBarrel;           // 0..1 fisheye distortion amount
uniform float uParallax;         // 0..0.1 mouse-driven parallax
uniform float uHoleRadius;       // hole radius IN PIXELS — sized to fit
                                  // around the play button (~50-80px) so
                                  // the button isn't visually inside the
                                  // hologram. Doesn't extend into the
                                  // rectangle area.
uniform float uHoleSoftness;     // hole edge feather IN PIXELS
uniform vec3  uBgColor;          // page background colour. The vignette
                                  // mixes col toward this colour as it
                                  // fades, so the hologram dissolves into
                                  // the page bg cleanly instead of dipping
                                  // through black. Set per-instance from
                                  // CSS so it tracks the page theme.

varying vec2 vUv;

#define PI 3.14159265359

// Cover-style sampling so the eye fills the screen without squashing
vec2 coverUv(vec2 uv, vec2 textureSize, vec2 displaySize) {
  vec2 ratio = vec2(
    min((displaySize.x / displaySize.y) / (textureSize.x / textureSize.y), 1.0),
    min((displaySize.y / displaySize.x) / (textureSize.y / textureSize.x), 1.0)
  );
  return vec2(
    uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    uv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
}

void main() {
  // Aspect-corrected position from rectangle centre, in pixels.
  // Used so distortion / vignette feel circular regardless of viewport.
  vec2 fromCenter = (vUv - uCenter) * uResolution;
  float dist = length(fromCenter);
  float maxDist = length(uResolution * 0.5);
  float r = clamp(dist / maxDist, 0.0, 1.0); // 0 at centre, 1 at far corner

  // Mouse parallax — eye drifts subtly with cursor for an "alive" feel
  vec2 parallax = (uMouse - vec2(0.5)) * uParallax * (1.0 - r * 0.4);

  // Barrel distortion — UVs warped toward / away from the rectangle centre
  // The further from centre, the more squeezed inward.
  vec2 dir = normalize(fromCenter + 1e-4);
  float barrelAmount = uBarrel * pow(r, 1.6) * 0.18;
  vec2 distortion = -dir * barrelAmount; // negative = sucked toward centre
  // Map back to UV space
  vec2 distortedUv = vUv + distortion + parallax;

  // Edge-heavy chromatic aberration — RGB split scales with r^2
  float aberrationAmount = uAberration * r * r;
  vec2 aberrDir = normalize(fromCenter + 1e-4);

  // Sample the eye video with cover UVs at three offsets
  vec2 baseUv = coverUv(distortedUv, uTextureResolution, uResolution);
  vec2 offset = aberrDir * aberrationAmount;

  vec3 col;
  col.r = texture2D(uTexture, baseUv + offset).r;
  col.g = texture2D(uTexture, baseUv).g;
  col.b = texture2D(uTexture, baseUv - offset).b;

  // --- scanlines --------------------------------------------------------
  // Static fine lines based on screen-space Y in pixels
  float scanY = vUv.y * uResolution.y;
  float scan = sin(scanY * (PI / max(uScanlineFreq, 0.5))) * 0.5 + 0.5;
  float scanMask = mix(1.0, scan, uScanlineStrength);
  col *= scanMask;

  // --- moving scan-roll band -------------------------------------------
  // A faint bright horizontal band drifting down the screen
  float rollY = fract(vUv.y - uTime * uScanRollSpeed);
  float band = exp(-pow((rollY - 0.5) * 6.0, 2.0)) * 0.18;
  col += band;

  // --- vignette ---------------------------------------------------------
  // Smooth radial fade based on aspect-corrected r. Mixing col toward
  // the page background colour (instead of multiplying col toward
  // pure black) means the vignette transition reads as a clean fade
  // INTO the page bg, not a dip through black. Combined with the
  // alpha fade below, the hologram dissolves cleanly at the edges.
  float vignette = smoothstep(1.0, 0.25, r * uVignette);

  col = mix(uBgColor, col, vignette);

  // --- fade in / out -----------------------------------------------------
  // Fade in/out drives final alpha and a touch of saturation pulse
  float alpha = uMix * uStrength * vignette;

  gl_FragColor = vec4(col, alpha);
}
`,le=2073600,E=h({__name:`ShowreelHoverBackground`,props:{playbackId:{type:String,required:!0},mix:{type:Number,default:0},centerTarget:{type:String,default:null},strength:{type:Number,default:.55},vignette:{type:Number,default:1.05},aberration:{type:Number,default:.018},scanlineFreq:{type:Number,default:3},scanlineStrength:{type:Number,default:.18},scanRollSpeed:{type:Number,default:.06},barrel:{type:Number,default:.85},parallax:{type:Number,default:.04},holeRadius:{type:Number,default:70},holeSoftness:{type:Number,default:50},bgColor:{type:String,default:`#101012`},forceVisible:{type:Boolean,default:!1},aboveModal:{type:Boolean,default:!1},zIndex:{type:Number,default:null}},setup(h){let E=h,D=d(null),O=d(null),k=d(null),A=p(`(max-width: 768px)`),{x:j,y:M,pointerType:N}=re(),P=c(()=>!!E.playbackId&&!A.value);T(k,()=>E.playbackId);let F=null,I=null,L=null,R=null,z=null,B=null,V=null,H=null,U=new g(.5,.5),W=new g(.5,.5),G=new g(.5,.5),K=d(0),q=!1;function J(){let e=k.value;if(!(!e||q)&&(e.paused||e.readyState<2)){let t=e.play();t&&typeof t.catch==`function`&&t.catch(()=>{})}}function Y(){if(!k.value||!O.value)return;J(),k.value.addEventListener(`loadeddata`,J),k.value.addEventListener(`pause`,J),I=new x,L=new w(-1,1,1,-1,0,1),F=new oe({canvas:O.value,alpha:!0,antialias:!1,premultipliedAlpha:!1}),B=new ie(k.value),B.minFilter=v,B.magFilter=v,B.format=b,B.colorSpace=S,B.generateMipmaps=!1;let e=k.value.videoWidth||1920,t=k.value.videoHeight||1080;z=new y({uniforms:{uTexture:{value:B},uResolution:{value:new g(window.innerWidth,window.innerHeight)},uTextureResolution:{value:new g(e,t)},uCenter:{value:U},uMouse:{value:G},uTime:{value:0},uMix:{value:0},uStrength:{value:E.strength},uVignette:{value:E.vignette},uAberration:{value:E.aberration},uScanlineFreq:{value:E.scanlineFreq},uScanlineStrength:{value:E.scanlineStrength},uScanRollSpeed:{value:E.scanRollSpeed},uBarrel:{value:E.barrel},uParallax:{value:E.parallax},uHoleRadius:{value:E.holeRadius},uHoleSoftness:{value:E.holeSoftness},uBgColor:{value:new ae(E.bgColor)}},vertexShader:se,fragmentShader:ce,transparent:!0,depthTest:!1,depthWrite:!1});let n=()=>{!z||!k.value||z.uniforms.uTextureResolution.value.set(k.value.videoWidth||e,k.value.videoHeight||t)};k.value.videoWidth>0?n():k.value.addEventListener(`loadedmetadata`,n,{once:!0});let r=new C(2,2);R=new _(r,z),I.add(R),X(),H=new ResizeObserver(X),H.observe(document.documentElement),window.addEventListener(`resize`,X),V=ue,m.ticker.add(V)}function X(){if(!F||!z)return;let e=window.innerWidth,t=window.innerHeight,n=Math.sqrt(le/(e*t));F.setPixelRatio(Math.min(window.devicePixelRatio,2,n)),F.setSize(e,t,!1),z.uniforms.uResolution.value.set(e,t),Q()}let Z=null;a(()=>E.centerTarget,()=>{Z=null});function Q(){if(!z)return;if(!E.centerTarget){U.set(.5,.5);return}(!Z||!Z.isConnected)&&(Z=document.querySelector(E.centerTarget));let e=Z;if(!e){U.set(.5,.5);return}let t=e.getBoundingClientRect(),n=(t.left+t.right)/2/window.innerWidth,r=1-(t.top+t.bottom)/2/window.innerHeight;U.set(n,r)}function ue(){if(!F||!z)return;let e=E.forceVisible?1:E.mix;if(K.value=m.utils.interpolate(K.value,e,.18),K.value<.002&&E.mix<.002){O.value&&(O.value.style.opacity=`0`),q=!0,k.value&&!k.value.paused&&k.value.pause();return}q&&(q=!1,J()),O.value&&O.value.style.opacity!==`1`&&(O.value.style.opacity=`1`,J()),Q(),N.value===`mouse`&&(W.x=m.utils.clamp(0,1,j.value/window.innerWidth),W.y=m.utils.clamp(0,1,1-M.value/window.innerHeight)),G.x=m.utils.interpolate(G.x,W.x,.06),G.y=m.utils.interpolate(G.y,W.y,.06),z.uniforms.uMix.value=K.value,z.uniforms.uTime.value+=.01,F.render(I,L)}function $(){V&&=(m.ticker.remove(V),null),H&&=(H.disconnect(),null),window.removeEventListener(`resize`,X),B&&=(B.dispose(),null),z&&=(z.dispose(),null),R&&R.geometry&&(R.geometry.dispose(),R=null),F&&=(F.dispose(),null),I=null,L=null,K.value=0}return a(()=>E.strength,e=>{z&&(z.uniforms.uStrength.value=e)}),a(()=>E.vignette,e=>{z&&(z.uniforms.uVignette.value=e)}),a(()=>E.aberration,e=>{z&&(z.uniforms.uAberration.value=e)}),a(()=>E.scanlineFreq,e=>{z&&(z.uniforms.uScanlineFreq.value=e)}),a(()=>E.scanlineStrength,e=>{z&&(z.uniforms.uScanlineStrength.value=e)}),a(()=>E.scanRollSpeed,e=>{z&&(z.uniforms.uScanRollSpeed.value=e)}),a(()=>E.barrel,e=>{z&&(z.uniforms.uBarrel.value=e)}),a(()=>E.parallax,e=>{z&&(z.uniforms.uParallax.value=e)}),a(()=>E.holeRadius,e=>{z&&(z.uniforms.uHoleRadius.value=e)}),a(()=>E.holeSoftness,e=>{z&&(z.uniforms.uHoleSoftness.value=e)}),a(()=>E.bgColor,e=>{z&&z.uniforms.uBgColor.value.set(e)}),a(P,e=>{e?s(()=>Y()):$()}),r(()=>{P.value&&s(()=>Y())}),ee(()=>{$()}),(r,ee)=>(e(),i(l,{to:`body`},[f(`div`,{ref_key:`rootRef`,ref:D,class:t([`hologram`,{"hologram--above-modal":h.aboveModal}]),style:n(h.zIndex===null?null:{zIndex:h.zIndex})},[h.playbackId?(e(),u(`video`,{key:0,ref_key:`videoRef`,ref:k,crossorigin:`anonymous`,autoplay:``,loop:``,muted:``,playsinline:``,class:`hologram__source`},null,512)):te(``,!0),o(f(`canvas`,{ref_key:`canvasRef`,ref:O,class:`hologram__canvas`},null,512),[[ne,P.value]])],6)]))}},[[`__scopeId`,`data-v-096f3bee`]]);export{E as t};