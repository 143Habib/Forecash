// The landing journey: a 3D walk through the sample shop's next 30 days.
// The road's height IS the cash forecast (one day = DAY units of road); the reserve is ground zero.
// Everything is built from code: no models, no image files, no network.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const DAY = 12;
const GATE_DAY = 21.5;
const SLAB_DAY = 17;

export type WorldText = { shop: string; flat: string; real: string; flatSub: string; realSub: string; steps: string[]; sms: string; bill: string };
export type WorldOpts = {
  cash: number[]; plan: number[]; reserve: number; text: WorldText; reduced: boolean;
  onFrame: (t: number, day: number, value: number) => void;
};
export type World = { setT: (t: number) => void; resize: () => void; setVisible: (v: boolean) => void; dispose: () => void };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rand = (seed: number) => { const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const C = {
  neon: new THREE.Color('#2cf58a'), lime: new THREE.Color('#c8ff3d'), red: new THREE.Color('#ff3b5f'),
  ink: new THREE.Color('#04140c'), deck: new THREE.Color('#061a11'),
};

/** Text drawn to a canvas, for signs and cards inside the world. */
function tex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const FONT = '"Anek Bangla", "Hind Siliguri", system-ui, sans-serif';
function fit(g: CanvasRenderingContext2D, s: string, size: number, max: number, weight = 800) {
  let px = size;
  do { g.font = `${weight} ${px}px ${FONT}`; px -= 4; } while (g.measureText(s).width > max && px > 14);
}

export function createWorld(canvas: HTMLCanvasElement, o: WorldOpts): World {
  const small = Math.min(window.innerWidth, window.innerHeight) < 620 || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: small, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0x020806, 0.011);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 900);
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T): T => { trash.push(x); return x; };

  /* ---------- Cash as height ---------- */
  const yOf = (v: number) => { const x = (v - o.reserve) / 24000; return x > 0 ? 9 * (1 - Math.exp(-x / 9)) : x; };
  const at = (arr: number[], d: number) => {
    const c = clamp(d, 0, arr.length - 1), i = Math.min(arr.length - 2, Math.floor(c)), k = c - i;
    return mix(arr[i], arr[i + 1], k * k * (3 - 2 * k));
  };
  const roadY = (d: number) => yOf(at(o.cash, d));
  const bridgeY = (d: number) => yOf(at(o.plan, d));

  /* ---------- Ground: neon contour land, split by the canyon where cash runs short ---------- */
  const canyon = (z: number) => smooth(-58, -72, z) * (1 - smooth(-262, -288, z));
  const groundY = (x: number, z: number) => {
    const ax = Math.abs(x);
    const n = Math.sin(x * 0.11 + z * 0.05) * 1.6 + Math.sin(x * 0.047 - z * 0.083) * 2.4 + Math.sin(x * 0.23 + z * 0.19) * 0.5;
    const base = mix(2.3, 7.2, smooth(-250, -300, z));
    const hills = smooth(26, 92, ax) * (13 + n * 2.6) + smooth(9, 26, ax) * n * 0.16;
    const cut = canyon(z) * (1 - smooth(13 + n, 30 + n * 2, ax));
    return base + hills - cut * (24 + n * 0.6);
  };
  const shared = { uTime: { value: 0 }, uFog: { value: fog.color }, uDen: { value: fog.density } };
  const FOG = /* glsl */`float fd = length(vView); float ff = 1. - exp(-uDen*uDen*fd*fd); col = mix(col, uFog, ff);`;
  {
    const g = keep(new THREE.PlaneGeometry(250, 640, small ? 70 : 110, small ? 190 : 300));
    g.rotateX(-Math.PI / 2); g.translate(0, 0, -260);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)));
    const m = keep(new THREE.ShaderMaterial({
      uniforms: { ...shared, uA: { value: C.neon }, uR: { value: C.red }, uL: { value: C.lime }, uB: { value: new THREE.Color('#03110a') } },
      vertexShader: /* glsl */`varying vec3 vP; varying vec3 vView; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vView=mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`uniform vec3 uA,uR,uL,uB,uFog; uniform float uTime,uDen; varying vec3 vP; varying vec3 vView;
        void main(){
          float z=vP.z/3.; float w=fwidth(z); float l=1.-smoothstep(0.,w*1.35+.012,abs(fract(z)-.5)); l*=1.-smoothstep(.25,.75,w);
          float dawn=smoothstep(-250.,-330.,vP.z);
          vec3 line=mix(mix(uA,uL,dawn*.7), uR, smoothstep(-.5,-5.,vP.y));
          float sweep=smoothstep(.965,1.,sin(vP.z*.022+uTime*.7));
          float lift=.16+.5*smoothstep(1.,18.,vP.y)+.45*smoothstep(-1.,-16.,vP.y);
          vec3 col=uB+mix(uA,uR,smoothstep(0.,-12.,vP.y))*.012+line*l*(lift+sweep*.6);
          ${FOG} gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
        }`,
    }));
    scene.add(new THREE.Mesh(g, m));
  }

  /* ---------- Sky and sun ---------- */
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(800, 24, 16)), keep(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 uTop,uHor; varying vec3 vD; void main(){ float h=pow(1.-clamp(vD.y*1.5+.04,0.,1.),2.6); gl_FragColor=vec4(mix(uTop,uHor,h),1.);
#include <colorspace_fragment>
        }`,
  })));
  scene.add(sky);
  const sunU = { uO: { value: 0 } };
  const sun = new THREE.Mesh(keep(new THREE.PlaneGeometry(380, 380)), keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: sunU,
    vertexShader: `varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uO; varying vec2 vU; void main(){ float r=length(vU); float disc=1.-smoothstep(.255,.27,r); float halo=pow(max(0.,1.-r),3.2);
      vec3 c=mix(vec3(.42,.86,.1),vec3(.98,.93,.42),smoothstep(-.2,.27,vU.y)); gl_FragColor=vec4((c*disc*.62+vec3(.5,.85,.2)*halo*.34)*uO,1.);
#include <colorspace_fragment>
        }`,
  })));
  sun.position.set(0, 10, -640); scene.add(sun);

  /* ---------- The road (your cash) and the bridge (the rescue plan) ---------- */
  function ribbon(fn: (d: number) => number, d0: number, d1: number, half: number) {
    const step = 0.125, n = Math.round((d1 - d0) / step), pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const d = d0 + i * step, y = fn(d);
      pos.push(-half, y, -d * DAY, half, y, -d * DAY); uv.push(-1, d, 1, d);
      if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const u = { ...shared, uShow: { value: d0 }, uA: { value: C.neon }, uR: { value: C.red }, uL: { value: C.lime }, uD: { value: C.deck }, uGlow: { value: 1 } };
    const m = keep(new THREE.ShaderMaterial({
      uniforms: u, transparent: true, side: THREE.DoubleSide,
      vertexShader: /* glsl */`varying vec2 vU; varying vec3 vView; varying float vY; void main(){ vU=uv; vY=position.y; vec4 mv=modelViewMatrix*vec4(position,1.); vView=mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`uniform vec3 uA,uR,uL,uD,uFog; uniform float uTime,uShow,uDen,uGlow; varying vec2 vU; varying vec3 vView; varying float vY;
        void main(){ if(vU.y>uShow) discard;
          vec3 hue=mix(uA,uR,smoothstep(.3,-.6,vY)); float ax=abs(vU.x);
          float edge=smoothstep(.93,.965,ax); float inner=smoothstep(.86,.87,ax)*(1.-smoothstep(.88,.89,ax))*.35;
          float dw=fwidth(vU.y); float f=fract(vU.y); float day=1.-smoothstep(0.,dw*1.5+.014,min(f,1.-f));
          float dash=(1.-smoothstep(.02,.035,ax))*step(.5,fract(vU.y*2.-uTime*.6));
          float pulse=exp(-18.*abs(fract(vU.y*.09-uTime*.11)-.5));
          float head=exp(-5.*max(0.,uShow-vU.y));
          vec3 col=uD+hue*(.022+.03*(1.-ax))+hue*(edge*1.25+inner+day*.28+dash*.6)*uGlow+hue*pulse*.22+uL*head*.9;
          ${FOG} gl_FragColor=vec4(col,.94);
#include <colorspace_fragment>
        }`,
    }));
    const mesh = new THREE.Mesh(g, m); scene.add(mesh);
    return { mesh, u };
  }
  const road = ribbon(roadY, -2, 22.4, 4.2);
  const bridge = ribbon(bridgeY, 5, 46, 4.2);

  /* Reserve level: the red surface you must not sink below */
  const resU = { ...shared, uR: { value: C.red }, uO: { value: 0 } };
  {
    const g = keep(new THREE.PlaneGeometry(150, 250)); g.rotateX(-Math.PI / 2); g.translate(0, 0, -174);
    scene.add(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({
      uniforms: resU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vP; varying vec3 vView; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vView=mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`uniform vec3 uR; uniform float uO,uTime,uDen; varying vec3 vP; varying vec3 vView;
        float grid(float c,float s){ float v=c/s; float w=fwidth(v); return (1.-smoothstep(0.,w*1.4,abs(fract(v)-.5)))*(1.-smoothstep(.2,.6,w)); }
        void main(){ float g=max(grid(vP.x,4.),grid(vP.z,4.)); float side=1.-smoothstep(14.,40.,abs(vP.x)); float end=smoothstep(-298.,-270.,vP.z)*(1.-smoothstep(-74.,-60.,vP.z));
          float fd=length(vView); float a=(g*.32+.035+.03*sin(vP.z*.2+uTime))*side*end*exp(-uDen*uDen*fd*fd)*uO; gl_FragColor=vec4(uR*a,1.);
#include <colorspace_fragment>
        }`,
    }))));
  }

  /* ---------- Light for solid things ---------- */
  scene.add(new THREE.HemisphereLight(0xbfffe0, 0x04130c, 0.75));
  const keyLight = new THREE.DirectionalLight(0xeafff2, 1.7); keyLight.position.set(-18, 30, 22); scene.add(keyLight);
  const shopLight = new THREE.PointLight(0xd8ff7a, 260, 34, 1.8); shopLight.position.set(9.5, 7.2, -7.2); scene.add(shopLight);

  /* ---------- Shops: one detailed, the bazaar around it instanced ---------- */
  const tint = (g: THREE.BufferGeometry, hex: string) => {
    const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
  };
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, hex: string, rx = 0) => {
    const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); return tint(g, hex);
  };
  function stall(stripeA: string, stripeB: string, rich: boolean) {
    const p: THREE.BufferGeometry[] = [
      box(7, 0.4, 5.4, 0, 0.2, 0, '#143626'), box(7, 5, 0.25, 0, 2.7, -2.4, '#0d2b1e'), box(0.25, 5, 4.8, -3.4, 2.7, 0, '#11372a'), box(0.25, 5, 4.8, 3.4, 2.7, 0, '#11372a'),
      box(7.3, 0.3, 5.3, 0, 5.3, -0.1, '#1b4a35'), box(5.2, 1.15, 0.9, 0, 0.95, 1.6, '#1f5a3f'), box(5.5, 0.14, 1.15, 0, 1.58, 1.6, '#8dffc0'),
    ];
    for (let i = 0; i < 8; i++) p.push(box(0.92, 0.12, 2.3, -3.22 + i * 0.92, 4.62, 3.3, i % 2 ? stripeA : stripeB, 0.36));
    const cols = ['#2cf58a', '#c8ff3d', '#f4fff8', '#15b86a', '#ff8fa3', '#7de8ff'];
    if (rich) {
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
        const g = new THREE.CylinderGeometry(0.28, 0.28, 1.5, 12); g.rotateX(Math.PI / 2); g.translate(-2.7 + i * 0.67, 2.15 + r * 0.78, -1.5); p.push(tint(g.index ? g.toNonIndexed() : g, cols[(i * 2 + r * 3) % 6]));
      }
      for (let i = 0; i < 5; i++) p.push(box(0.95, 0.22 + (i % 3) * 0.1, 0.7, -2 + i * 1.0, 1.78 + (i % 3) * 0.05, 1.6, cols[(i + 2) % 6]));
      for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(0.15, 10, 8); g.translate(-2.4 + i * 1.6, 4.3, 2.2); p.push(tint(g.toNonIndexed(), '#fdffd0')); }
    } else for (let i = 0; i < 6; i++) p.push(box(0.7, 0.5 + rand(i) * 0.7, 0.6, -2 + i * 0.8, 2 + rand(i + 4) * 0.5, -1.2, cols[i % 6]));
    const g = keep(mergeGeometries(p.map((x) => (x.index ? x.toNonIndexed() : x)))!); p.forEach((x) => x.dispose());
    return g;
  }
  const solid = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05, flatShading: true }));
  const hero = new THREE.Group();
  hero.add(new THREE.Mesh(stall('#1fd476', '#effff5', true), solid));
  {
    const t = keep(tex(1024, 224, (g) => {
      g.fillStyle = '#04160d'; g.fillRect(0, 0, 1024, 224); g.strokeStyle = '#2cf58a'; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 200);
      g.fillStyle = '#eafff2'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, o.text.shop, 128, 920); g.fillText(o.text.shop, 512, 122);
    }));
    const sign = new THREE.Mesh(keep(new THREE.BoxGeometry(6.6, 1.45, 0.25)), [0, 1, 2, 3, 4, 5].map((i) => keep(i === 4 ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ color: '#0d2b1e' }))));
    sign.position.set(0, 6.3, 2.2); hero.add(sign);
  }
  hero.position.set(10.5, 2.5, -12); hero.rotation.y = -0.62; hero.scale.setScalar(1.12); scene.add(hero);

  const stallGeo = [stall('#1fd476', '#0c3423', false), stall('#c8ff3d', '#143626', false)];
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 2; i++) { spots.push([-13 - rand(i) * 2, -19 - i * 10, Math.PI / 2 - 0.2 + rand(i + 9) * 0.3]); spots.push([12 + rand(i + 3) * 2, -26 - i * 10, -Math.PI / 2 + rand(i + 6) * 0.3]); }
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) spots.push([s * (11.5 + rand(i * 3 + s) * 2.5), -296 - i * 11 - rand(i) * 3, -s * Math.PI / 2 + (rand(i + s) - 0.5) * 0.3]);
  stallGeo.forEach((g, k) => {
    const mine = spots.filter((_, i) => i % 2 === k), im = new THREE.InstancedMesh(g, solid, mine.length), q = new THREE.Object3D();
    mine.forEach(([x, z, r], i) => { q.position.set(x, groundY(x, z) - 0.2, z); q.rotation.set(0, r, 0); q.scale.setScalar(0.95 + rand(i + k) * 0.25); q.updateMatrix(); im.setMatrixAt(i, q.matrix); });
    im.frustumCulled = false; keep(im); scene.add(im);
  });

  /* Town blocks with lit windows; the far town wakes up at the end */
  const townU = { ...shared, uA: { value: C.neon }, uL: { value: C.lime }, uWake: { value: 0 } };
  {
    const list: [number, number, number, number, number][] = [];
    for (let i = 0; i < (small ? 46 : 84); i++) {
      const s = i % 2 ? 1 : -1, x = s * (34 + rand(i) * 52), z = 2 - rand(i + 50) * 66; list.push([x, z, 5 + rand(i + 20) * 7, 7 + rand(i + 7) * 20, 5 + rand(i + 31) * 6]);
    }
    for (let i = 0; i < (small ? 90 : 170); i++) {
      const s = i % 2 ? 1 : -1, x = s * (22 + Math.pow(rand(i + 90), 1.4) * 70), z = -292 - rand(i + 150) * 190; list.push([x, z, 5 + rand(i + 11) * 8, 8 + rand(i + 70) * 34, 5 + rand(i + 5) * 7]);
    }
    const g = keep(new THREE.BoxGeometry(1, 1, 1)); g.translate(0, 0.5, 0);
    const im = new THREE.InstancedMesh(g, keep(new THREE.ShaderMaterial({
      uniforms: townU,
      vertexShader: /* glsl */`varying vec3 vW; varying vec3 vN; varying vec3 vView; varying float vTop; varying float vId;
        void main(){ vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(instanceMatrix)*normal); vTop=position.y; vId=fract(instanceMatrix[3][0]*.37+instanceMatrix[3][2]*.13); vec4 mv=viewMatrix*w; vView=mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`uniform vec3 uA,uL,uFog; uniform float uTime,uDen,uWake; varying vec3 vW,vN,vView; varying float vTop,vId;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        void main(){ float side=1.-step(.5,abs(vN.y)); vec2 c=vec2(abs(vN.x)>.5?vW.z:vW.x, vW.y)/vec2(1.35,1.7); vec2 id=floor(c), f=fract(c);
          float w=step(.24,f.x)*step(f.x,.76)*step(.3,f.y)*step(f.y,.78)*side; float far=smoothstep(-270.,-300.,vW.z);
          float on=step(mix(.62,mix(.96,.34,uWake),far),h(id+vId*91.)); float blink=.82+.18*sin(uTime*.8+h(id)*40.);
          vec3 base=vec3(.008,.034,.022)*(1.2+vN.x*.5+vN.z*.4); vec3 lit=mix(uA,uL,step(.6,h(id.yx+3.)))*.8;
          vec3 col=base+lit*w*on*blink+uA*smoothstep(.985,1.,vTop)*.5; ${FOG} gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
        }`,
    })), list.length);
    const q = new THREE.Object3D();
    list.forEach(([x, z, w, h, d], i) => { q.position.set(x, groundY(x, z) - 3, z); q.scale.set(w, h, d); q.updateMatrix(); im.setMatrixAt(i, q.matrix); });
    im.frustumCulled = false; keep(im); scene.add(im);
  }

  /* ---------- Coins: along the road while cash lasts, falling at the edge ---------- */
  const face = keep(tex(128, 128, (g) => {
    g.fillStyle = '#c8ff3d'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#4c7a00'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke();
    g.fillStyle = '#234000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 78px ${FONT}`; g.translate(64, 64); g.rotate(-Math.PI / 2); g.fillText('৳', 0, 6); // a cylinder cap shows its picture turned a quarter clockwise
  }));
  const coinMat = [keep(new THREE.MeshStandardMaterial({ color: '#8ecb16', roughness: 0.35, metalness: 0.25 })), keep(new THREE.MeshStandardMaterial({ map: face, roughness: 0.35, emissive: '#c8ff3d', emissiveMap: face, emissiveIntensity: 0.28 }))];
  const COINS = small ? 46 : 72, FALL = small ? 18 : 30;
  const coinGeo = keep(new THREE.CylinderGeometry(0.62, 0.62, 0.16, small ? 16 : 24));
  const coins = new THREE.InstancedMesh(coinGeo, [coinMat[0], coinMat[1], coinMat[1]], COINS + FALL);
  coins.frustumCulled = false; keep(coins); scene.add(coins);

  /* ---------- Records flying in: SMS, bill, khata, voice ---------- */
  const cardTex = [
    tex(360, 220, (g) => { card(g, '#0b3a25'); g.fillStyle = '#ff5fa8'; g.font = `800 34px ${FONT}`; g.fillText('bKash', 28, 56); g.fillStyle = '#eafff2'; fit(g, o.text.sms, 62, 300); g.fillText(o.text.sms, 28, 146); }),
    tex(360, 220, (g) => { card(g, '#b9cfbd'); g.fillStyle = '#12351f'; g.font = `800 30px ${FONT}`; g.fillText('BILL', 28, 52); for (let i = 0; i < 3; i++) { g.fillRect(28, 78 + i * 22, 150 + i * 34, 6); } fit(g, o.text.bill, 46, 300); g.fillText(o.text.bill, 28, 188); }),
    tex(360, 220, (g) => { card(g, '#0d2b1e'); g.fillStyle = '#c8ff3d'; for (let i = 0; i < 18; i++) { const h = 24 + Math.abs(Math.sin(i * 1.7) * 110); g.fillRect(28 + i * 17, 110 - h / 2, 9, h); } }),
    tex(360, 220, (g) => { card(g, '#c9c6ad'); g.strokeStyle = '#4a7bd0'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20, 46 + i * 30); g.lineTo(340, 46 + i * 30); g.stroke(); } g.strokeStyle = '#1c2c5c'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 0; x < 180 - i * 22; x += 6) g.lineTo(34 + x, 40 + i * 30 + Math.sin(x * 0.4 + i) * 7); g.stroke(); } }),
  ].map(keep);
  function card(g: CanvasRenderingContext2D, bg: string) { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, 352, 212, 26); g.fill(); g.strokeStyle = '#2cf58a'; g.lineWidth = 6; g.stroke(); g.textBaseline = 'alphabetic'; }
  const cardGeo = keep(new THREE.PlaneGeometry(3.6, 2.2));
  const cardMats = cardTex.map((t) => keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false })));
  const cards = Array.from({ length: small ? 12 : 20 }, (_, i) => { const m = new THREE.Mesh(cardGeo, cardMats[i % 4]); scene.add(m); return m; });

  /* ---------- Three arches on the bridge: the three steps of the plan ---------- */
  const arches = [8, 10.8, 13.6].map((d, i) => {
    const g = new THREE.Group();
    const mat = keep(new THREE.MeshBasicMaterial({ color: i === 1 ? C.lime : C.neon, transparent: true }));
    g.add(new THREE.Mesh(keep(new THREE.TorusGeometry(6.2, 0.16, 8, 48, Math.PI)), mat));
    const inner = new THREE.Mesh(keep(new THREE.TorusGeometry(5.6, 0.05, 6, 48, Math.PI)), mat); inner.position.z = -0.8; g.add(inner);
    const t = keep(tex(768, 192, (c) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(3,18,11,.9)'; c.beginPath(); c.roundRect(6, 22, 756, 148, 74); c.fill(); c.strokeStyle = i === 1 ? '#c8ff3d' : '#2cf58a'; c.lineWidth = 7; c.stroke(); c.fillStyle = '#eafff2'; fit(c, o.text.steps[i], 84, 660); c.fillText(o.text.steps[i], 384, 100); }));
    const lab = new THREE.Mesh(keep(new THREE.PlaneGeometry(6.4, 1.6)), keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); lab.position.y = 7.4; g.add(lab);
    g.position.set(0, bridgeY(d), -d * DAY); g.userData.y = g.position.y; scene.add(g);
    return g;
  });
  {
    // cables that hold the bridge over the drop
    const p: number[] = [];
    for (let d = 6.5; d < 21; d += 0.5) for (const s of [-4.2, 4.2]) { const y = bridgeY(d); p.push(s, y, -d * DAY, s * 1.5, y - 13 - Math.sin(d * 2) * 3, -d * DAY); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const l = new THREE.LineSegments(g, keep(new THREE.LineBasicMaterial({ color: C.neon, transparent: true, opacity: 0 }))); l.name = 'cables'; scene.add(l);
  }
  const cables = scene.getObjectByName('cables') as THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;

  /* ---------- The loan sign that turns around ---------- */
  const slab = new THREE.Group();
  {
    const side = (big: string, sub: string, hue: string, bg: string) => keep(tex(640, 800, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, 640, 800); g.strokeStyle = hue; g.lineWidth = 14; g.strokeRect(22, 22, 596, 756);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = hue; fit(g, big, 230, 540); g.fillText(big, 320, 360);
      g.fillStyle = '#f2fff7'; fit(g, sub, 68, 520, 700); g.fillText(sub, 320, 560);
    }));
    const f = keep(new THREE.MeshBasicMaterial({ map: side(o.text.flat, o.text.flatSub, '#2cf58a', '#04190f') })), b = keep(new THREE.MeshBasicMaterial({ map: side(o.text.real, o.text.realSub, '#ff4d6d', '#1c060c') })), e = keep(new THREE.MeshBasicMaterial({ color: '#0e3a26' }));
    slab.add(new THREE.Mesh(keep(new THREE.BoxGeometry(8, 10, 0.7)), [e, e, e, e, f, b]));
    const base = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.35, 1.6, 3.4, 20)), e); base.position.y = -6.6; slab.add(base);
  }
  slab.position.set(6.6, bridgeY(SLAB_DAY) + 7.6, -SLAB_DAY * DAY); scene.add(slab);

  /* ---------- The passport gate: a QR that opens ---------- */
  const gate = new THREE.Group(), gy = bridgeY(GATE_DAY) + 7.2;
  gate.position.set(0, gy, -GATE_DAY * DAY); scene.add(gate);
  const ring1 = new THREE.Mesh(keep(new THREE.TorusGeometry(10, 0.28, 10, 90)), keep(new THREE.MeshBasicMaterial({ color: C.lime })));
  const ring2 = new THREE.Mesh(keep(new THREE.TorusGeometry(11.4, 0.1, 8, 90)), keep(new THREE.MeshBasicMaterial({ color: C.neon })));
  gate.add(ring1, ring2);
  const ticks = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.28, 1.2, 0.28)), keep(new THREE.MeshBasicMaterial({ color: C.neon })), 48);
  { const q = new THREE.Object3D(); for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; q.position.set(Math.cos(a) * 12.6, Math.sin(a) * 12.6, 0); q.rotation.z = a + Math.PI / 2; q.scale.y = i % 4 ? 0.5 : 1; q.updateMatrix(); ticks.setMatrixAt(i, q.matrix); } keep(ticks); gate.add(ticks); }
  const qr: [number, number][] = [];
  for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++) {
    const fr = Math.min(r, 20 - r), fc = Math.min(c, 20 - c), corner = (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
    const rr = r > 12 ? 20 - r : r, cc = c > 12 ? 20 - c : c;
    const on = corner ? (rr < 7 && cc < 7 && (rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr > 1 && rr < 5 && cc > 1 && cc < 5))) : rand(r * 31 + c * 17 + fr + fc) > 0.52;
    if (on) qr.push([c - 10, 10 - r]);
  }
  const qrMesh = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.54, 0.54, 0.54)), keep(new THREE.MeshStandardMaterial({ color: '#d9ffe9', emissive: '#2cf58a', emissiveIntensity: 0.42, roughness: 0.5 })), qr.length);
  qrMesh.frustumCulled = false; keep(qrMesh); gate.add(qrMesh);

  /* ---------- Dust ---------- */
  {
    const n = small ? 380 : 900, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (rand(i) - 0.5) * 110; p[i * 3 + 1] = -10 + rand(i + 999) * 52; p[i * 3 + 2] = 24 - rand(i + 333) * 480; }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    scene.add(new THREE.Points(g, keep(new THREE.PointsMaterial({ color: '#b9ffd8', size: 0.16, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }))));
  }

  /* ---------- Camera route: one key per chapter, extra ones where the road turns ---------- */
  type Key = { t: number; p: [number, number, number]; l: [number, number, number]; side: number; day: number };
  const K: Key[] = [
    { t: 0, p: [-5, 8.6, 13], l: [6.6, 5.6, -13], side: 1, day: 0 },
    { t: 1, p: [-1.2, 11.2, -6], l: [0.6, 3.2, -58], side: 0.8, day: 1.6 },
    { t: 1.55, p: [-3, 12.5, -26], l: [0, -1, -80], side: 0, day: 4.4 },
    { t: 2, p: [-7.5, 14.5, -42], l: [1.6, -9.5, -86], side: -0.8, day: 6 },
    { t: 2.5, p: [-2.4, -5.4, -84], l: [1, -11, -126], side: -0.2, day: 10 },
    { t: 3, p: [13.5, 12.6, -70], l: [-1.5, 5.2, -112], side: 1, day: 10 },
    { t: 3.55, p: [0.6, 9.4, -118], l: [0, 6.2, -170], side: 0.3, day: 14 },
    { t: 4, p: [-1.4, 9.6, -186], l: [5.0, 9.4, -206], side: 0.9, day: 17 },
    { t: 4.5, p: [-1, 11.4, -206], l: [0, 12, -250], side: 0, day: 20 },
    { t: 5, p: [0, 12.6, -222], l: [0, 13, -258], side: -1, day: 22 },
    { t: 5.55, p: [0, 12.8, -266], l: [0, 13, -320], side: 0, day: 24 },
    { t: 6, p: [0, 22, -300], l: [0, 17, -420], side: 0, day: 25 },
    { t: 6.6, p: [0, 25, -322], l: [0, 19, -440], side: 0, day: 28 },
  ];
  const cat = (a: number, b: number, c: number, d: number, k: number) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let side = 1, day = 0;
  function route(t: number) {
    let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    const b = K[i], c = K[i + 1], a = K[Math.max(0, i - 1)], d = K[Math.min(K.length - 1, i + 2)];
    const k = clamp((t - b.t) / (c.t - b.t)), e = k * k * (3 - 2 * k), s = mix(k, e, 0.55);
    // gentler than full Catmull-Rom so the camera never overshoots into the land
    const f = (j: 0 | 1 | 2, key: 'p' | 'l') => mix(cat(a[key][j], b[key][j], c[key][j], d[key][j], s), mix(b[key][j], c[key][j], e), 0.55);
    pos.set(f(0, 'p'), f(1, 'p'), f(2, 'p')); look.set(f(0, 'l'), f(1, 'l'), f(2, 'l'));
    side = mix(b.side, c.side, e); day = mix(b.day, c.day, s);
  }

  /* ---------- Per-frame staging ---------- */
  const q = new THREE.Object3D(), night = new THREE.Color('#020806'), blood = new THREE.Color('#16040a'), dawn = new THREE.Color('#0b3222'), tmp = new THREE.Color();
  const topN = new THREE.Color('#010403'), topD = new THREE.Color('#063524'), horN = new THREE.Color('#07301f'), horR = new THREE.Color('#4a0a1a'), horD = new THREE.Color('#5fae3a');
  function stage(t: number, time: number) {
    shared.uTime.value = time;
    const red = smooth(1.5, 2.1, t) * (1 - smooth(2.6, 3.1, t)), deep = smooth(2.1, 2.45, t) * (1 - smooth(2.6, 2.9, t)), light = smooth(5.3, 6.1, t);
    fog.color.copy(tmp.copy(night).lerp(blood, red).lerp(dawn, light)); fog.density = mix(mix(0.0112, 0.017, deep), 0.0062, light); shared.uDen.value = fog.density;
    skyU.uTop.value.copy(topN).lerp(topD, light); skyU.uHor.value.copy(horN).lerp(horR, red).lerp(horD, light);
    sunU.uO.value = smooth(5.15, 6.1, t); sun.position.y = mix(-60, 62, smooth(5.2, 6.4, t)); townU.uWake.value = smooth(5.4, 6.3, t);

    road.u.uShow.value = mix(3.2, 23, smooth(0.15, 1.35, t)); road.u.uGlow.value = 1 - 0.55 * smooth(3, 3.8, t);
    bridge.u.uShow.value = mix(5, 46, smooth(2.55, 3.95, t)); bridge.mesh.visible = t > 2.5;
    resU.uO.value = smooth(1.35, 1.9, t) * (1 - smooth(4.6, 5.2, t));
    cables.material.opacity = smooth(2.9, 3.5, t) * 0.3;
    arches.forEach((g, i) => { const k = smooth(2.62 + i * 0.13, 2.95 + i * 0.13, t); g.visible = k > 0.001; g.scale.setScalar(0.4 + 0.6 * k); g.position.y = g.userData.y - (1 - k) * 12; });

    slab.rotation.y = mix(-0.2, Math.PI - 0.3, smooth(3.6, 3.95, t)); slab.position.y = bridgeY(SLAB_DAY) + 7.6 + Math.sin(time * 0.9) * 0.18; slab.visible = t > 2.9;
    ring1.rotation.z = time * 0.12; ring2.rotation.z = -time * 0.08; ticks.rotation.z = time * 0.05 + t;
    const open = smooth(5.02, 5.42, t); gate.visible = t > 3;
    qr.forEach(([x, y], i) => {
      const r = rand(i), a = Math.atan2(y, x), far = open * (9 + r * 16);
      q.position.set(x * 0.62 + Math.cos(a) * far, y * 0.62 + Math.sin(a) * far, Math.sin(time * 1.3 + i) * 0.1 + open * (r - 0.3) * 18);
      q.rotation.set(open * r * 5, open * 4 * (r - 0.5), 0); q.scale.setScalar(1 - open * 0.45); q.updateMatrix(); qrMesh.setMatrixAt(i, q.matrix);
    });
    qrMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < COINS; i++) {
      const early = i < COINS * 0.42, d = early ? (i / (COINS * 0.42)) * 5.2 : 23.5 + ((i - COINS * 0.42) / (COINS * 0.58)) * 12;
      const s = i % 2 ? 1 : -1, y = (early ? roadY(d) : bridgeY(d)) + 2 + Math.sin(time * 1.4 + i) * 0.25;
      q.position.set(s * (1.6 + rand(i) * 1.6), y, -d * DAY); q.rotation.set(Math.PI / 2, 0, time * 1.2 + i * 0.7); q.rotation.order = 'YXZ'; q.rotation.y = time * 1.1 + i * 0.6; q.rotation.z = 0;
      q.scale.setScalar(early ? 1 : smooth(5.2, 5.8, t)); q.updateMatrix(); coins.setMatrixAt(i, q.matrix);
    }
    const falling = smooth(1.3, 1.8, t) * (1 - smooth(2.15, 2.35, t));
    for (let i = 0; i < FALL; i++) {
      const u = (time * (0.16 + rand(i) * 0.12) + rand(i + 5)) % 1;
      q.position.set((rand(i + 40) - 0.5) * 8, mix(5, -22, u * u), -66 - u * 16 - rand(i + 60) * 14); q.rotation.set(time * 2 + i, i, time * 1.5); q.scale.setScalar(falling * 0.95); q.updateMatrix(); coins.setMatrixAt(COINS + i, q.matrix);
    }
    coins.instanceMatrix.needsUpdate = true;

    const fly = smooth(0.12, 0.6, t) * (1 - smooth(1.45, 1.8, t));
    cardMats.forEach((m) => { m.opacity = fly; });
    cards.forEach((m, i) => {
      m.visible = fly > 0.01; if (!m.visible) return;
      const u = (time * 0.085 + i / cards.length) % 1, s = i % 2 ? 1 : -1, d = 1.6 + (i * 0.618 % 1) * 3.6, e = u * u * (3 - 2 * u);
      m.position.set(mix(s * 13, 0, e), mix(groundY(12, -d * DAY) + 3, roadY(d) + 0.4, e) + Math.sin(u * Math.PI) * 6, -d * DAY - e * 9);
      m.rotation.set(-e * 1.2, s * (1 - e) * 0.7, s * Math.sin(u * 6) * 0.2); m.scale.setScalar(mix(1.15, 0.25, Math.pow(u, 4)) * smooth(0, 0.08, u));
    });
    shopLight.intensity = 240 + Math.sin(time * 2.1) * 14;
  }

  /* ---------- Drawing ---------- */
  let composer: EffectComposer | null = null, bloom: UnrealBloomPass | null = null, W = 1, H = 1;
  if (!small) {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.5, 0.72); composer.addPass(bloom); composer.addPass(new OutputPass());
  }
  const resize = () => {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); composer?.setPixelRatio(dpr); composer?.setSize(W, H);
    camera.aspect = W / H; camera.fov = W / H < 0.8 ? 68 : W / H < 1.2 ? 60 : 50;
    draw(0);
  };
  let target = 0, cur = 0, raf = 0, last = 0, visible = true, dead = false, px = 0, py = 0, mx = 0, my = 0, slow = 0;
  const t0 = performance.now();
  function draw(dt: number) {
    if (dead) return;
    const time = o.reduced ? 3 : (performance.now() - t0) / 1000;
    cur = o.reduced ? Math.round(target) : cur + (target - cur) * (1 - Math.exp(-dt * 5.2));
    if (Math.abs(target - cur) < 0.0004) cur = target;
    px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3));
    route(cur); stage(cur, time);
    camera.position.copy(pos); camera.position.x += px * 1.1; camera.position.y += -py * 0.7 + (o.reduced ? 0 : Math.sin(time * 0.5) * 0.12);
    camera.lookAt(look);
    // keep the subject clear of the words: beside them on wide screens, above or below on phones
    const portrait = W / H < 0.95;
    const ox = portrait ? 0 : -side * 0.17 * W, oy = portrait ? (cur < 0.5 ? mix(-0.2, 0.13, smooth(0, 0.5, cur)) : 0.13) * H : 0;
    camera.setViewOffset(W, H, ox, oy, W, H); camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
    if (composer) composer.render(); else renderer.render(scene, camera);
    const plan = cur > 2.75;
    o.onFrame(cur, day, at(plan ? o.plan : o.cash, Math.round(day)));
  }
  const loop = (now: number) => {
    if (dead || !visible || document.hidden) { raf = 0; return; }
    const ms = now - last; last = now;
    // if the device struggles, lower the cost rather than drop frames
    if (ms > 30 && ms < 200) slow += 1; else slow = Math.max(0, slow - 0.5);
    if (slow > 45) { slow = 0; if (composer) { composer.dispose(); bloom?.dispose(); composer = null; } else dpr = Math.max(0.8, dpr * 0.8); if (dpr > 1.25) dpr = 1.25; resize(); }
    draw(Math.min(0.1, ms / 1000)); raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (dead) return; if (o.reduced) { draw(0); return; } if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const onMove = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
  window.addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', wake);
  resize(); wake();

  return {
    setT: (t) => { target = clamp(t, 0, 6.6); if (o.reduced) draw(0); },
    resize, setVisible: (v) => { visible = v; wake(); },
    dispose: () => {
      dead = true; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', wake);
      trash.forEach((x) => x.dispose()); composer?.dispose(); bloom?.dispose(); renderer.dispose();
    },
  };
}
