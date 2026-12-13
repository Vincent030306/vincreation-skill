// Single cohesive 3D Normandy world posed deterministically per frame from story.ts.
// Manages sky dome (day/golden/night), sun/moon disc & halo, painted clouds, terrain & roads,
// sight-line culled French village & hedgerows, all animated WWII 3D hero rigs, and the 2D cartoon cast.
import * as THREE from "three";
import {
  Batch, V, lam, buildNormandyWorld, Ray,
  createShermanTank, createPanzerTank, createCompressor, createCamoRig, createSoundTruck, createRadioTent,
  createReconPlane, createMagnifier, createArchiveVault, createGermanBarracks, createGapArc,
  TankRig, TruckRig, VaultRig, BarracksRig,
} from "./build";
import { ctex, grassHD, cobbleHD, dirtRoadHD, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightName, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stageCast } from "./cast";
import {
  FPS, SHOTS, HOOK_POKE, HOOK_FLOAT, INFLATE_START, INFLATE_END, VAULT_SLAM, VAULT_OPEN,
  camAt, smooth, clamp01, ShotDef,
} from "./story";

const discTex = () =>
  ctex("sunDisc", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 56, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

const haloTex = () =>
  ctex("sunHalo", 256, 256, (g) => {
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - clamp01((u - 0.8) / 0.2));
        const i = (y * 256 + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
    g.putImageData(im, 0, 0);
  });

const spotTex = () =>
  ctex("spotPool", 256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 124);
    gr.addColorStop(0, "rgba(255,235,165,0.88)");
    gr.addColorStop(0.55, "rgba(255,220,130,0.45)");
    gr.addColorStop(1, "rgba(255,210,110,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });

function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}

const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) {
    for (let f = s.a; f < s.b; f += 6) {
      const c = camAt(s.id, f);
      const o = V(...c.pos), look = V(...c.look);
      const fw = look.clone().sub(o);
      const len = fw.length();
      fw.normalize();
      const rt = fw.clone().cross(V(0, 1, 0)).normalize();
      const up = rt.clone().cross(fw);
      const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
      for (const [sx, sy] of [[0, 0], [-0.55, 0], [0.55, 0], [0, 0.5]]) {
        out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
      }
    }
  }
  return out;
};

