// Copied from templates/2d-stickmen-in-3d/lib/look.js and extended for this style: whip blur (mb), dark wipe, fade, bottom fade to black, and a 2D HUD canvas (captions, rain, confetti) drawn on top.
// Toon-world look: flat-lit 3D world in display-space colours, crisp sun / navy shade split, screen-space ink lines, depth blur, 2D people composited with depth.
// One pass writes colour + info (view normal xy, part id, depth); then: ink lines -> people and glows on top (depth-tested) -> depth blur -> grade.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false; // colours are painted, not lit physically: what a texture says is what you see
export { THREE };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, ramp = (t, a, b) => ease((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const hex = (h) => new THREE.Color(h);

// shared uniforms: every toon material reads the same light
export const U = {
  uSun: { value: hex('#ffffff') }, uShade: { value: hex('#5a5f8c') }, uHaze: { value: hex('#e8d9c0') }, uHazeD: { value: 2500 }, uHazeMax: { value: .5 },
  uPt: { value: [V(0, -99, 0), V(0, -99, 0)] }, uPc: { value: [hex('#000'), hex('#000')] }, uPr: { value: [1, 1] }, uGrunge: { value: null }, uTime: { value: 0 },
};
const INFO = 'layout(location = 1) out highp vec4 gInfo;\n';

// toon material. map: painted texture; grunge: strength of the painted patches laid over every face in object space; ink: 0 = no lines; tri: object-space texture scale for `map`
export function toon(o = {}) {
  const { map = null, color = '#ffffff', grunge = 0, gscale = .45, ink = 1, vc = true, flat = true, side = THREE.FrontSide, alphaTest = 0, soft = 0, unlit = 0, tri = 0, tri2 = 1, perInst = false, cut = 0, fog = 1 } = o;
  const m = new THREE.MeshLambertMaterial({ map: tri ? null : map, color, vertexColors: vc, flatShading: flat, side, alphaTest });
  m.userData = { uC: { value: cut } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uTri: { value: tri ? map : null } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute float aId; varying float vId; varying vec3 vObj, vObjN, vWp; varying float vVd;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj=position; vObjN=normal; vId=aId;' + (perInst ? '\n#ifdef USE_INSTANCING\n vId=fract(aId+float(gl_InstanceID)*.6180339); vObj+=float(gl_InstanceID%17)*vec3(1.7,.6,2.3);\n#endif' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wp4=instanceMatrix*wp4;\n#endif\n vWp=(modelMatrix*wp4).xyz; vVd=-mvPosition.z;`);
    sh.fragmentShader = INFO + sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uSun,uShade,uHaze; uniform float uHazeD,uHazeMax,uTime; uniform vec3 uPt[2],uPc[2]; uniform float uPr[2]; uniform sampler2D uGrunge${tri ? ',uTri' : ''};
      varying float vId,vVd; varying vec3 vObj,vObjN,vWp;
      vec2 domUv(vec3 p){vec3 a=abs(vObjN); return a.x>a.y&&a.x>a.z?p.zy:a.y>a.z?p.xz:p.xy;}`)
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
      ${tri ? `diffuseColor.rgb*=texture2D(uTri,domUv(vObj)*${tri.toFixed(5)}).rgb*${tri2.toFixed(2)};` : ''}
      ${grunge ? `vec3 gg=texture2D(uGrunge,domUv(vObj)*${gscale.toFixed(3)}).rgb; diffuseColor.rgb*=1.+(gg-.5)*${(2 * grunge).toFixed(3)};` : ''}
      vec3 alb=diffuseColor.rgb; diffuseColor.rgb=vec3(1.);`)
      .replace('#include <opaque_fragment>', `
      vec3 nW=normalize((vec4(normal,0.)*viewMatrix).xyz); float L=reflectedLight.directDiffuse.g;
      float k=${soft ? 'smoothstep(.0,.75,L)' : 'smoothstep(.10,.26,L)'}; float up=nW.y*.5+.5;
      vec3 sh3=uShade*mix(.62,1.12,up)*(1.+.14*nW.z-.08*nW.x); vec3 lit=mix(sh3,uSun*mix(.80,1.04,smoothstep(.2,.95,L)),k);
      ${unlit ? `lit=mix(lit,vec3(1.),${unlit.toFixed(2)});` : ''}
      vec3 c=alb*lit;
      for(int i=0;i<2;i++){ vec3 d=uPt[i]-vWp; float q=length(d)/uPr[i]; float f=max(0.,1.-q); f=f*f*(.35+.65*max(0.,dot(nW,normalize(d)))); c+=(alb*.8+.12)*uPc[i]*smoothstep(0.,.5,f)*.9; }
      c=mix(c,uHaze,uHazeMax*${fog.toFixed(2)}*(1.-exp(-vVd/uHazeD)));
      gl_FragColor=vec4(c,diffuseColor.a); vec3 nv=normalize(normal); gInfo=vec4(nv.xy,${ink === 2 ? 'fract(vId)*.9+2.05' : ink ? 'fract(vId)*.9+.05' : '-1.'},vVd);`)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => JSON.stringify([grunge, gscale, ink, soft, unlit, tri, tri2, perInst, !!map, fog]);
  return m;
}
export function addId(g, id = Math.random()) { const n = g.attributes.position.count; if (!g.attributes.aId) g.setAttribute('aId', new THREE.BufferAttribute(new Float32Array(n).fill(id), 1)); if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; }

// sky dome: 4-stop gradient by elevation + painted clouds placed by azimuth / elevation (radians)
export class Sky {
  constructor(cloudTex) {
    this.u = { top: { value: hex('#1c63c9') }, mid: { value: hex('#4f9bee') }, low: { value: hex('#bcdcf6') }, hor: { value: hex('#f6ead4') }, e: { value: new THREE.Vector4(0, .07, .22, .75) }, cl: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -9, .1, 1)) }, ctex: { value: cloudTex }, ctint: { value: hex('#ffffff') } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){d=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww;}',
      fragmentShader: INFO + `varying vec3 d; uniform vec3 top,mid,low,hor,ctint; uniform vec4 e; uniform vec4 cl[4]; uniform sampler2D ctex;
      void main(){ vec3 n=normalize(d); float h=asin(clamp(n.y,-1.,1.)); vec3 c=mix(hor,low,smoothstep(e.x,e.y,h)); c=mix(c,mid,smoothstep(e.y,e.z,h)); c=mix(c,top,smoothstep(e.z,e.w,h));
      float az=atan(n.x,-n.z); for(int i=0;i<4;i++){ float da=mod(az-cl[i].x+3.14159,6.28318)-3.14159; vec2 q=vec2(da*cos(h),h-cl[i].y)/cl[i].z; q.y*=2.; q=q+.5; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=textureLod(ctex,vec2((clamp(q.x,.01,.99)+mod(cl[i].w,4.))*.25,clamp(q.y,.02,.98)),1.); c=mix(c,t.rgb*ctint,t.a);} }
      gl_FragColor=vec4(c,1.); gInfo=vec4(0.,0.,-1.,6000.);}` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10;
  }
  set(s) { for (const k of ['top', 'mid', 'low', 'hor']) this.u[k].value.set(s[k]); this.u.e.value.set(...(s.e ?? [0, .07, .22, .75])); this.u.ctint.value.set(s.ctint ?? '#ffffff'); this.u.cl.value.forEach((v, i) => v.set(...(s.clouds?.[i] ?? [0, -9, .1, 0]))); }
}

