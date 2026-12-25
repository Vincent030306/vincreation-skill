// Full 3D Interconnected St. Jude Asylum — Ward B Environment + Gaunt PS1 Entity Rig + Handheld Flashlight
import * as THREE from "three";
import {
  makeCeilingTileTex,
  makeCrtMonitorTex,
  makeEntityFaceTex,
  makeHospitalTileTex,
  makeHospitalWallTex,
  makeRustedMetalDoorTex,
  makeSignTex,
  makeStainedSheetTex,
} from "./textures";

export interface WardBWorldRig {
  root: THREE.Group;
  flashlight: THREE.SpotLight;
  flashlightTarget: THREE.Object3D;
  flashlightBeam: THREE.Mesh;
  doorRightPivot: THREE.Group;
  doorLeftPivot: THREE.Group;
  hangingSign: THREE.Group;
  surgicalLamp: THREE.Group;
  ivStand: THREE.Group;
  stairChain: THREE.Group;
  ceilingTubes: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; light: THREE.PointLight }>;
  alarmLights: THREE.PointLight[];
  alarmDomes: THREE.MeshBasicMaterial[];
  entity: {
    group: THREE.Group;
    head: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
    torso: THREE.Group;
  };
  windowHands: THREE.Group;
  ambientLight: THREE.AmbientLight;
}

function buildGurney(sheetTex: THREE.CanvasTexture, metalMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 2.05), metalMat);
  bedFrame.position.y = 0.85;
  g.add(bedFrame);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.16, 1.96),
    new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.92 })
  );
  mattress.position.y = 0.96;
  g.add(mattress);
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.14, 0.36),
    new THREE.MeshStandardMaterial({ map: sheetTex, color: "#B8B5A8", roughness: 0.95 })
  );
  pillow.position.set(0.05, 1.08, -0.72);
  pillow.rotation.y = 0.14;
  g.add(pillow);
  // Legs + side rails
  for (const [lx, lz] of [[-0.42, -0.92], [0.42, -0.92], [-0.42, 0.92], [0.42, 0.92]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6), metalMat);
    leg.position.set(lx, 0.42, lz);
    g.add(leg);
  }
  for (const sx of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 1.35), metalMat);
    rail.position.set(sx, 1.05, 0.05);
    g.add(rail);
  }
  return g;
}

