/*
 * The fabric. One length of cloth, simulated on the GPU, that wraps the real bottle photographs.
 * Each fragrance is a different material; between two fragrances the cloth opens up and sweeps the frame.
 * No libraries, no textures except the bottle cut-outs.
 */
import type { WorldId } from "@/lib/worlds";

export type Fabric = {
  dark: number[];
  mid: number[];
  hi: number[];
  spec: number; // gloss of the softbox reflection
  rim: number; // velvet glow on the turning edges
  sheer: number; // 0 opaque → 1 organza
  spark: number; // metallic thread
  folds: number; // pleats across the width
  depth: number; // how deep the folds are
  width: number;
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export const FABRICS: Record<WorldId, Fabric> = {
  creme: { dark: hex("#c9587f"), mid: hex("#f3a9c1"), hi: hex("#fff3f5"), spec: 1, rim: 0.1, sheer: 0, spark: 0, folds: 5.2, depth: 0.22, width: 0.5 },
  stars: { dark: hex("#b98238"), mid: hex("#ecc98c"), hi: hex("#fffaf0"), spec: 0.75, rim: 0.35, sheer: 0.55, spark: 1, folds: 10, depth: 0.17, width: 0.56 },
  sea: { dark: hex("#1d93a8"), mid: hex("#86dbe4"), hi: hex("#f6ffff"), spec: 1.1, rim: 0.2, sheer: 0.45, spark: 0, folds: 5.5, depth: 0.25, width: 0.55 },
  noel: { dark: hex("#4a0510"), mid: hex("#a81226"), hi: hex("#ff8d8d"), spec: 0.12, rim: 0.85, sheer: 0, spark: 0, folds: 6, depth: 0.24, width: 0.5 },
};

/** a fabric dyed in the season's accent colour (chosen in the dashboard) */
export function dyed(accent: string): Fabric {
  const c = /^#[0-9a-f]{6}$/i.test(accent) ? hex(accent) : hex("#c9587f");
  return { ...FABRICS.creme, dark: c.map((v) => v * 0.5), mid: c.map((v) => v * 0.8 + 0.16), hi: c.map((v) => v * 0.15 + 0.85) };
}

export const mixFabric = (a: Fabric, b: Fabric, t: number): Fabric => {
  const n = (x: number, y: number) => x + (y - x) * t;
  const v = (x: number[], y: number[]) => x.map((k, i) => n(k, y[i]));
  return { dark: v(a.dark, b.dark), mid: v(a.mid, b.mid), hi: v(a.hi, b.hi), spec: n(a.spec, b.spec), rim: n(a.rim, b.rim), sheer: n(a.sheer, b.sheer), spark: n(a.spark, b.spark), folds: n(a.folds, b.folds), depth: n(a.depth, b.depth), width: n(a.width, b.width) };
};

export type BottleDraw = { i: number; x: number; y: number; h: number; rot: number; o: number; top?: boolean };
export type Frame = {
  time: number;
  fabric: Fabric;
  seed: number;
  /* the point on the bottle the cloth is tied around, in half-viewport-heights */
  bx: number;
  by: number;
  radius: number;
  slope: number;
  wrap: number;
  swell: number;
  narrow: number;
  wind: number;
  reveal: number;
  px: number;
  py: number;
  push: number;
  /* opening: one length woven between all the bottles, changing material at each of them */
  weave: { m: number; x0: number; step: number; y: number; slope: number; width: number; fabrics: Fabric[] };
  bottles: BottleDraw[];
};

const VS = `#version 300 es
precision highp float;
in vec2 a;
uniform float uA,uT,uSeed,uR,uSlope,uWrap,uSwell,uN,uWind,uPush,uFolds,uDepth,uW,uM1,uWS,uWW; uniform vec3 uWv; /* x0, step, y */
uniform vec2 uB,uP;
out vec3 vN; out vec3 vT; out vec2 vU; out float vZ; out float vH; out float vX;
const float PI=3.14159265, LOOP=2.7;
float win(float s){ float k=abs(s)/.42; return exp(-k*k*k*k); }
float out0(float x){ return max(0.,uWv.x-uWv.y*.45-x); }
float out1(float x){ return max(0.,x-uWv.x-uWv.y*3.5); }
vec3 weave(float s){
  float x=s*(uA+1.25), c=cos(PI*(x-uWv.x)/uWv.y), l=out0(x), r=out1(x);
  return vec3(x,uWv.z+(x-uWv.x)*uWS+.03*c+.025*sin(x*2.3+uT*.5)-l*(.9+l*2.2)+r*(.3+r*.8),.24*c);
}
vec3 wrapped(float s){
  float w=win(s), g=PI*s/.36, X=uA+1.25;
  float x=uB.x+s*X-uR*LOOP*sin(g)*w*uWrap;
  float y=uB.y+s*uSlope+(.17*sin(s*3.2+uT*.42+uSeed)+.07*sin(s*7.-uT*.55+uSeed*2.))*(1.-w*.8)+.03*sin(g)*w;
  float z=uR*1.35*cos(g)*w*uWrap-(1.-w)*.3+uSwell*.55;
  return vec3(x,y,z);
}
vec3 curve(float s){ return uM1<=0.?wrapped(s):mix(wrapped(s),weave(s),uM1); }
float wid(float s){ float x=s*(uA+1.25); float a=mix(uW*(1.+.22*sin(s*2.6+uSeed+uT*.2)),uN,win(s)*uWrap)+uSwell*1.15;
  return mix(a,uWW*(1.+.12*sin(x*2.1+uT*.3))+out1(x)*.3+out0(x)*.12,uM1); }
vec3 cloth(float s,float v){
  vec3 c=curve(s), t=normalize(curve(s+.01)-curve(s-.01));
  float w=mix(win(s)*uWrap,.86,uM1);
  vec3 up=normalize(vec3(0.,1.,0.)-t*t.y), n=cross(up,t);
  float th=(.75*sin(s*3.4+uT*.33+uSeed)+.3*sin(s*6.5-uT*.4))*(1.-w)*(1.-uSwell*.6);
  vec3 d=up*cos(th)+n*sin(th), m=n*cos(th)-up*sin(th);
  float W=wid(s);
  float q=v*uFolds+1.1*sin(s*3.1+uT*.45+uSeed)+s*2.4;
  float f=sin(q)*.5+.26*sin(q*2.13+s*5.-uT*.6)+.42*sin(v*uFolds*.46-s*7.+uT*.7)+.12*sin(q*4.7+s*9.);
  vec3 p=c+d*v*W+m*f*uDepth*W*(1.+uWind*.7)*(1.-.35*w);
  /* the hand in the cloth */
  vec2 e=p.xy-uP; float r=length(e);
  float b=exp(-r*r*7.)*uPush;
  p+=m*b*.3+vec3(e*b*.35,b*.12);
  p+=m*.05*sin(r*15.-uT*7.)*exp(-r*2.6)*uPush;
  return p;
}
void main(){
  float s=a.x*2.-1., v=a.y;
  vec3 p=cloth(s,v), ps=cloth(s+.006,v), pv=cloth(s,v+.02);
  vec3 T=normalize(ps-p), V=normalize(pv-p);
  vN=cross(T,V); vT=V; vU=vec2(s,v); 
  /* in front of the glass only between the two points where the loop turns around its sides */
  float w=win(s), turn=min((uA+1.25)*.36/(LOOP*PI*uR*max(uWrap,.05)),.95);
  vZ=uR*(cos(PI*s/.36)-turn)*w*uWrap-(1.-w)*.3+uSwell*.55; vX=p.x;
  vZ+=uM1*2.; /* woven: the whole length lies over the first bottles, the others are drawn on top of it */
  float q=v*uFolds+1.1*sin(s*3.1+uT*.45+uSeed)+s*2.4;
  vH=sin(q)*.5+.42*sin(v*uFolds*.46-s*7.+uT*.7);
  float k=1./(1.-p.z*.16);
  gl_Position=vec4(p.x*k/uA,p.y*k,-p.z*.2,1.);
}`;

const FS = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vT; in vec2 vU; in float vZ; in float vH; in float vX;
uniform vec3 cD[4],cM[4],cH[4]; uniform vec4 cX[4]; uniform vec2 uCol; uniform float uSide,uT,uReveal,uA,uSwell;
out vec4 o;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  /* two passes: the part behind the glass, then the part in front of it */
  if((uSide>0.)!=(vZ>0.)) discard;
  if(vX>mix(-uA-1.,uA+1.,uReveal)+.12*sin(vU.y*5.)) discard;
  float cx=clamp((vX-uCol.x)/uCol.y,0.,2.999); int ci=int(cx); float cf=smoothstep(.22,.78,fract(cx)+.05*sin(vU.y*4.));
  vec3 uD=mix(cD[ci],cD[ci+1],cf), uM=mix(cM[ci],cM[ci+1],cf), uHi=mix(cH[ci],cH[ci+1],cf);
  vec4 mx=mix(cX[ci],cX[ci+1],cf); float uSpec=mx.x, uRim=mx.y, uSheer=mx.z, uSpark=mx.w;
  vec3 N=normalize(vN); if(N.z<0.) N=-N;
  vec3 T=normalize(vT);
  vec3 L=normalize(vec3(-.45,.7,.62)), L2=normalize(vec3(.8,.15,.35)), V=vec3(0.,0.,1.);
  float nl=dot(N,L)*.5+.5, fr=pow(1.-clamp(N.z,0.,1.),2.2);
  vec3 r=reflect(-V,N);
  /* studio softboxes mirrored in the weave */
  float s1=smoothstep(.62,.99,dot(r,L)), s2=smoothstep(.7,1.,dot(r,L2));
  vec3 H=normalize(L+V); float th=dot(T,H); float an=pow(sqrt(max(0.,1.-th*th)),26.);
  vec3 c=mix(uD,uM,smoothstep(.28,.86,nl));
  c=mix(c,uD*.82,smoothstep(.1,-.85,vH)*.42);
  c=mix(c,uHi,clamp((s1*.75+an*.28*smoothstep(.45,.9,nl)+s2*.3)*uSpec,0.,.96));
  c=mix(c,uHi,fr*uRim*.62*smoothstep(.2,.8,nl));
  /* the weave itself */
  c*=1.+(hash(floor(vU*vec2(2600.,520.)))-.5)*.035;
  vec2 g=vU*vec2(330.,75.); float tw=hash(floor(g));
  c+=uSpark*step(.978,tw)*smoothstep(.32,.05,length(fract(g)-.5))*pow(.5+.5*sin(uT*2.2+tw*900.),6.)*vec3(1.,.93,.75)*.9;
  float edge=smoothstep(.975,.99,abs(vU.y)); c=mix(c,uM*.9+uHi*.1,edge*.6);
  float al=mix(1.,clamp(.5+fr*.7+s1*.35+edge*.3,0.,1.),uSheer*(1.-uSwell*.5));
  o=vec4(c*al,al);
}`;

const BVS = `#version 300 es
in vec2 a; uniform vec4 uQ; uniform vec3 uK; out vec2 v;
void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); vec2 p=a*uQ.zw; float c=cos(uK.x),s=sin(uK.x); p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+uQ.xy; gl_Position=vec4(p.x/uK.y,p.y,0.,1.); }`;
const BFS = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uTex; uniform vec4 uO; out vec4 o;
void main(){
  if(uO.y>0.){ /* soft shadow in the shape of the glass and its cap */
    vec2 q=(v-.5)*3.; vec2 h=vec2(.78,.62), c=vec2(0.,.3);
    vec2 d=abs(q-c)-h; float r=length(max(d,0.))+min(max(d.x,d.y),0.);
    vec2 d2=abs(q-vec2(0.,-.62))-vec2(.3,.3); float r2=length(max(d2,0.))+min(max(d2.x,d2.y),0.);
    float a=max(smoothstep(.36,-.3,r),.6*smoothstep(.3,-.2,r2))*uO.x*uO.y; o=vec4(vec3(.16,.06,.08)*a,a); return;
  }
  vec4 c=texture(uTex,v); float g=smoothstep(.09,0.,abs(v.x*.8+v.y*.35-uO.z)); c.rgb+=g*.16*c.a; o=c*uO.x;
}`;