const FS = 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}';
export class Stage {
  constructor(w, h) {
    this.w = w; this.h = h; const r = this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(w, h); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; document.body.appendChild(r.domElement);
    this.scene = new THREE.Scene(); this.over = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(40, w / h, .05, 9000);
    this.sun = new THREE.DirectionalLight(0xffffff, Math.PI); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096); this.scene.add(this.sun, this.sun.target);
    const o = { type: THREE.HalfFloatType, count: 2, samples: 4, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.rt = new THREE.WebGLRenderTarget(w, h, o); this.rt2 = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: false });
    const one = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.a = new THREE.WebGLRenderTarget(w, h, one); this.b = new THREE.WebGLRenderTarget(w, h, one);
    const px = new THREE.Vector2(1 / w, 1 / h), S = h / 1920, R = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
    this.over.userData.info = { value: this.rt.textures[1] };
    this.ink = this.pass({ col: { value: this.rt.textures[0] }, inf: { value: this.rt.textures[1] }, pc: { value: this.rt2.textures[0] }, pd: { value: this.rt2.textures[1] }, px: { value: px }, wd: { value: 1.5 * S }, inkc: { value: hex('#0d0714') }, fade: { value: 45 }, focus: { value: 10 }, ap: { value: 0 }, mx: { value: 14 * S }, inkA: { value: 1 } },
      `uniform sampler2D col,inf,pc,pd; uniform vec2 px; uniform float wd,fade,focus,ap,mx,inkA; uniform vec3 inkc;
      void main(){ vec4 c=texture2D(col,u), i0=texture2D(inf,u);
      for(int j=1;j<5;j++){ if(!(c.r+c.g+c.b<1e4)||!(min(c.r,min(c.g,c.b))>-.5)||!(i0.w<9e4)||isnan(c.r)||isnan(c.g)||isnan(c.b)||isnan(i0.w)||isinf(i0.w)){ vec2 o=u+px*float(j)*vec2(1.,-1.); c=texture2D(col,o); i0=texture2D(inf,o); } } c=clamp(c,0.,8.); float e=0.; float nearest=i0.w, sm=i0.z;
      ${R.map(([x, y], i) => `{vec4 s=texture2D(inf,u+vec2(${x.toFixed(3)},${y.toFixed(3)})*px*wd); float any=step(0.,max(s.z,i0.z)); float both=step(0.,min(s.z,i0.z)); float dm=min(s.w,i0.w); if(s.w<nearest-.05){sm=s.z;} nearest=min(nearest,s.w);
        float dd=abs(s.w-i0.w)/dm; float eId=both*smoothstep(.015,.05,abs(s.z-i0.z)); float eN=both*smoothstep(.25,.6,length(s.xy-i0.xy)); float eD=any*smoothstep(.05,.14,dd);
        e+=max(max(eId,eN*.9),eD);}`).join('\n')}
      if(isnan(e)) e=0.; e=smoothstep(.9,3.2,e); float f=exp(-nearest/fade); if(sm>1.5){ e*=.75*smoothstep(13.,4.,nearest)*inkA; } else e*=mix(.34*exp(-nearest/140.),1.,f)*inkA; vec3 k=mix(c.rgb,mix(c.rgb*.16,inkc,.6),e);
      vec4 p=texture2D(pc,u), q=texture2D(pd,u); k=k*(1.-p.a)+p.rgb; float d=i0.w; if(q.a>.5) d=q.r/q.a; if(!(d>.02)) d=6000.;
      float coc=clamp((1./focus-1./d)*ap,-1.,1.)*mx; if(isnan(coc)) coc=0.; if(isnan(k.r+k.g+k.b)) k=c.rgb; gl_FragColor=vec4(k,coc);} `);
    this.dof = this.pass({ t: { value: this.a.texture }, px: { value: px }, mx: { value: 14 * S } }, `uniform sampler2D t; uniform vec2 px; uniform float mx;
      void main(){ vec4 c=texture2D(t,u); vec3 s=c.rgb; float w=1., cc=abs(c.a);
      for(int i=1;i<64;i++){ float r=sqrt(float(i)/64.)*mx, a=float(i)*2.39996; vec4 q=texture2D(t,u+vec2(cos(a),sin(a))*r*px); float qc=abs(q.a); if(q.a>c.a) qc=min(qc,cc*1.6); float k=smoothstep(r-1.,r+.5,qc); s+=q.rgb*k; w+=k; }
      gl_FragColor=vec4(s/w,1.);} `);
    this.grade = this.pass({ t: { value: this.b.texture }, px: { value: px }, vig: { value: .55 }, sat: { value: 1.08 }, con: { value: 1.04 }, lift: { value: 0 }, tint: { value: hex('#ffffff') }, flash: { value: 0 }, sharp: { value: .35 }, mb: { value: new THREE.Vector2(0, 0) }, wipe: { value: -9 }, wdir: { value: 1 }, black: { value: 0 }, bot: { value: 1 }, top: { value: 0 } }, `uniform sampler2D t; uniform vec2 px,mb; uniform float vig,sat,con,lift,flash,sharp,wipe,wdir,black,bot,top; uniform vec3 tint;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);}
      void main(){ vec3 c=texture2D(t,u).rgb; if(length(mb)>.5){ c=vec3(0.); for(int i=0;i<24;i++){ c+=texture2D(t,u+mb*px*(float(i)/23.-.5)).rgb; } c/=24.; } vec3 bl=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25; c+=(c-bl)*sharp;
      c*=tint; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat); c=(c-.42)*con+.42; c=mix(c,vec3(.92,.90,.95),lift);
      vec2 d=(u-.5)*vec2(1.,1.06); float v=1.-vig*smoothstep(.30,.86,length(d)); c*=mix(vec3(v),vec3(1.),pow(v,1.6)*.0); c+=flash; float wx=wdir>0.?u.x:1.-u.x; c=mix(c,vec3(.012,.012,.02),smoothstep(wipe+.10,wipe-.10,1.-wx)); c*=1.-bot*.95*smoothstep(.20,.015,u.y); c*=1.-top*smoothstep(.86,1.,u.y); c*=1.-black; c+=(h(gl_FragCoord.xy)-.5)/200.; gl_FragColor=vec4(c,1.);} `);
    this.hud = document.createElement('canvas'); this.hud.width = w; this.hud.height = h; this.hg = this.hud.getContext('2d'); this.hudT = new THREE.CanvasTexture(this.hud); this.hudT.colorSpace = THREE.NoColorSpace; this.hudT.premultiplyAlpha = true;
    this.hudM = new THREE.ShaderMaterial({ uniforms: { t: { value: this.hudT } }, vertexShader: FS, fragmentShader: 'varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor=texture2D(t,u); }', transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
  }
  pass(uniforms, frag) { return new THREE.ShaderMaterial({ uniforms, vertexShader: FS, fragmentShader: 'varying vec2 u;\n' + frag, depthTest: false, depthWrite: false }); }
  run(m, rt) { this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.qc); }
  // light from `dir` (towards the sun), shadow box of half-size `rad` around `at`
  light(dir, at, rad) { const s = this.sun, d = V(...dir).normalize(), c = s.shadow.camera; s.target.position.copy(at); s.position.copy(at).addScaledVector(d, rad * 2 + 30); c.left = c.bottom = -rad; c.right = c.top = rad; c.near = 1; c.far = rad * 4 + 80; s.shadow.bias = -.0004; s.shadow.normalBias = rad / 4096 * 3; c.updateProjectionMatrix(); s.target.updateMatrixWorld(); }
  render() {
    const r = this.r; r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.camera); r.setRenderTarget(this.rt2); r.clear(); r.render(this.over, this.camera);
    this.run(this.ink, this.a); this.run(this.dof, this.b); this.run(this.grade, null); if (this.hudOn) { this.hudT.needsUpdate = true; r.autoClear = false; this.run(this.hudM, null); r.autoClear = true; }
  }
}

// something drawn over the world but hidden by nearer 3D things: people cards and glows
export function cardMat(info, map, { add = 0, bias = 0 } = {}) {
  return new THREE.ShaderMaterial({ uniforms: { map: { value: map }, inf: info, op: { value: 1 }, bias: { value: bias }, col: { value: hex('#ffffff') } }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 u; varying float d; void main(){u=uv; vec4 p=modelViewMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p;}',
    fragmentShader: INFO + `varying vec2 u; varying float d; uniform sampler2D map,inf; uniform float op,bias; uniform vec3 col;
    void main(){ float D=texelFetch(inf,ivec2(gl_FragCoord.xy),0).w; float vis=1.-smoothstep(-.02,.03,d-bias-D); vec4 t=texture2D(map,u); float a=t.a*op*vis; gl_FragColor=vec4(t.rgb*col*op*vis,${add ? '0.' : 'a'}); gInfo=${add ? 'vec4(0.)' : 'vec4(d*a,0.,0.,a)'}; }` });
}