function buildGauntPs1Entity(sheetTex: THREE.CanvasTexture): WardBWorldRig["entity"] {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: "#5C615A", roughness: 0.90 });
  const gownMat = new THREE.MeshStandardMaterial({ map: sheetTex, color: "#363A34", roughness: 0.96 });
  const darkLimbMat = new THREE.MeshStandardMaterial({ color: "#141816", roughness: 0.96 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#0B0D0C", roughness: 0.98 });
  const faceMat = new THREE.MeshStandardMaterial({ map: makeEntityFaceTex(), color: "#7C827A", roughness: 0.86 });

  // Unnaturally long gaunt lower legs (2.42m tall looming PS1 silhouette!)
  for (const sx of [-0.15, 0.15]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.044, 1.15, 7), darkLimbMat);
    leg.position.set(sx, 0.57, 0);
    group.add(leg);
  }

  // Hunched gaunt torso & organic tattered hospital gown (NO blocky bar shoulders!)
  const torso = new THREE.Group();
  torso.position.set(0, 1.12, 0);
  const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.34, 1.12, 9), gownMat);
  gown.scale.set(1.06, 1.0, 0.72);
  gown.position.y = 0.44;
  torso.add(gown);
  // Organic hunched rounded shoulders (Capsule instead of flat Box!)
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.36, 6, 9), gownMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 0.94, 0.03);
  torso.add(shoulders);

  // Unnaturally long crooked gaunt skeletal arms hanging past the knees!
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.28, 0.92, 0.04);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.66, 6), gownMat);
    upper.position.set(side * 0.04, -0.32, 0);
    upper.rotation.z = side * 0.12;
    arm.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.030, 0.74, 6), skinMat);
    fore.position.set(side * 0.08, -0.94, 0.14);
    fore.rotation.x = -0.32;
    arm.add(fore);
    // Elongated spindly splayed claw fingers
    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.006, 0.24, 5), skinMat);
      finger.position.set(side * 0.08 + f * 0.028, -1.36, 0.26);
      finger.rotation.x = -0.22;
      arm.add(finger);
    }
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Elongated hunched neck + ORGANIC LOW-POLY PS1 SKULL HEAD + draped dark hair strands!
  const head = new THREE.Group();
  head.position.set(0, 1.06, 0.08);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.078, 0.22, 7), skinMat);
  neck.position.y = 0.08;
  neck.rotation.x = 0.16;
  head.add(neck);

  // Low-poly angular PS1 ovoid skull (9x8 facets -> genuinely eerie Silent Hill 1 / Mandela uncanny head!)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.195, 10, 9), faceMat);
  skull.scale.set(0.84, 1.24, 0.92);
  skull.rotation.y = -Math.PI / 2; // Align sphere front UV seam cleanly to +Z!
  skull.position.set(0, 0.34, 0.04);
  head.add(skull);

  // Tangled matte-black ragged hair cap & strands framing the sunken pale face!
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.205, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hairCap.scale.set(0.88, 1.22, 0.96);
  hairCap.position.set(0, 0.37, 0.01);
  head.add(hairCap);
  for (const hx of [-0.15, -0.11, 0.11, 0.15]) {
    const strand = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.38, 5), hairMat);
    strand.position.set(hx, 0.24, 0.06);
    strand.rotation.z = Math.PI + hx * 0.5;
    head.add(strand);
  }

  // Deep hollow black eye sockets & tiny eerie pale pinprick pupils catching the flashlight!
  const socketMat = new THREE.MeshBasicMaterial({ color: "#030404" });
  const eyePinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.7, 1.55), toneMapped: false });
  for (const ex of [-0.062, 0.062]) {
    const sock = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), socketMat);
    sock.scale.set(0.9, 1.2, 0.5);
    sock.position.set(ex, 0.37, 0.195);
    head.add(sock);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), eyePinMat);
    pin.position.set(ex, 0.37, 0.215);
    head.add(pin);
  }
  // Tall gaping silent black jaw void
  const mouthVoid = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), socketMat);
  mouthVoid.scale.set(0.68, 1.65, 0.45);
  mouthVoid.position.set(0, 0.23, 0.185);
  head.add(mouthVoid);

  torso.add(head);
  group.add(torso);
  return { group, head, leftArm, rightArm, torso };
}

