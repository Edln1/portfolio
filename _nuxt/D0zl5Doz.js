import{B as e,Bt as t,Ht as n,L as r,R as ee,et as i,f as a,j as o,l as te,p as s,pt as c}from"./w3mIimqB.js";import{p as ne}from"./DAoXhKe6.js";import{t as re}from"./C8jYDu1U.js";import{a as ie,o as ae,s as oe}from"./DS3z09WF.js";import{t as l}from"./DWxn8li7.js";import{t as se}from"./DBzICErp.js";import{G as ce,H as le,L as ue,U as de,V as fe,W as pe,Y as me,f as he,n as u,q as ge}from"#entry";import{At as _e,Et as d,G as ve,I as ye,L as be,_t as xe,d as Se,gt as Ce,it as we,n as Te,nt as Ee}from"./CxsLJDnj.js";var De=`uniform vec2 uResolution;
uniform vec2 uTextureResolution;

varying vec2 vUv;

vec2 resizeUvCover(vec2 uv, vec2 size, vec2 resolution) {
    vec2 ratio = vec2(
        min((resolution.x / resolution.y) / (size.x / size.y), 1.0),
        min((resolution.y / resolution.x) / (size.y / size.x), 1.0)
    );

    return vec2(
        uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
        uv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );
}

void main() {
  vUv = resizeUvCover(uv, uTextureResolution, uResolution);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,Oe=`precision highp float;
uniform float uTime;
uniform sampler2D uTexture;
uniform vec2 uMouse;
uniform float uStrength;

// Click-pulse uniforms — drive a transient psychedelic burst on click,
// matching the look of the homepage hero play-button click. All effects
// are gated by uClickPulse so they cost nothing while it sits at 0.
uniform float uClickPulse;     // 0..1, animated 0 -> 1 -> 0 over ~0.6s
uniform float uClickAmplify;   // multiplier on the burst intensity
uniform float uClickScanline;  // scanline-glitch UV displacement
uniform float uNoiseScale;
uniform float uDisplacement;
uniform float uAberration;
uniform float uHueShift;

varying vec2 vUv;

const float radius = 0.95;

// --- noise (matches showreel morph shader) -------------------------------
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise2D(p);
    p *= 2.0;
    amp *= 0.5;
  }
  return v;
}

// Hue rotation in RGB
vec3 hueShift(vec3 col, float angle) {
  const vec3 k = vec3(0.57735, 0.57735, 0.57735); // 1/sqrt(3)
  float c = cos(angle);
  float s = sin(angle);
  return col * c + cross(k, col) * s + k * dot(k, col) * (1.0 - c);
}

vec2 bulge(vec2 uv, vec2 center, float strength) {
  uv -= center;

  float dist = length(uv) / radius;
  float distPow = pow(dist, 2.0);

  // Interpolate between no bulge (1.0) and full bulge (strength)
  float bulgeAmount = mix(1.0, 1.0 / (1.0 + distPow), strength);
  uv *= bulgeAmount;

  uv += center;

  return uv;
}