export class GhostArmyWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private stars: THREE.Points;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3();
  private sph = new THREE.Sphere();

  // Hero dynamic WWII rigs
  private hookTank: TankRig;
  private carryTank: TankRig;
  private inflateTank: TankRig;
  private camoTank: TankRig;
  private floatTanks: TankRig[] = [];
  private miniTank: TankRig;
  private compressor: { root: THREE.Group; wheel: THREE.Mesh };
  private soundTruck1: TruckRig;
  private soundTruck2: TruckRig;
  private radioTent: { root: THREE.Group; beacon: THREE.Mesh; waveRings: THREE.Mesh[] };
  private reconPlane: { root: THREE.Group; prop: THREE.Group };
  private panzers: THREE.Group[] = [];
  private magnifier: THREE.Group;
  private vault: VaultRig;
  private barracks: BarracksRig;
  private gapArc: { root: THREE.Group; dashes: THREE.Mesh[] };
  // 3D animated particle pools (Panzer exhaust smoke, rushing plane clouds, victory confetti!)
  private exhaustPuffs: THREE.Mesh[] = [];
  private flyClouds: THREE.Mesh[] = [];
  private confetti: THREE.Mesh[] = [];

  constructor() {
    const R = this.root;

    // ---- Sky dome + Sun/Moon + Stars + Clouds ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1;
    this.sky.frustumCulled = false;
    this.sky.layers.set(NOINK);
    R.add(this.sky);

    // Night stars dome
    const starPos: number[] = [];
    for (let i = 0; i < 420; i++) {
      const th = (i * 2.39996) % (Math.PI * 2);
      const el = 0.08 + ((i * 19.37) % 1) * 1.15;
      const rad = 980;
      starPos.push(Math.cos(th) * Math.cos(el) * rad, Math.sin(el) * rad, Math.sin(th) * Math.cos(el) * rad);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#e8f2ff", size: 5.5, sizeAttenuation: false, fog: false, depthWrite: false }));
    this.stars.frustumCulled = false;
    this.stars.layers.set(NOINK);
    R.add(this.stars);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5;
    this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    this.hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55);
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
    };
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.25;
      const d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false })
      );
      const w = 140 + (i % 4) * 32;
      m.position.set(Math.cos(a) * d, 115 + (i % 4) * 38, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m);
      R.add(m);
    }

    // ---- Ground Planes & Roads ----
    const gb = new Batch();
    const mGrass = lam("grassHD", () => ({ map: grassHD() }));
    const mCobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    const mDirt = lam("dirtRoadHD", () => ({ map: dirtRoadHD() }));

    gb.add(quadUp(-700, 700, -700, 700, 350, 350, 0), mGrass);
    // Zone A cobbled French village square & lane
    gb.add(quadUp(-26, 26, -12, 12, 13, 6, 0.012), mCobble);
    // Zone B dirt camp lane
    gb.add(quadUp(-14, 62, -96, -80, 12, 3, 0.012), mDirt);
    // Zone C valley frontline road
    gb.add(quadUp(-112, -48, -72, -58, 12, 3, 0.012), mDirt);
    // Zone E vault stone courtyard
    gb.add(quadUp(-141, -119, 45, 66, 6, 6, 0.012), mCobble);
    gb.build(R, false);

    // Static Normandy Village + Hedgerows + Hills + Sight-Line Culling
    buildNormandyWorld(R, sightLines());

    // ---- HERO WWII DYNAMIC RIGS ----

    // 1. Zone A Hook Tank ([0, 0, 0])
    this.hookTank = createShermanTank(true);
    this.hookTank.root.position.set(0, 0, 0);
    this.hookTank.root.rotation.y = 0.42;
    R.add(this.hookTank.root);

    // 2. Zone A Carried 30-Ton Balloon Tank (Shot 5)
    this.carryTank = createShermanTank(true);
    this.carryTank.root.rotation.y = Math.PI / 2;
    this.carryTank.root.visible = false;
    R.add(this.carryTank.root);

    // 3. Zone B Camp Static Decoy Tank Row + Inflating Hero Tank ([8, 0, -86])
    const campDecoys: [number, number, number][] = [
      [16, -92, 0.12], [24, -93, -0.05], [32, -92, 0.08], [16, -100, 0.2], [32, -100, -0.1],
    ];
    for (const [tx, tz, yaw] of campDecoys) {
      const t = createShermanTank(true);
      t.root.position.set(tx, 0, tz);
      t.root.rotation.y = yaw;
      R.add(t.root);
    }
    this.inflateTank = createShermanTank(true);
    this.inflateTank.root.position.set(8.2, 0, -86);
    this.inflateTank.root.rotation.y = 0.35;
    R.add(this.inflateTank.root);

    this.compressor = createCompressor();
    this.compressor.root.position.set(4.9, 0, -86);
    R.add(this.compressor.root);

    // 4. Zone B Sloppy Camo Pad ([40, 0, -86])
    this.camoTank = createShermanTank(true);
    this.camoTank.root.position.set(40, 0, -86);
    this.camoTank.root.rotation.y = 0.22;
    R.add(this.camoTank.root);
    const camoRig = createCamoRig();
    camoRig.position.set(40, 0, -86);
    R.add(camoRig);

    // 5. Zone B German Recon Plane (Shot 7)
    this.reconPlane = createReconPlane();
    this.reconPlane.root.position.set(22, 16, -88);
    this.reconPlane.root.rotation.y = Math.PI / 2;
    this.reconPlane.root.visible = false;
    R.add(this.reconPlane.root);

    // 6. Zone B Night 500W Sound Trucks ([24, 0, -106] & [17.5, 0, -108])
    this.soundTruck1 = createSoundTruck();
    this.soundTruck1.root.position.set(24, 0, -106);
    this.soundTruck1.root.rotation.y = 0.25;
    R.add(this.soundTruck1.root);

    this.soundTruck2 = createSoundTruck();
    this.soundTruck2.root.position.set(17.5, 0, -108);
    this.soundTruck2.root.rotation.y = -0.18;
    R.add(this.soundTruck2.root);

    // 7. Zone B Night Radio Tent + Morse Mast ([44, 0, -108])
    this.radioTent = createRadioTent();
    this.radioTent.root.position.set(44, 0, -108);
    R.add(this.radioTent.root);

    // 8. Zone C Frontline Ridge: Ghost Army decoys on right (x=-66) vs German Panzers on left (x=-96)
    for (const [tx, tz] of [[-65, -81], [-68, -89], [-63, -95]] as const) {
      const dt = createShermanTank(true);
      dt.root.position.set(tx, 0, tz);
      dt.root.rotation.y = -Math.PI / 2 + 0.15;
      R.add(dt.root);
    }
    for (const [px, pz] of [[-96, -86], [-99, -93], [-93, -98]] as const) {
      const pzTank = createPanzerTank();
      pzTank.position.set(px, 0, pz);
      pzTank.rotation.y = Math.PI / 2 - 0.15;
      this.panzers.push(pzTank);
      R.add(pzTank);
    }

    // 9. Zone D Confirmation Bias Spotlight Stage ([130, 0, 0])
    const spotDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 8.5).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: spotTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    spotDisc.position.set(130, 0.38, 0);
    spotDisc.layers.set(NOINK);
    R.add(spotDisc);

    this.miniTank = createShermanTank(true);
    this.miniTank.root.scale.setScalar(0.55);
    this.miniTank.root.position.set(130.8, 0.35, 0);
    this.miniTank.root.rotation.y = 0.6;
    R.add(this.miniTank.root);

    this.magnifier = createMagnifier();
    this.magnifier.scale.setScalar(0.68);
    this.magnifier.position.set(131.0, 2.25, 1.35);
    this.magnifier.rotation.z = -0.35;
    R.add(this.magnifier);

    // 10. Zone E Archive Vault Courtyard ([-130, 0, 55])
    this.vault = createArchiveVault();
    this.vault.root.position.set(-130, 0, 55);
    R.add(this.vault.root);

    // 11. Zone F: Night German Barracks 24 km away ([130, 0, -90]) for Shot 9b bed-bouncing cutaway!
    this.barracks = createGermanBarracks();
    this.barracks.root.position.set(130, 0, -90);
    R.add(this.barracks.root);

    // 12. Zone C: Glowing animated 400m dashed arc between balloon tanks & real Panzers!
    this.gapArc = createGapArc();
    this.gapArc.root.visible = false;
    R.add(this.gapArc.root);

    // 13. Finale: 3 Giant Floating Balloon Sherman Tanks rising peacefully into Normandy sky!
    for (let i = 0; i < 3; i++) {
      const ft = createShermanTank(true);
      ft.root.visible = false;
      R.add(ft.root);
      this.floatTanks.push(ft);
    }

    // 14. 3D Particle Pools: Diesel Exhaust Puffs, Aerial Rush Clouds, Victory Confetti!
    const smokeGeo = new THREE.SphereGeometry(0.45, 10, 8);
    const smokeMat = lam("dieselSmoke", () => ({ color: "#686e78" }));
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(smokeGeo, smokeMat);
      m.visible = false;
      R.add(m);
      this.exhaustPuffs.push(m);
    }

    const cldGeo = new THREE.SphereGeometry(1.0, 12, 8);
    const cldMat = new THREE.MeshBasicMaterial({ color: "#ffe7d4", transparent: true, opacity: 0.72, depthWrite: false });
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(cldGeo, cldMat);
      m.visible = false;
      m.layers.set(NOINK);
      R.add(m);
      this.flyClouds.push(m);
    }

    const confGeo = new THREE.PlaneGeometry(0.24, 0.14);
    const confCols = ["#e84842", "#ffe04a", "#4588e6", "#ffffff", "#58c962"];
    for (let i = 0; i < 42; i++) {
      const cm = new THREE.Mesh(confGeo, new THREE.MeshBasicMaterial({ color: confCols[i % 5], side: THREE.DoubleSide }));
      cm.visible = false;
      cm.layers.set(NOINK);
      R.add(cm);
      this.confetti.push(cm);
    }
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 6) {
      const c = camAt(id, f);
      const x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2];
      const n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1;
    fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az);
    const el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az);
    const hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS;
    const s = SHOTS[id - 1];
    const L = LIGHTS[s.light];
    const K = LOOK[s.light];

    // ---- Camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...c.look);
    cam.rotateZ(c.roll);
    cam.fov = c.fov;
    cam.near = 0.2;
    cam.far = 1500;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const focus = V(...c.look);
    const dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    // ---- Lighting + Sky + Fog ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.3 + 12, 16, 85);
    if (s.light === "golden") Rr = Math.max(Rr, 34);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220);
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat;

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    this.stars.position.copy(cam.position);
    this.stars.visible = s.light === "night";

    untone(L.fog, this.fog.color);
    this.fog.near = L.fogNear;
    this.fog.far = L.fogFar;
    scene.fog = this.fog;
    scene.background = null;

    const showDisc = s.light === "golden" || s.light === "night";
    this.sunDisc.visible = this.sunHalo.visible = showDisc;
    if (showDisc) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 1.5 : 1.8)));
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(s.light === "night" ? new THREE.Color(2.5, 3.0, 4.2) : new THREE.Color(6.0, 4.4, 2.4));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 14 : 24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(s.light === "night" ? 0.8 : 1.3);
    }

    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    // ---- Pose Dynamic WWII Hero Rigs ----

    // Shot 1: Hook tank fierce -> bouncy rubber poke wobble -> graceful smooth balloon float CLEAR of painter!
    this.hookTank.root.visible = id === 1;
    if (id === 1) {
      if (t < HOOK_POKE) {
        this.hookTank.setInflate(1.0, 0.02 * Math.sin(t * 2));
        this.hookTank.root.position.set(0, 0, 0);
        this.hookTank.root.rotation.set(0, 0.42 + 0.03 * Math.sin(t * 1.2), 0);
      } else if (t < HOOK_FLOAT) {
        const dt = t - HOOK_POKE;
        const u = clamp01(dt / 1.15);
        // Comical elastic bounce-house wobble decaying softly into squishy half-deflated balloon (smooth into float!)
        const wobble = Math.sin(dt * 15) * Math.exp(-dt * 0.9);
        this.hookTank.setDeflate(0.42 * smooth(u), wobble * 0.95);
        this.hookTank.root.position.set(0, 0.08 * Math.abs(wobble), 0);
        this.hookTank.root.rotation.set(0, 0.42 + 0.1 * wobble, 0);
      } else {
        const uf = clamp01((t - HOOK_FLOAT) / 1.5);
        const rise = uf * uf * (3 - 2 * uf);
        // Continuous from 0.42 deflate -> gently reinflates plump as buoyant balloon floats CLEAR left-up above cobbles!
        this.hookTank.setDeflate(0.42 * (1 - rise * 0.55), 0.35 * Math.sin((t - HOOK_FLOAT) * 10));
        this.hookTank.root.position.set(-0.65 * rise + 0.35 * Math.sin(uf * 5), rise * 4.8, -0.4 * rise);
        this.hookTank.root.rotation.set(-0.12 * rise, 0.42 + rise * 1.1, 0.2 * Math.sin(uf * 6.5));
      }
    }

    // Shot 4: Compressor spinning + folded rubber tarp morphing smoothly into bouncy Sherman!
    if (id === 4) {
      const u = clamp01((t - INFLATE_START) / (INFLATE_END - INFLATE_START));
      const overshoot = u > 0.72 ? Math.sin(((u - 0.72) / 0.28) * Math.PI * 2) * 0.14 * (1 - u) : 0;
      this.inflateTank.setInflate(smooth(u) + overshoot, Math.sin(t * 14) * 0.1 * (1 - u * 0.45));
      this.compressor.wheel.rotation.z = -t * 20;
      this.compressor.root.position.y = 0.028 * Math.abs(Math.sin(t * 28));
    } else {
      this.inflateTank.setInflate(1.0, 0);
      this.compressor.root.position.y = 0;
    }

    // Shot 5: 4 GIs casually carry full rubber tank overhead down French village lane!
    this.carryTank.root.visible = id === 5;
    if (id === 5) {
      const walkX = -7.0 + ((f - 963) / 187) * 10.5;
      const bounce = 0.09 * Math.abs(Math.sin(t * Math.PI * 2.7));
      this.carryTank.root.position.set(walkX, 2.0 + bounce, 0);
      this.carryTank.root.rotation.set(0.03 * Math.sin(t * 6), Math.PI / 2, 0.04 * Math.cos(t * 5));
      this.carryTank.setInflate(1.0, 0.04 * Math.sin(t * 9));
    }

    // Shot 6 & 8: Sloppy camo tank gently bobbing like an air mattress in the wind!
    this.camoTank.setInflate(1.0, id === 8 ? 0.16 * Math.sin(t * 9) : 0.04 * Math.sin(t * 3));

    // Shot 7: German recon plane flying overhead with spinning propeller + banking sway
    this.reconPlane.root.visible = id === 7;
    if (id === 7) {
      const px = 22 + ((f - 1296) / 164) * 32;
      this.reconPlane.root.position.set(px, 16.0 + 0.3 * Math.sin(t * 3.2), -88);
      this.reconPlane.root.rotation.set(0.06 * Math.sin(t * 2.5), Math.PI / 2, -0.16 + 0.06 * Math.cos(t * 3));
      this.reconPlane.prop.rotation.z = t * 54;
    }
    // Rushing 3D golden clouds zipping past the German recon plane for exhilarating aerial speed!
    const pxNow = 22 + ((f - 1296) / 164) * 32;
    this.flyClouds.forEach((cl, i) => {
      cl.visible = id === 7 && f < 1418;
      if (cl.visible) {
        const u = ((t * 0.55 + i * 0.17) % 1);
        cl.position.set(pxNow + 18 - u * 36, 13.5 + (i % 4) * 2.4, -95 - (i % 3) * 6);
        cl.scale.set(2.4 + (i % 3) * 0.9, 1.0 + (i % 2) * 0.4, 1.6);
      }
    });

    // Shot 9: 500W speaker horns thumping + spinning tape reels + 24 km shaking German barracks cutaway!
    const isNight = s.light === "night";
    const pulse = id === 9 ? 1 + 0.16 * Math.abs(Math.sin(t * 14)) : 1;
    this.soundTruck1.horns.scale.setScalar(pulse);
    this.soundTruck2.horns.scale.setScalar(1 + 0.13 * Math.abs(Math.sin(t * 14 + 0.6)));
    this.soundTruck1.root.position.y = id === 9 ? 0.035 * Math.abs(Math.sin(t * 28)) : 0;
    for (const [ti, tr] of [this.soundTruck1, this.soundTruck2].entries()) {
      tr.beams.forEach((bm) => { bm.visible = isNight; });
      tr.headlights.forEach((hl) => { hl.visible = isNight; });
      tr.reels.forEach((rl, ri) => { rl.rotation.z = -t * (ri ? 9 : 11); });
      tr.rings.forEach((ring, ri) => {
        ring.visible = id === 9 && f < 1632;
        if (ring.visible) {
          const ph = ((t * 1.3 + ri / 3 + ti * 0.4) % 1);
          ring.position.set(0, 3.45 + ph * 1.5, -0.3 + ph * 5.8);
          ring.scale.setScalar(0.6 + ph * 2.5);
          (ring.material as THREE.MeshBasicMaterial).opacity = Math.sin(ph * Math.PI) * 0.72;
        }
      });
    }
    // Zone F German Barracks 24 km away violently shaking to the 500W bass!
    if (id === 9 && f >= 1632) {
      const b1 = Math.abs(Math.sin(t * 14)), b2 = Math.abs(Math.sin(t * 14 + 1.1));
      this.barracks.cots[0].position.y = b1 * 0.24;
      this.barracks.cots[0].rotation.z = Math.sin(t * 22) * 0.08;
      this.barracks.cots[1].position.y = b2 * 0.24;
      this.barracks.cots[1].rotation.z = -Math.sin(t * 22) * 0.08;
      this.barracks.mug.position.y = 0.99 + Math.abs(Math.sin(t * 16 + 0.4)) * 0.55;
      this.barracks.mug.rotation.z = Math.sin(t * 16) * 0.45;
      this.barracks.helmet.position.y = 0.86 + Math.abs(Math.sin(t * 15 + 1.2)) * 0.62;
      this.barracks.helmet.rotation.set(Math.sin(t * 14) * 0.35, t * 4, Math.cos(t * 15) * 0.35);
      this.barracks.lamp.rotation.z = Math.sin(t * 9) * 0.36;
    }

    // Shot 10: Night radio antenna red beacon pulsing + 3D glowing cyan radio wave rings expanding from mast!
    const morseBlink = Math.sin(t * 15) > 0.1 ? 1.0 : 0.15;
    this.radioTent.beacon.scale.setScalar(0.75 + 0.45 * morseBlink);
    this.radioTent.waveRings.forEach((wr, ri) => {
      wr.visible = id === 10;
      if (id === 10) {
        const ph = ((t * 0.95 + ri / 3) % 1);
        wr.scale.setScalar(0.4 + ph * 4.8);
        (wr.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.85;
      }
    });

    // Shot 1b, 11 & 12: German Panzers rumble with billowing diesel smoke + veer off wrong way on Shot 12!
    const turnU = id === 12 ? smooth(clamp01((t - 66.8) / 2.2)) : 0;
    const basePz: [number, number][] = [[-96, -86], [-99, -93], [-93, -98]];
    const pzActive = (id === 1 && f >= 72 && f < 154) || id === 11 || id === 12;
    this.panzers.forEach((pz, i) => {
      const rumble = pzActive ? 0.03 * Math.abs(Math.sin(t * 24 + i)) : 0;
      pz.position.set(basePz[i][0] - turnU * 5.5, rumble, basePz[i][1] - turnU * 9.5);
      pz.rotation.y = Math.PI / 2 - 0.15 + turnU * 1.45;
    });
    // Billowing diesel smoke puffs behind all 3 German Panzers!
    this.exhaustPuffs.forEach((p, i) => {
      p.visible = (id === 1 && f >= 72 && f < 154) || (id === 12 && f < 2068);
      if (p.visible) {
        const pi = i % 3;
        const u = ((t * 1.15 + Math.floor(i / 3) * 0.25 + pi * 0.13) % 1);
        const pz = this.panzers[pi];
        p.position.set(pz.position.x - 2.6 - u * 1.4, 1.35 + u * 2.4, pz.position.z + Math.sin(u * 6 + i) * 0.4);
        p.scale.setScalar((0.35 + u * 1.1) * (1 - u * 0.65));
      }
    });
    // Glowing animated 400m dashed gap arc across the valley on Shot 11!
    this.gapArc.root.visible = id === 11;
    if (id === 11) {
      this.gapArc.dashes.forEach((d, di) => {
        const wave = 0.7 + 0.55 * Math.sin(t * 8 - di * 0.55);
        d.scale.set(1, wave, wave);
      });
    }

    // Shot 13: Confirmation bias giant brass magnifying glass sweeping cleanly IN FRONT of mini tank!
    this.magnifier.position.set(130.9 + 0.35 * Math.sin(t * 1.8), 2.15 + 0.16 * Math.cos(t * 2.2), 2.18);
    this.magnifier.rotation.z = -0.26 + 0.12 * Math.sin(t * 1.5);
    this.miniTank.root.rotation.y = 0.6 + t * 0.32;

    // Shot 14: 42 Fluttering 3D Colorful Victory Confetti Petals cascading over the 25,000 cheering soldiers!
    this.confetti.forEach((cf, i) => {
      cf.visible = id === 14;
      if (cf.visible) {
        const u = ((t * 0.45 + (i * 0.193) % 1) % 1);
        const x0 = -81.5 + ((i * 7.3) % 10.5);
        const z0 = -60.5 - ((i * 5.7) % 13.5);
        cf.position.set(x0 + Math.sin(t * 3 + i) * 0.65, 7.2 - u * 7.2, z0 + Math.cos(t * 2.4 + i) * 0.5);
        cf.rotation.set(t * 4 + i, t * 5.5 + i * 2, t * 3);
      }
    });

    // Shot 15: Archive vault slams shut -> 50-year cobweb + fluttering 1945->1996 calendar pages -> 1996 dossier explosion!
    if (id === 15) {
      if (t < VAULT_SLAM) {
        const u = smooth(clamp01((t - (VAULT_SLAM - 0.35)) / 0.35));
        this.vault.shackle.position.y = 0.72 - 0.30 * u;
        this.vault.padlock.rotation.z = 0;
        this.vault.seal.scale.setScalar(0.01);
        (this.vault.cobweb.material as THREE.MeshBasicMaterial).opacity = 0;
        (this.vault.glow.material as THREE.MeshBasicMaterial).opacity = 0;
        this.vault.pages.forEach((pg) => { pg.visible = false; });
        this.vault.folders.forEach((fl) => { fl.visible = false; });
      } else if (t < VAULT_OPEN) {
        this.vault.shackle.position.y = 0.42;
        this.vault.padlock.rotation.z = 0;
        const sealU = smooth(clamp01((t - VAULT_SLAM) / 0.22));
        const waitU = clamp01((t - VAULT_SLAM) / (VAULT_OPEN - VAULT_SLAM));
        this.vault.seal.scale.setScalar(sealU);
        (this.vault.cobweb.material as THREE.MeshBasicMaterial).opacity = smooth(waitU) * 0.88;
        (this.vault.glow.material as THREE.MeshBasicMaterial).opacity = 0;
        this.vault.folders.forEach((fl) => { fl.visible = false; });
        // Fluttering calendar pages 1945 -> 1960 -> 1975 -> 1990 -> 1996 tearing off across the locked vault!
        this.vault.pages.forEach((pg, pi) => {
          const tStart = VAULT_SLAM + 0.35 + pi * 0.62;
          const pu = (t - tStart) / 0.85;
          pg.visible = pu >= 0 && pu <= 1.05;
          if (pg.visible) {
            const c = clamp01(pu);
            const side = pi % 2 === 0 ? 1 : -1;
            pg.position.set(side * c * 2.5 + Math.sin(c * 7) * 0.35, 3.2 - c * 2.1 + Math.sin(c * Math.PI) * 0.8, 1.55 + c * 1.4);
            pg.rotation.set(c * 1.8, side * c * 2.4, side * c * 1.5);
          }
        });
      } else {
        const u = smooth(clamp01((t - VAULT_OPEN) / 0.38));
        const fly = clamp01((t - VAULT_OPEN) / 1.35);
        this.vault.shackle.position.y = 0.42 + 0.42 * u;
        this.vault.padlock.rotation.z = 0.26 * u;
        this.vault.seal.scale.setScalar(Math.max(0.01, 1 - u));
        (this.vault.cobweb.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.88 * (1 - u * 2));
        (this.vault.glow.material as THREE.MeshBasicMaterial).opacity = u * 0.92;
        this.vault.pages.forEach((pg) => { pg.visible = false; });
        const dirs: [number, number, number][] = [
          [-2.3, 2.3, 2.5], [2.4, 2.5, 2.3], [-1.7, 0.9, 3.2], [1.9, 1.1, 2.9], [-0.5, 2.9, 2.6],
          [0.8, 0.4, 3.3], [-2.6, 1.4, 1.9], [2.7, 1.6, 2.1], [-1.1, 2.6, 3.0], [1.2, 2.1, 3.2],
        ];
        this.vault.folders.forEach((fl, fi) => {
          fl.visible = true;
          const d = dirs[fi];
          fl.position.set(d[0] * fly, 2.2 + d[1] * fly - 0.55 * fly * fly, 1.25 + d[2] * fly);
          fl.rotation.set(fly * (1.8 + fi * 0.4), fly * (2.5 - fi * 0.5), fly * (1.4 * (fi % 2 ? 1 : -1)));
          fl.scale.setScalar(Math.min(1, fly * 4));
        });
      }
    } else {
      this.vault.padlock.rotation.z = 0;
      (this.vault.cobweb.material as THREE.MeshBasicMaterial).opacity = 0;
      this.vault.pages.forEach((pg) => { pg.visible = false; });
      this.vault.folders.forEach((fl) => { fl.visible = false; });
    }

    // Shot 16 Finale: 3 Giant Inflatable Sherman Balloon Tanks soaring peacefully into the bright blue sky!
    const finaleOffsets: [number, number, number, number][] = [
      [24, 1.6, -86, 1.0],
      [16.5, 0.6, -92, 0.82],
      [31.5, 1.1, -91, 0.86],
    ];
    this.floatTanks.forEach((ft, fi) => {
      ft.root.visible = id === 16 && f >= 3036;
      if (ft.root.visible) {
        const u = clamp01((f - 3036) / 84);
        const [bx, by, bz, spd] = finaleOffsets[fi];
        ft.root.position.set(bx + 1.1 * Math.sin(u * 4 + fi * 2), by + u * 11.8 * spd, bz);
        ft.root.rotation.set(-0.12 * Math.sin(u * 5 + fi), 0.5 + fi * 0.8 + u * 0.9, 0.14 * Math.sin(u * 3.5 + fi));
        ft.setInflate(1.0, 0.08 * Math.sin(t * 6 + fi));
      }
    });

    // ---- 2D Cartoon Cast & Comic FX ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stageCast(id, t, f, { pos: cam.position, right, sun: sunDir });

    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 4.0))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [360, 600, 0.6];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;

    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h) + 1))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else {
        e.mesh.quaternion.copy(cam.quaternion);
        e.mesh.rotateZ(p.rot ?? 0);
      }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;

    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();

    return focus;
  }
}