export function buildWardBWorld(): WardBWorldRig {
  const root = new THREE.Group();

  // Low institutional ambient (never crush to 0 so PS1 dithering reads crisply!)
  const ambientLight = new THREE.AmbientLight(0x223028, 0.62);
  root.add(ambientLight);

  // Handheld Halogen Camcorder Flashlight + Volumetric Dust Beam Cone!
  const flashlight = new THREE.SpotLight(0xeefce8, 52, 28, Math.PI / 4.2, 0.58, 1.28);
  const flashlightTarget = new THREE.Object3D();
  flashlight.target = flashlightTarget;
  root.add(flashlight, flashlightTarget);

  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; void main() {
      float fade = smoothstep(0.0, 0.85, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
      float soft = pow(max(sin(clamp(vUv.x, 0.0, 1.0) * 3.14159), 0.0), 1.6);
      gl_FragColor = vec4(vec3(0.75, 0.94, 0.82), fade * soft * 0.11);
    }`,
  });
  const flashlightBeam = new THREE.Mesh(new THREE.ConeGeometry(1.45, 7.5, 16, 1, true), beamMat);
  root.add(flashlightBeam);

  // Shared PS1 Materials
  const floorTex = makeHospitalTileTex(4, 16);
  const wallTex = makeHospitalWallTex(10, 1);
  const shortWallTex = makeHospitalWallTex(3, 1);
  const ceilTex = makeCeilingTileTex(3, 14);
  const doorTex = makeRustedMetalDoorTex();
  const sheetTex = makeStainedSheetTex();

  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.36, metalness: 0.12 });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.88 });
  const shortWallMat = new THREE.MeshStandardMaterial({ map: shortWallTex, roughness: 0.88 });
  const ceilMat = new THREE.MeshStandardMaterial({ map: ceilTex, roughness: 0.92 });
  const metalMat = new THREE.MeshStandardMaterial({ color: "#4D5652", roughness: 0.52, metalness: 0.62 });
  const rustMat = new THREE.MeshStandardMaterial({ color: "#4A362C", roughness: 0.82, metalness: 0.45 });
  const darkDeskMat = new THREE.MeshStandardMaterial({ color: "#363A35", roughness: 0.78 });

  // ==================== 1. MAIN SHELL (RECEPTION Z:+8..+1 & CORRIDOR Z:+1..-22) ====================
  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 31.0), floorMat);
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.position.set(0, 0, -7.0);
  root.add(mainFloor);

  const mainCeil = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 31.0), ceilMat);
  mainCeil.rotation.x = Math.PI / 2;
  mainCeil.position.set(0, 3.95, -7.0);
  root.add(mainCeil);

  // Continuous Left Wall (x = -2.2, z = +8.5 to -22.5)
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(31.0, 3.95), wallMat);
  leftWall.position.set(-2.2, 1.975, -7.0);
  leftWall.rotation.y = Math.PI / 2;
  root.add(leftWall);

  // Right Wall Split around Room 204 Doorway & Observation Glass Window (z = -10.2 to -14.2)!
  const rightWallFront = new THREE.Mesh(new THREE.PlaneGeometry(18.7, 3.95), wallMat);
  rightWallFront.position.set(2.2, 1.975, -0.85);
  rightWallFront.rotation.y = -Math.PI / 2;
  root.add(rightWallFront);

  const rightWallBack = new THREE.Mesh(new THREE.PlaneGeometry(8.3, 3.95), shortWallMat);
  rightWallBack.position.set(2.2, 1.975, -18.35);
  rightWallBack.rotation.y = -Math.PI / 2;
  root.add(rightWallBack);

  // Room 204 Observation Window Partition (z = -11.9 to -14.2) with lower wall + upper lintel + frosted glass!
  const winLower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 2.35), shortWallMat);
  winLower.position.set(2.2, 0.575, -13.05);
  root.add(winLower);
  const winUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 4.05), shortWallMat);
  winUpper.position.set(2.2, 3.325, -12.2);
  root.add(winUpper);
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 1.55),
    new THREE.MeshStandardMaterial({ color: "#8DB8A6", transparent: true, opacity: 0.24, roughness: 0.22, metalness: 0.35, side: THREE.DoubleSide })
  );
  winGlass.position.set(2.2, 1.92, -13.05);
  winGlass.rotation.y = -Math.PI / 2;
  root.add(winGlass);
  // Steel window mullions
  for (const wz of [-11.92, -13.05, -14.18]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.6, 0.06), metalMat);
    mull.position.set(2.2, 1.92, wz);
    root.add(mull);
  }

  // Rear Reception Wall behind spawn (z = +8.5)
  const rearWall = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.95), shortWallMat);
  rearWall.position.set(0, 1.975, 8.5);
  rearWall.rotation.y = Math.PI;
  root.add(rearWall);

  // ==================== 2. RECEPTION AREA (ACT 2: Z = +7.5 -> +1.0) ====================
  // Grimy reception counter on left with glowing CRT monitor
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 2.4), darkDeskMat);
  desk.position.set(-1.62, 0.525, 4.3);
  root.add(desk);
  const deskCrtBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.46), metalMat);
  deskCrtBody.position.set(-1.55, 1.28, 4.05);
  deskCrtBody.rotation.y = 0.45;
  root.add(deskCrtBody);
  const deskCrtScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.34),
    new THREE.MeshBasicMaterial({ map: makeCrtMonitorTex("CAM-02", true), toneMapped: false })
  );
  deskCrtScreen.position.set(-1.44, 1.28, 4.26);
  deskCrtScreen.rotation.y = 0.45;
  root.add(deskCrtScreen);
  const crtGlow = new THREE.PointLight(0x52ff96, 3.5, 5.5, 1.6);
  crtGlow.position.set(-1.1, 1.4, 4.2);
  root.add(crtGlow);

  // Overturned metal folding chair on right
  const chair = new THREE.Group();
  chair.position.set(1.38, 0.25, 3.25);
  chair.rotation.set(0.3, -0.5, 1.45);
  chair.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.55), rustMat));
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.06), rustMat);
  cBack.position.set(0, 0.3, -0.25);
  chair.add(cBack);
  root.add(chair);

  // Hanging swaying "WARD B — AUTHORIZED ONLY" sign above reception
  const hangingSign = new THREE.Group();
  hangingSign.position.set(0, 3.88, 2.35);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ map: makeSignTex("WARD B", "AUTHORIZED PERSONNEL ONLY", "#242A26", "#D9D6C5"), roughness: 0.78 })
  );
  signBoard.position.y = -0.82;
  hangingSign.add(signBoard);
  for (const cx of [-0.85, 0.85]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 5), metalMat);
    chain.position.set(cx, -0.26, 0);
    hangingSign.add(chain);
  }
  root.add(hangingSign);

  // Glowing Red "EXIT" Sign above the Ward B Double Steel Doors (z = +1.0)
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.32, 0.14),
    new THREE.MeshBasicMaterial({ map: makeSignTex("EXIT", "", "#8A0E0E", "#FFE0E0"), toneMapped: false })
  );
  exitSign.position.set(0, 3.45, 1.08);
  root.add(exitSign);
  const exitGlow = new THREE.PointLight(0xff2222, 7.5, 7.5, 1.5);
  exitGlow.position.set(0, 3.35, 1.35);
  root.add(exitGlow);

  // Partition frame & hinged Double Rusted Steel Doors separating Reception from Ward B Corridor (z = +1.0)
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.15, 0.24), shortWallMat);
  doorHeader.position.set(0, 3.38, 1.0);
  root.add(doorHeader);
  for (const sx of [-1.72, 1.72]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.85, 0.24), shortWallMat);
    jamb.position.set(sx, 1.425, 1.0);
    root.add(jamb);
  }
  const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.65, metalness: 0.45 });
  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-1.22, 0, 1.0);
  const doorLeft = new THREE.Mesh(new THREE.BoxGeometry(1.20, 2.78, 0.09), doorMat);
  doorLeft.position.set(0.60, 1.39, 0);
  doorLeftPivot.add(doorLeft);
  root.add(doorLeftPivot);

  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(1.22, 0, 1.0);
  const doorRight = new THREE.Mesh(new THREE.BoxGeometry(1.20, 2.78, 0.09), doorMat);
  doorRight.position.set(-0.60, 1.39, 0);
  doorRightPivot.add(doorRight);
  root.add(doorRightPivot);

  // ==================== 3. MAIN CORRIDOR PROPS, LIGHTS & DEAD-END GATE (Z: +1 -> -22) ====================
  // 5 Ceiling Fluorescent Tubes + PointLights (individually controllable for flicker & sequential blackout!)
  const ceilingTubes: WardBWorldRig["ceilingTubes"] = [];
  const tubeZs = [-1.8, -6.2, -10.8, -15.4, -19.8];
  for (const tz of tubeZs) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.10, 0.34), metalMat);
    housing.position.set(0, 3.88, tz);
    root.add(housing);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.65, 1.48), toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.20), mat);
    mesh.position.set(0, 3.81, tz);
    root.add(mesh);
    const light = new THREE.PointLight(0xc2edd6, 9.5, 10.5, 1.6);
    light.position.set(0, 3.55, tz);
    root.add(light);
    ceilingTubes.push({ mesh, mat, light });
  }

  // 2 Wall-Mounted Crimson Emergency Alarm Strobe Beacons (activated in Acts 6 & 7!)
  const alarmLights: THREE.PointLight[] = [];
  const alarmDomes: THREE.MeshBasicMaterial[] = [];
  for (const [ax, az] of [[-2.08, -7.2], [2.08, -16.8], [4.5, -10.2]]) {
    const domeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.04, 0.04), toneMapped: false });
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.20, 8), domeMat);
    dome.position.set(ax, 3.25, az);
    root.add(dome);
    const aLight = new THREE.PointLight(0xff1414, 0, 14, 1.4);
    aLight.position.set(ax + (ax < 0 ? 0.35 : -0.35), 3.15, az);
    root.add(aLight);
    alarmLights.push(aLight);
    alarmDomes.push(domeMat);
  }

  // Corridor Gurneys, Swaying IV Stand & Overturned Trays
  const gurney1 = buildGurney(sheetTex, metalMat);
  gurney1.position.set(-1.38, 0, -4.6);
  gurney1.rotation.y = 0.08;
  root.add(gurney1);

  const gurney2 = buildGurney(sheetTex, metalMat);
  gurney2.position.set(1.26, 0, -16.4);
  gurney2.rotation.y = -0.32;
  root.add(gurney2);

  // Swaying IV Drip Stand
  const ivStand = new THREE.Group();
  ivStand.position.set(1.48, 0, -8.1);
  const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.05, 6), metalMat);
  ivPole.position.y = 1.02;
  ivStand.add(ivPole);
  const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 6), metalMat);
  ivBase.position.y = 0.04;
  ivStand.add(ivBase);
  const ivBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.07),
    new THREE.MeshStandardMaterial({ color: "#9BC4B4", transparent: true, opacity: 0.72, roughness: 0.3 })
  );
  ivBag.position.set(0.14, 1.85, 0);
  ivStand.add(ivBag);
  root.add(ivStand);

  // Wet dark puddle on linoleum floor
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 14),
    new THREE.MeshStandardMaterial({ color: "#121C16", roughness: 0.06, metalness: 0.85 })
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(-0.2, 0.015, -9.2);
  root.add(puddle);

  // Dead-End Chained Iron Stairwell Gate at Z = -22.0 (Act 7!)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -22.0);
  const gateBack = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.0), new THREE.MeshBasicMaterial({ color: "#030504" }));
  gateBack.position.set(0, 2.0, -0.5);
  gateGroup.add(gateBack);
  for (let bx = -1.9; bx <= 1.95; bx += 0.28) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.85, 6), rustMat);
    bar.position.set(bx, 1.92, 0);
    gateGroup.add(bar);
  }
  for (const by of [1.2, 2.5]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.08), rustMat);
    cross.position.set(0, by, 0.02);
    gateGroup.add(cross);
  }
  const noExitSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.56, 0.08),
    new THREE.MeshStandardMaterial({ map: makeSignTex("NO EXIT", "STAIRWELL CONDEMNED", "#4E1414", "#F2DFC4"), roughness: 0.85 })
  );
  noExitSign.position.set(0, 2.15, 0.08);
  gateGroup.add(noExitSign);

  const stairChain = new THREE.Group();
  stairChain.position.set(0, 1.48, 0.12);
  for (let i = -5; i <= 5; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 10), metalMat);
    link.position.set(i * 0.075, Math.abs(i) * 0.012, 0);
    link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
    stairChain.add(link);
  }
  const padlock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.07), rustMat);
  padlock.position.set(0, -0.10, 0.03);
  stairChain.add(padlock);
  gateGroup.add(stairChain);
  root.add(gateGroup);

  // ==================== 4. ROOM 204: OBSERVATION & CCTV SURVEILLANCE ROOM (ACTS 5 & 6) ====================
  const roomFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.2), floorMat);
  roomFloor.rotation.x = -Math.PI / 2;
  roomFloor.position.set(4.9, 0, -12.0);
  root.add(roomFloor);
  const roomCeil = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.2), ceilMat);
  roomCeil.rotation.x = Math.PI / 2;
  roomCeil.position.set(4.9, 3.95, -12.0);
  root.add(roomCeil);

  // Room 204 Back, North, & South Walls
  const rBack = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.95), shortWallMat);
  rBack.position.set(7.4, 1.975, -12.0);
  rBack.rotation.y = -Math.PI / 2;
  root.add(rBack);
  const rNorth = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.95), shortWallMat);
  rNorth.position.set(4.8, 1.975, -9.6);
  rNorth.rotation.y = Math.PI;
  root.add(rNorth);
  const rSouth = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.95), shortWallMat);
  rSouth.position.set(4.8, 1.975, -14.4);
  root.add(rSouth);

  // 4-Monitor Live Green CRT Security Desk along Room 204 Back Wall (x = +6.55, z = -12.0)!
  const cctvConsole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.96, 3.2), darkDeskMat);
  cctvConsole.position.set(6.75, 0.48, -12.0);
  root.add(cctvConsole);
  const monConfigs: Array<[string, boolean, number, number]> = [
    ["CAM-01", false, -12.95, 1.32],
    ["CAM-02", true, -12.15, 1.32],
    ["CAM-03", false, -11.35, 1.32],
    ["CAM-04", true, -12.15, 1.96],
  ];
  for (const [label, hasEnt, mz, my] of monConfigs) {
    const casing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.54, 0.68), metalMat);
    casing.position.set(6.72, my, mz);
    root.add(casing);
    const scr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.44),
      new THREE.MeshBasicMaterial({ map: makeCrtMonitorTex(label, hasEnt), toneMapped: false })
    );
    scr.position.set(6.43, my, mz);
    scr.rotation.y = -Math.PI / 2;
    root.add(scr);
  }
  const cctvLight = new THREE.PointLight(0x4eff96, 8.5, 7.5, 1.5);
  cctvLight.position.set(5.8, 1.8, -12.1);
  root.add(cctvLight);

  // Swinging Surgical Operating Lamp hanging in center of Room 204
  const surgicalLamp = new THREE.Group();
  surgicalLamp.position.set(4.6, 3.95, -12.1);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), metalMat);
  stem.position.y = -0.55;
  surgicalLamp.add(stem);
  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.22, 10), metalMat);
  dish.position.y = -1.15;
  surgicalLamp.add(dish);
  const dishBulb = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 2.0, 1.85), toneMapped: false })
  );
  dishBulb.rotation.x = Math.PI / 2;
  dishBulb.position.y = -1.26;
  surgicalLamp.add(dishBulb);
  const sLight = new THREE.PointLight(0xc4f0dc, 9.0, 8.5, 1.5);
  sLight.position.y = -1.45;
  surgicalLamp.add(sLight);
  root.add(surgicalLamp);

  // ==================== 5. WINDOW-TAP HANDS RIG & GAUNT PS1 ENTITY ====================
  // Two Gaunt Pale Hands + Terrifying Looming Skull pressed directly against Room 204 frosted glass (Act 6!)
  const windowHands = new THREE.Group();
  windowHands.position.set(2.05, 1.76, -13.05);
  windowHands.rotation.y = Math.PI / 2;
  windowHands.visible = false;
  const palmMat = new THREE.MeshStandardMaterial({ color: "#72786F", roughness: 0.82 });
  const sockDark = new THREE.MeshBasicMaterial({ color: "#030404" });
  const pinGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.8, 1.65), toneMapped: false });
  for (const hx of [-0.38, 0.38]) {
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.24, 0.05), palmMat);
    palm.position.set(hx, -0.08, 0.08);
    windowHands.add(palm);
    for (let f = -2; f <= 2; f++) {
      const fing = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, 0.22, 5), palmMat);
      fing.position.set(hx + f * 0.036, 0.13 - Math.abs(f) * 0.015, 0.08);
      windowHands.add(fing);
    }
  }
  const winSkull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 9), palmMat);
  winSkull.scale.set(0.84, 1.28, 0.92);
  winSkull.position.set(0, 0.14, -0.14);
  windowHands.add(winSkull);
  for (const ex of [-0.07, 0.07]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), sockDark);
    s.scale.set(0.9, 1.25, 0.5);
    s.position.set(ex, 0.18, 0.05);
    windowHands.add(s);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), pinGlow);
    p.position.set(ex, 0.18, 0.075);
    windowHands.add(p);
  }
  const winMouth = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), sockDark);
  winMouth.scale.set(0.68, 1.75, 0.45);
  winMouth.position.set(0, 0.01, 0.04);
  windowHands.add(winMouth);
  root.add(windowHands);

  // Main Animated Gaunt PS1 Entity Rig
  const entity = buildGauntPs1Entity(sheetTex);
  entity.group.position.set(0, 0, -18.5);
  root.add(entity.group);

  return {
    root,
    flashlight,
    flashlightTarget,
    flashlightBeam,
    doorRightPivot,
    doorLeftPivot,
    hangingSign,
    surgicalLamp,
    ivStand,
    stairChain,
    ceilingTubes,
    alarmLights,
    alarmDomes,
    entity,
    windowHands,
    ambientLight,
  };
}