void main() {
  // The uStrength uniform now directly controls the mix factor in the bulge function.
  // A value of 0 means no bulge, and 1 means full bulge.
  vec2 bulgeUV = bulge(vUv, uMouse, uStrength);

  // Fast path — when there's no click pulse in flight, fall back to the
  // original cheap sample so resting / hovering case studies don't pay
  // for the noise + per-channel sampling. uClickPulse is a uniform so
  // this branch is consistent across the draw call and folds well.
  if (uClickPulse < 0.001) {
    vec4 tex = texture2D(uTexture, bulgeUV);
    gl_FragColor = vec4(tex.rgb, tex.a);
    return;
  }

  float effect = uClickPulse * uClickAmplify;

  // --- domain-warped flow field (only contributes during the pulse) ----
  vec2 q = vec2(
    fbm(bulgeUV * uNoiseScale + vec2( uTime * 0.15,  uTime * 0.10)),
    fbm(bulgeUV * uNoiseScale + vec2(-uTime * 0.12,  uTime * 0.18) + 5.0)
  );
  vec2 r = vec2(
    fbm(bulgeUV * uNoiseScale + 4.0 * q + vec2(uTime * 0.20, 0.0)),
    fbm(bulgeUV * uNoiseScale + 4.0 * q + vec2(0.0, uTime * 0.25) + 8.0)
  );
  vec2 flow = (r - 0.5) * uDisplacement * effect;

  // Scanline-style glitch — fast sinusoidal x-offset that tears the
  // image into horizontal slices. Burst-only.
  float scanline = sin(bulgeUV.y * 90.0 + uTime * 18.0) * uClickPulse * uClickScanline;
  vec2 glitch = vec2(scanline, 0.0);

  vec2 finalUV = bulgeUV + flow + glitch;

  // Chromatic aberration radiating from the centre during the pulse.
  vec2 aber = (bulgeUV - 0.5) * uAberration * effect;

  vec3 col;
  col.r = texture2D(uTexture, finalUV + aber).r;
  col.g = texture2D(uTexture, finalUV).g;
  col.b = texture2D(uTexture, finalUV - aber).b;

  // Hue spin during the pulse — sustained for the burst duration.
  col = hueShift(col, effect * uHueShift);

  // Preserve original alpha (matches the original shader behaviour).
  float a = texture2D(uTexture, finalUV).a;

  gl_FragColor = vec4(col, a);
}
`,f={amplify:1.5,scanline:.003,noiseScale:2.2,displacement:.15,aberration:.05,hueShift:.25,rise:.08,fall:.55},p=c(f.amplify),m=c(f.scanline),h=c(f.noiseScale),g=c(f.displacement),ke=c(f.aberration),Ae=c(f.hueShift),je=c(f.rise),_=c(f.fall),v=c(!1),y=c(1),b=new Set;function x(e){return b.add(e),()=>b.delete(e)}function S(){b.forEach(e=>e())}function C(){p.value=f.amplify,m.value=f.scanline,h.value=f.noiseScale,g.value=f.displacement,ke.value=f.aberration,Ae.value=f.hueShift,je.value=f.rise,_.value=f.fall,v.value=!1,y.value=1}function Me(){return{amplify:p,scanline:m,noiseScale:h,displacement:g,aberration:ke,hueShift:Ae,rise:je,fall:_,forceOn:v,forceLevel:y,registerTrigger:x,firePulseAll:S,reset:C,DEFAULTS:f}}var w=new Map;function Ne(e){if(!e||typeof window>`u`||!window.createImageBitmap)return null;if(!w.has(e)){let t=e+(e.includes(`?`)?`&`:`?`)+`bulge`,n=fetch(t,{mode:`cors`}).then(e=>{if(!e.ok)throw Error(`bulge image `+e.status);return e.blob()}).then(e=>createImageBitmap(e,{imageOrientation:`flipY`})).catch(t=>{throw w.delete(e),t});w.set(e,n)}return w.get(e)}var Pe=[`role`,`aria-label`],T=u({__name:`BulgeImage`,props:{src:{type:String,required:!0},isVisible:{type:Boolean,default:!1},cursor:{type:Boolean,default:!0},strength:{type:Number,default:.7},initOnHover:{type:Boolean,default:!1},alt:{type:String,default:``},eager:{type:Boolean,default:!1},video:{type:Object,default:null},managed:{type:Boolean,default:!1}},setup(u,{expose:f}){let{pointerType:p,x:m,y:h}=oe(),g=ae(`(max-width: 768px)`),{currentTransitionImage:ke}=me(),{scrollSmoother:Ae,disableScroll:je}=re(),_=ne(),v=c(!1),y=c(!1),b=c(null),x=u,S=te(()=>!!x.video?.card&&!x.eager),C=c(!1),w=te(()=>S.value&&!C.value?x.video.posterSmall:x.src),T=c(null),E=null,D=null,Fe=!1,O=!1,k=null,A=!1,Ie=!1,j=!x.managed;function M(){!S.value||E||A||!T.value||(Ie=le(),!Ie&&(E=fe({src:x.video.card,poster:x.video.posterSmall}),T.value.appendChild(E),N=ce(E,T.value),ge(E,x.video),D=new IntersectionObserver(([e])=>{Fe=!!e?.isIntersecting,P()},{threshold:.01}),I.value&&D.observe(I.value),document.addEventListener(`visibilitychange`,P)))}let N=null;function P(){!E||A||(document.visibilityState===`visible`&&(Re||Fe&&j&&!O)?E.paused&&pe(E):E.paused||E.pause())}function F(e,t){let n=T.value;n&&(n.style.transition=t?`opacity ${t}s ease`:`none`,n.style.opacity=String(e))}function Le(e){if(!S.value)return;let t=e?.detail?.fade||0;O=!0,clearTimeout(k),C.value=!0,F(0,t),k=setTimeout(P,t*1e3)}let Re=!1;function ze(e){S.value&&(Re=!!e?.detail?.on,Re&&M(),P())}function Be(e){if(!S.value)return;let t=Math.min(1,Math.max(0,Number(e?.detail?.mix)||0)),n=Number(e?.detail?.fade)||0;O=!1,clearTimeout(k);let r=t<.999;r||!n?C.value!==r&&(C.value=r):k=setTimeout(()=>{O||(C.value=!1)},n*1e3+50),F(t,n),P()}function Ve(e){if(!S.value||!O)return;if(O=!1,clearTimeout(k),P(),e?.detail?.instant&&E&&E.readyState>=2){F(1,0),C.value=!1;return}let t=()=>{O||(F(1,.6),k=setTimeout(()=>{O||(C.value=!1)},650))};!E||!E.paused&&E.readyState>=3?t():E.addEventListener(`playing`,t,{once:!0})}function He(e){if(!S.value)return;let t=e?.detail?.level||`off`;j=t===`on`,t!==`off`&&M(),P()}function Ue(){clearTimeout(k),N?.(),N=null,D?.disconnect(),D=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,P),E&&!A&&de(E),E=null}let I=c(null),L=c(null),R,z,B,V,H,U=new d(.5,.5),W=new d(.5,.5),G=c(0),K={x:0,y:0},We=null,q={value:0},J={inDuration:.65,inEase:`sine.out`,outDuration:.8,outEase:`sine.inOut`,maxStrength:x.strength,followRate:6},Ge=0,Y=Me(),X=c(x.eager);if(!x.eager){let{stop:e}=ie(I,([t])=>{t?.isIntersecting&&(X.value=!0,e(),x.managed||o(M),!g.value&&!S.value&&Ne(x.src)?.catch(()=>{}))},{rootMargin:`800px 0px`})}let Ke=c(!1),Z=null,Q=te(()=>X.value&&!g.value&&p.value!==`touch`&&p.value!==`pen`&&(!x.initOnHover||Ke.value));function qe(){tt(),it(),st(),l.ticker.add(ot)}function Je(){if(y.value=!1,ct(),at(),l.ticker.remove(ot),R){R.dispose();try{R.forceContextLoss()}catch{}R=null}H&&=(H.uniforms.uTexture.value&&H.uniforms.uTexture.value.dispose(),H.dispose(),null),V&&V.geometry&&V.geometry.dispose(),z&&=(z.clear(),null)}i(Q,e=>{e?o(()=>{qe()}):Je()}),r(()=>{o(()=>{X.value&&!x.managed&&M(),Q.value&&qe()})}),ee(()=>{Z&&clearTimeout(Z),Je(),Ue()}),i(()=>Y.amplify.value,e=>{H&&(H.uniforms.uClickAmplify.value=e)}),i(()=>Y.scanline.value,e=>{H&&(H.uniforms.uClickScanline.value=e)}),i(()=>Y.noiseScale.value,e=>{H&&(H.uniforms.uNoiseScale.value=e)}),i(()=>Y.displacement.value,e=>{H&&(H.uniforms.uDisplacement.value=e)}),i(()=>Y.aberration.value,e=>{H&&(H.uniforms.uAberration.value=e)}),i(()=>Y.hueShift.value,e=>{H&&(H.uniforms.uHueShift.value=e)});let Ye=null;r(()=>{Ye=Y.registerTrigger(Qe)}),ee(()=>{Ye&&Ye()});let Xe=e=>{if(x.initOnHover&&(Z&&=(clearTimeout(Z),null),Ke.value=!0),!Q.value||(v.value=!0,K.x=e?.clientX??m.value,K.y=e?.clientY??h.value,G.value<.02&&W.set(.5,.5),p.value===`touch`||p.value===`pen`||!x.cursor))return;let t=I.value.getBoundingClientRect(),n=m.value-t.left,r=h.value-t.top;l.set(b.value,{x:n+16,y:r+16}),l.to(b.value,{scale:1,duration:.3,ease:`power3.out`})},Ze=()=>{x.initOnHover&&(Z&&clearTimeout(Z),Z=setTimeout(()=>{Ke.value=!1,Z=null},J.outDuration*1e3+250)),Q.value&&(U.copy(W),v.value=!1,!(p.value===`touch`||p.value===`pen`||!x.cursor)&&l.to(b.value,{scale:0,duration:.3,ease:`power3.out`}))};function Qe(){l.killTweensOf(q),q.value=0,l.timeline().to(q,{value:1,duration:Y.rise.value,ease:`power3.out`}).to(q,{value:0,duration:Y.fall.value,ease:`power3.in`})}f({handleClick:e=>{if(g.value){_.push(e);return}je();let t=document.querySelector(`.work-transition`),n=1.5;O&&Ve(),j||He({detail:{level:`on`}});let r=l.timeline();x.cursor&&b.value&&r.to(b.value,{scale:0,duration:.5,ease:`power4.inOut`}),r.to(G,{value:0,duration:n,ease:`power4.inOut`},x.cursor&&b.value?`<`:void 0).to(I.value,{borderRadius:0,duration:n,ease:`power4.inOut`},`<`).add(()=>{he.fit(I.value,t,{absolute:!0,duration:n,ease:`power4.inOut`,onUpdate:()=>{$()}})},`<`).add(()=>{let e=x.video?.slug;S.value&&E&&E.readyState>=2&&e?(A=!0,D?.disconnect(),N?.(),N=null,ue(e,E),E=null):ke.value=S.value?x.video.poster:x.src}).add(()=>{Ae.value.scrollTo(0,{immediate:!0,lock:!0,force:!0}),_.push(e)},`+=0.2`)}});let $e=0;function et(e){let t=e?.detail?.duration||J.outDuration;v.value?($e=t,Ze()):G.value>.001&&l.to(G,{value:0,duration:t,ease:J.outEase,overwrite:!0})}i([v,y],([e,t])=>{let n=e&&t,r=$e||J.outDuration;$e=0,l.to(G,{value:n?J.maxStrength:0,duration:n?J.inDuration:r,ease:n?J.inEase:J.outEase,overwrite:!0})});function tt(){z=new Ce,B=new Ee(-1,1,1,-1,0,1),R=new Te({canvas:L.value,alpha:!0}),R.setPixelRatio(Math.min(window.devicePixelRatio,2)),$();let e=new we(2,2);y.value=!1,M();let t=S.value&&!!E;if((t?null:Ne(w.value))?.then(e=>{if(!R||!H)return;let t=new Se(e);t.minFilter=be,t.magFilter=ye,t.anisotropy=R.capabilities.getMaxAnisotropy(),t.needsUpdate=!0,H.uniforms.uTexture.value=t,H.uniforms.uTextureResolution.value.set(e.width,e.height),z&&B&&R.render(z,B),y.value=!0}).catch(()=>{}),H=new xe({uniforms:{uTime:{value:0},uTexture:{value:null},uTextureResolution:{value:new d(0,0)},uResolution:{value:new d(I.value?.clientWidth||0,I.value?.clientHeight||0)},uMouse:{value:W},uStrength:{value:0},uRadius:{value:.6},uClickPulse:{value:0},uClickAmplify:{value:Y.amplify.value},uClickScanline:{value:Y.scanline.value},uNoiseScale:{value:Y.noiseScale.value},uDisplacement:{value:Y.displacement.value},uAberration:{value:Y.aberration.value},uHueShift:{value:Y.hueShift.value}},vertexShader:De,fragmentShader:Oe,transparent:!0}),V=new ve(e,H),z.add(V),$(),t){let e=E;L.value&&(L.value.style.visibility=`hidden`);let t=()=>{if(!R||!H||!e||E!==e)return;let t=new _e(e);t.minFilter=ye,t.magFilter=ye,t.generateMipmaps=!1,H.uniforms.uTexture.value=t,H.uniforms.uTextureResolution.value.set(e.videoWidth,e.videoHeight),y.value=!0};e&&e.readyState>=2?t():e?.addEventListener(`loadeddata`,t,{once:!0})}}function $(){if(R&&H){let e=I.value.clientWidth,t=I.value.clientHeight;R.setSize(e,t,!1),H.uniforms.uResolution.value.set(e,t)}}function nt(e){if(!I.value||!Q.value)return;let t=I.value.getBoundingClientRect();K.x=e?.clientX??m.value,K.y=e?.clientY??h.value;let n=m.value-t.left,r=h.value-t.top;x.cursor&&b.value&&l.to(b.value,{x:n+16,y:r+16,duration:.5,ease:`power2.out`,overwrite:`auto`}),U.x=l.utils.clamp(0,1,n/t.width),U.y=l.utils.clamp(0,1,1-r/t.height)}function rt(){if(!v.value||!I.value)return;let e=I.value.getBoundingClientRect(),t=K.x-e.left,n=K.y-e.top;if(t<-2||n<-2||t>e.width+2||n>e.height+2){Ze();return}x.cursor&&b.value&&l.to(b.value,{x:t+16,y:n+16,duration:.3,ease:`power2.out`,overwrite:`auto`}),U.x=l.utils.clamp(0,1,t/e.width),U.y=l.utils.clamp(0,1,1-n/e.height)}function it(){I.value&&(We=se.create({trigger:I.value,start:`top bottom`,end:`bottom top`,onUpdate:()=>{rt()}}))}function at(){We&&=(We.kill(),null)}function ot(){let e=v.value||G.value>.001||q.value>.001||Y.forceOn.value;if(R&&z&&B&&H&&e){let e=performance.now(),t=Ge?Math.min((e-Ge)/1e3,.05):1/60;Ge=e;let n=1-Math.exp(-t*J.followRate);W.x+=(U.x-W.x)*n,W.y+=(U.y-W.y)*n,H.uniforms.uStrength.value=G.value,I.value&&(I.value.dataset.warp=G.value.toFixed(3)),H.uniforms.uClickPulse.value=Y.forceOn.value?Y.forceLevel.value:q.value,H.uniforms.uTime.value+=.01,R.render(z,B)}if(S.value&&L.value){let t=e&&y.value?`inherit`:`hidden`;L.value.style.visibility!==t&&(L.value.style.visibility=t)}}function st(){window.addEventListener(`resize`,$,!1)}function ct(){window.removeEventListener(`resize`,$,!1)}return(r,ee)=>(e(),s(`div`,{ref_key:`rootEl`,ref:I,class:`bulge-image-scene`,style:n(X.value?{backgroundImage:`url(${w.value})`}:{}),role:u.alt?`img`:void 0,"aria-label":u.alt||void 0,onMouseenter:Xe,onMouseleave:Ze,onBulgeRelease:et,onShowcaseHold:Le,onShowcasePlay:Ve,onShowcaseFocus:He,onShowcasePrime:ze,onShowcaseMix:Be,onMousemove:nt,onTouchmove:nt},[S.value?(e(),s(`div`,{key:0,ref_key:`videoSlot`,ref:T,class:`bulge-image-scene__video`,"aria-hidden":`true`},null,512)):a(``,!0),Q.value?(e(),s(`canvas`,{key:1,ref_key:`canvasEl`,ref:L,class:t({"is-ready":y.value})},null,2)):a(``,!0),Q.value&&u.cursor?(e(),s(`div`,{key:2,ref_key:`cursorRef`,ref:b,class:`cursor`},` Open `,512)):a(``,!0)],44,Pe))}},[[`__scopeId`,`data-v-6869fcda`]]);export{T as t};