export function createSilk(canvas: HTMLCanvasElement, srcs: string[], onReady: (i: number) => void) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const small = innerWidth < 760;
  const make = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(t)!;
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
      gl.attachShader(p, sh);
      gl.deleteShader(sh);
    }
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    const cache: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
  };
  let C: ReturnType<typeof make>, Q: ReturnType<typeof make>;
  try {
    C = make(VS, FS);
    Q = make(BVS, BFS);
  } catch (e) {
    console.warn("silk", e);
    return null;
  }

  const NU = small ? 220 : 420, NV = small ? 44 : 72;
  const verts = new Float32Array((NU + 1) * (NV + 1) * 2);
  let k = 0;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    verts[k++] = i / NU;
    verts[k++] = (j / NV) * 2 - 1;
  }
  const idx = new Uint32Array(NU * NV * 6);
  k = 0;
  for (let j = 0; j < NV; j++)
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, b = a + NU + 1;
      idx.set([a, a + 1, b, b, a + 1, b + 1], k);
      k += 6;
    }
  const vao = (data: Float32Array, ix?: Uint32Array) => {
    const v = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (ix) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    }
    return v;
  };
  const sheet = vao(verts, idx), quad = vao(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

  const tex: ({ t: WebGLTexture; ar: number } | "loading" | undefined)[] = [];
  let dead = false;
  const load = (i: number) => {
    if (tex[i] || !srcs[i]) return;
    tex[i] = "loading";
    const im = new Image();
    im.onload = () => {
      if (dead) return;
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      tex[i] = { t, ar: im.naturalWidth / im.naturalHeight };
      onReady(i);
    };
    im.src = srcs[i];
  };

  let ratio = Math.min(devicePixelRatio || 1, small ? 1.75 : 2), aspect = 1;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    aspect = w / h;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);

  const draw = (f: Frame) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const F = f.fabric;
    const pass = (side: number) => {
      gl.useProgram(C.p);
      gl.bindVertexArray(sheet);
      gl.enable(gl.DEPTH_TEST);
      const s: Record<string, number> = { uA: aspect, uT: f.time, uSeed: f.seed, uR: f.radius, uSlope: f.slope, uWrap: f.wrap, uSwell: f.swell, uN: f.narrow, uWind: f.wind, uPush: f.push, uFolds: F.folds, uDepth: F.depth, uW: F.width, uM1: f.weave.m, uWS: f.weave.slope, uWW: f.weave.width, uSide: side, uReveal: f.reveal };
      for (const n in s) gl.uniform1f(C.u(n), s[n]);
      gl.uniform2f(C.u("uB"), f.bx, f.by);
      gl.uniform2f(C.u("uP"), f.px, f.py);
      gl.uniform3f(C.u("uWv"), f.weave.x0, f.weave.step, f.weave.y);
      gl.uniform2f(C.u("uCol"), f.weave.x0, f.weave.step);
      const four = [0, 1, 2, 3].map((i) => f.weave.fabrics[Math.min(i, f.weave.fabrics.length - 1)]);
      gl.uniform3fv(C.u("cD"), four.flatMap((c) => c.dark));
      gl.uniform3fv(C.u("cM"), four.flatMap((c) => c.mid));
      gl.uniform3fv(C.u("cH"), four.flatMap((c) => c.hi));
      gl.uniform4fv(C.u("cX"), four.flatMap((c) => [c.spec, c.rim, c.sheer, c.spark]));
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    };
    pass(-1);
    const glass = (top: boolean) => {
    gl.useProgram(Q.p);
    gl.bindVertexArray(quad);
    gl.disable(gl.DEPTH_TEST);
    for (const b of f.bottles) {
      if (!!b.top !== top) continue;
      const t = tex[b.i];
      if (!t || t === "loading" || b.o < 0.01) continue;
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      const hh = b.h / 2, hw = hh * t.ar;
      gl.uniform3f(Q.u("uK"), -b.rot, aspect, 0);
      gl.uniform4f(Q.u("uQ"), b.x + 0.04, b.y - 0.045, hw * 1.5, hh * 1.5);
      gl.uniform4f(Q.u("uO"), b.o, 0.25, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.uniform4f(Q.u("uQ"), b.x, b.y, hw, hh);
      gl.uniform4f(Q.u("uO"), b.o, 0, 0.55 + f.px * 0.35, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    };
    glass(false);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    pass(1);
    glass(true);
  };

  return {
    load,
    draw,
    resize,
    has: (i: number) => typeof tex[i] === "object",
    /* slower machines get fewer pixels, not fewer frames */
    ease: () => {
      if (ratio > 1) {
        ratio = Math.max(1, ratio * 0.8);
        resize();
      }
    },
    destroy: () => {
      dead = true;
      tex.forEach((t) => typeof t === "object" && gl.deleteTexture(t.t));
      gl.deleteProgram(C.p);
      gl.deleteProgram(Q.p);
      gl.deleteVertexArray(sheet);
      gl.deleteVertexArray(quad);
    },
  };
}
