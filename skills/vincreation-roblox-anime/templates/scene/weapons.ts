// Dedicated High-Craft 3D Roblox-Anime Weapon Armory & Summoned Spirit-Blade Array (v3).
// Eliminates segmented "lightsaber sticks" and off-center fingertip clipping:
//  1. Abyssal Demon-King Longsword (continuous contoured obsidian war-blade, twin glowing plasma edges, ricasso fangs, winged guard, rune circuits)
//  2. Inferno Monarch Greatsword (broad jagged volcanic executioner blade inlaid with branching HDR magma cracks & horned crossguard)
//  3. Breakable Hunter Broadsword (full 1.75m notched steel broadsword during clash -> snaps cleanly to jagged broken stub on shatter!)
//  4. Summoned Monarch Spirit-Blade Array (8 floating HDR rune-swords fanning behind Monarch & launching in supersonic bridge volleys!)
import * as THREE from "three";
import { smoothRoundedBox } from "./robloxRig";

/** Kael's Awakened Shadow-Monarch Demon-King Longsword (obsidian core + twin HDR cyan plasma bevels + winged crystal guard). */
export function createAbyssalKatana(): THREE.Group {
  const g = new THREE.Group();

  const obsidianSteel = new THREE.MeshStandardMaterial({
    color: "#0A0D16",
    roughness: 0.24,
    metalness: 0.88,
  });
  const darkSilver = new THREE.MeshStandardMaterial({
    color: "#2A3248",
    roughness: 0.30,
    metalness: 0.85,
  });
  const goldTrim = new THREE.MeshStandardMaterial({
    color: "#D4A43C",
    roughness: 0.32,
    metalness: 0.86,
  });
  const cyanPlasma = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#38F2FF").multiplyScalar(3.2),
    toneMapped: false,
  });
  const violetGlow = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#8B3DFF").multiplyScalar(2.8),
    toneMapped: false,
  });

  // 1. Grip centered at y = 0 (sits dead-center inside Roblox blocky palm!)
  const grip = new THREE.Mesh(
    smoothRoundedBox(0.085, 0.56, 0.115, 0.028, 6),
    new THREE.MeshStandardMaterial({ color: "#141829", roughness: 0.72 })
  );
  g.add(grip);

  // Diamond grip wraps
  for (let i = -2; i <= 2; i++) {
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.125), goldTrim);
    wrap.position.y = i * 0.10;
    wrap.rotation.x = 0.25;
    g.add(wrap);
  }

  // Open Ring Pommel + glowing energy gem
  const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 8, 18), goldTrim);
  pommelRing.position.y = -0.35;
  pommelRing.rotation.y = Math.PI / 2;
  g.add(pommelRing);

  const pommelCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), cyanPlasma);
  pommelCore.position.y = -0.35;
  g.add(pommelCore);

  // 2. Swept Demon-Wing Crossguard + Faceted Core Crystal
  const guardHub = new THREE.Mesh(smoothRoundedBox(0.18, 0.18, 0.30, 0.04, 6), darkSilver);
  guardHub.position.y = 0.32;
  g.add(guardHub);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.26);
  wingShape.lineTo(0.42, 0.48);
  wingShape.lineTo(0.30, 0.30);
  wingShape.lineTo(0.46, 0.28);
  wingShape.lineTo(0.16, 0.18);
  wingShape.lineTo(0, 0.20);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  wingGeo.translate(0, 0.04, -0.04);

  // Align blade width along Z (forward/back cutting edge) and thickness along X!
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, goldTrim);
    wing.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(wing);
  }

  const guardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), cyanPlasma);
  guardGem.scale.set(1.2, 1.3, 0.8);
  guardGem.position.set(0, 0.33, 0);
  g.add(guardGem);

  // 3. Contoured Demon-King War-Blade (outer glowing cyan plasma cutting edge + thicker dark obsidian forged core!)
  // Profile in XY (X -> blade width, Y -> blade length from 0.36 to 2.52), rotated around Y by PI/2 so blade flat faces X!
  const outerProfile = new THREE.Shape();
  outerProfile.moveTo(-0.15, 0.36);
  outerProfile.lineTo(-0.24, 0.54); // Lower ricasso fang
  outerProfile.lineTo(-0.14, 0.62);
  outerProfile.lineTo(-0.19, 0.78); // Second fang
  outerProfile.lineTo(-0.12, 0.86);
  outerProfile.lineTo(-0.16, 1.82); // Flared war-blade belly
  outerProfile.lineTo(0.0, 2.54);   // Razor needle tip
  outerProfile.lineTo(0.16, 1.82);
  outerProfile.lineTo(0.12, 0.86);
  outerProfile.lineTo(0.19, 0.78);
  outerProfile.lineTo(0.14, 0.62);
  outerProfile.lineTo(0.24, 0.54);
  outerProfile.lineTo(0.15, 0.36);
  outerProfile.closePath();

  const edgeGeo = new THREE.ExtrudeGeometry(outerProfile, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  edgeGeo.translate(0, 0, -0.009);
  const plasmaBlade = new THREE.Mesh(edgeGeo, cyanPlasma);
  plasmaBlade.rotation.y = Math.PI / 2;
  g.add(plasmaBlade);

  // Inner thicker dark-obsidian steel fuller body (leaves razor-sharp glowing cyan cutting edges exposed!)
  const coreProfile = new THREE.Shape();
  coreProfile.moveTo(-0.10, 0.36);
  coreProfile.lineTo(-0.15, 0.54);
  coreProfile.lineTo(-0.09, 0.64);
  coreProfile.lineTo(-0.11, 1.78);
  coreProfile.lineTo(0.0, 2.34);
  coreProfile.lineTo(0.11, 1.78);
  coreProfile.lineTo(0.09, 0.64);
  coreProfile.lineTo(0.15, 0.54);
  coreProfile.lineTo(0.10, 0.36);
  coreProfile.closePath();

  const coreGeo = new THREE.ExtrudeGeometry(coreProfile, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  coreGeo.translate(0, 0, -0.026);
  const obsidianCore = new THREE.Mesh(coreGeo, obsidianSteel);
  obsidianCore.rotation.y = Math.PI / 2;
  obsidianCore.castShadow = true;
  g.add(obsidianCore);

  // Engraved glowing runic circuit channel + cross-runes along the obsidian flat!
  const spineChannel = new THREE.Mesh(new THREE.BoxGeometry(0.092, 1.48, 0.026), violetGlow);
  spineChannel.position.set(0, 1.24, 0);
  g.add(spineChannel);

  for (let i = 0; i < 5; i++) {
    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.028, 0.13), cyanPlasma);
    rune.position.set(0, 0.72 + i * 0.27, 0);
    rune.rotation.x = i % 2 === 0 ? 0.42 : -0.42;
    g.add(rune);
  }

  return g;
}

/** Valkor's Colossal Volcanic Obsidian-Magma Greatsword (#12 Fire Monarch branching lava cracks!). */
export function createMoltenGreatsword(): THREE.Group {
  const g = new THREE.Group();
  const volcanicIron = new THREE.MeshStandardMaterial({
    color: "#111218",
    roughness: 0.34,
    metalness: 0.82,
  });
  const moltenGold = new THREE.MeshStandardMaterial({
    color: "#CF9226",
    roughness: 0.30,
    metalness: 0.86,
  });
  const lavaHDR = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FF5814").multiplyScalar(3.5),
    toneMapped: false,
  });

  // Heavy two-handed leather grip + spiked pommel
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.078, 0.72, 12),
    new THREE.MeshStandardMaterial({ color: "#261610", roughness: 0.82 })
  );
  g.add(grip);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), moltenGold);
  pommel.position.y = -0.44;
  g.add(pommel);

  // Horned Volcanic Crossguard
  const guardBlock = new THREE.Mesh(smoothRoundedBox(0.24, 0.26, 0.48, 0.05, 6), volcanicIron);
  guardBlock.position.y = 0.42;
  g.add(guardBlock);

  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(smoothRoundedBox(0.16, 0.16, 0.58, 0.03, 6), moltenGold);
    horn.position.set(0, 0.52, s * 0.40);
    horn.rotation.x = -s * 0.38;
    g.add(horn);
  }
  const heartGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lavaHDR);
  heartGem.position.set(0, 0.44, 0);
  g.add(heartGem);

  // Colossal Jagged Executioner Blade (oriented in YZ plane so flat faces X, edge faces ±Z)
  const bShape = new THREE.Shape();
  bShape.moveTo(-0.24, 0.48);
  bShape.lineTo(-0.34, 0.76);
  bShape.lineTo(-0.23, 0.88);
  bShape.lineTo(-0.32, 1.38);
  bShape.lineTo(-0.22, 1.50);
  bShape.lineTo(-0.28, 2.35);
  bShape.lineTo(0.0, 2.98);
  bShape.lineTo(0.28, 2.35);
  bShape.lineTo(0.22, 1.50);
  bShape.lineTo(0.32, 1.38);
  bShape.lineTo(0.23, 0.88);
  bShape.lineTo(0.34, 0.76);
  bShape.lineTo(0.24, 0.48);
  bShape.closePath();

  // Blazing molten outer cutting edge
  const edgeGeo = new THREE.ExtrudeGeometry(bShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.016,
    bevelSegments: 1,
  });
  edgeGeo.translate(0, 0, -0.012);
  const edgeMesh = new THREE.Mesh(edgeGeo, lavaHDR);
  edgeMesh.rotation.y = Math.PI / 2;
  g.add(edgeMesh);

  // Heavy dark volcanic iron core slab
  const coreShape = new THREE.Shape();
  coreShape.moveTo(-0.18, 0.48);
  coreShape.lineTo(-0.22, 2.28);
  coreShape.lineTo(0.0, 2.76);
  coreShape.lineTo(0.22, 2.28);
  coreShape.lineTo(0.18, 0.48);
  coreShape.closePath();
  const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  coreGeo.translate(0, 0, -0.0375);
  const coreMesh = new THREE.Mesh(coreGeo, volcanicIron);
  coreMesh.rotation.y = Math.PI / 2;
  coreMesh.castShadow = true;
  g.add(coreMesh);

  // Branching HDR magma cracks inlaid across both flats of the black blade (#12!)
  const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.128, 1.92, 0.048), lavaHDR);
  fuller.position.set(0, 1.54, 0);
  g.add(fuller);

  for (let i = 0; i < 6; i++) {
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.036, 0.30), lavaHDR);
    crack.position.set(0, 0.82 + i * 0.30, (i % 2 === 0 ? 1 : -1) * 0.05);
    crack.rotation.x = i % 2 === 0 ? 0.48 : -0.48;
    g.add(crack);
  }

  return g;
}

export type BreakableSword = {
  group: THREE.Group;
  setState: (mode: "intact" | "cracking" | "broken") => void;
};

/** Kael's Hunter Broadsword: full 1.80m steel blade during parry clash -> glows with stress cracks -> snaps cleanly on shatter! */
export function createBreakableHunterSword(): BreakableSword {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: "#9AA8BC", roughness: 0.26, metalness: 0.88 });
  const darkGuard = new THREE.MeshStandardMaterial({ color: "#323846", roughness: 0.45, metalness: 0.78 });
  const stressCrackMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FF8824").multiplyScalar(3.2),
    toneMapped: false,
  });

  // Grip & crossguard
  const grip = new THREE.Mesh(
    smoothRoundedBox(0.075, 0.52, 0.10, 0.025, 6),
    new THREE.MeshStandardMaterial({ color: "#2D1E17", roughness: 0.82 })
  );
  group.add(grip);

  const pommel = new THREE.Mesh(smoothRoundedBox(0.12, 0.10, 0.14, 0.03, 6), darkGuard);
  pommel.position.y = -0.30;
  group.add(pommel);

  const cross = new THREE.Mesh(smoothRoundedBox(0.14, 0.11, 0.54, 0.03, 6), darkGuard);
  cross.position.y = 0.28;
  group.add(cross);

  // Base broken half-blade (always present)
  const stubShape = new THREE.Shape();
  stubShape.moveTo(-0.12, 0.32);
  stubShape.lineTo(-0.12, 0.86);
  stubShape.lineTo(-0.03, 0.75);
  stubShape.lineTo(0.04, 0.92);
  stubShape.lineTo(0.12, 0.80);
  stubShape.lineTo(0.12, 0.32);
  stubShape.closePath();
  const stubGeo = new THREE.ExtrudeGeometry(stubShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  stubGeo.translate(0, 0, -0.018);
  const stubMesh = new THREE.Mesh(stubGeo, steelMat);
  stubMesh.rotation.y = Math.PI / 2;
  group.add(stubMesh);

  // Upper intact steel broadsword section (visible before Shot 9 shatter!)
  const upperGroup = new THREE.Group();
  const upShape = new THREE.Shape();
  upShape.moveTo(-0.12, 0.74);
  upShape.lineTo(-0.11, 1.56);
  upShape.lineTo(0.0, 1.88);
  upShape.lineTo(0.11, 1.56);
  upShape.lineTo(0.12, 0.74);
  upShape.closePath();
  const upGeo = new THREE.ExtrudeGeometry(upShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  upGeo.translate(0, 0, -0.018);
  const upMesh = new THREE.Mesh(upGeo, steelMat);
  upMesh.rotation.y = Math.PI / 2;
  upperGroup.add(upMesh);

  // Glowing stress-fracture seams during Shot 8 strain right before shattering!
  const stressGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.025, 0.22), stressCrackMat);
    cr.position.set(0, 0.85 + i * 0.22, 0);
    cr.rotation.x = i % 2 === 0 ? 0.45 : -0.45;
    stressGroup.add(cr);
  }
  upperGroup.add(stressGroup);
  group.add(upperGroup);

  return {
    group,
    setState(mode) {
      upperGroup.visible = mode !== "broken";
      stressGroup.visible = mode === "cracking";
    },
  };
}

/** Backwards-compatible helper returning the broken hilt mesh directly. */
export function createBrokenSwordHilt(): THREE.Group {
  const b = createBreakableHunterSword();
  b.setState("broken");
  return b.group;
}

// ==================== 4. SUMMONED MONARCH SPIRIT-BLADE ARRAY (GATE OF BABYLON STYLE!) ====================
export type SpiritBladeArray = {
  group: THREE.Group;
  update: (
    t: number,
    mode: "hidden" | "halo_fan" | "bridge_volley",
    origin: THREE.Vector3,
    target: THREE.Vector3,
    progress?: number,
    colorHex?: string
  ) => void;
};

export function createSummonedSpiritBlades(count = 8): SpiritBladeArray {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FF9E2C").multiplyScalar(3.2),
    transparent: true,
    opacity: 0.92,
    toneMapped: false,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FFD86B").multiplyScalar(2.8),
    transparent: true,
    opacity: 0.80,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  // Single clean sculpted spirit rune-sword geometry aligned along +Y
  const s = new THREE.Shape();
  s.moveTo(-0.04, -0.35);
  s.lineTo(0.04, -0.35);
  s.lineTo(0.04, 0.0);
  s.lineTo(0.24, 0.06);
  s.lineTo(0.09, 0.14);
  s.lineTo(0.11, 1.35);
  s.lineTo(0.0, 1.75);
  s.lineTo(-0.11, 1.35);
  s.lineTo(-0.09, 0.14);
  s.lineTo(-0.24, 0.06);
  s.lineTo(-0.04, 0.0);
  s.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  bladeGeo.translate(0, 0, -0.02);

  const ringGeo = new THREE.RingGeometry(0.28, 0.34, 24);

  const units: Array<{ holder: THREE.Group; portalRing: THREE.Mesh }> = [];
  for (let i = 0; i < count; i++) {
    const holder = new THREE.Group();
    const sword = new THREE.Mesh(bladeGeo, mat);
    const portalRing = new THREE.Mesh(ringGeo, ringMat);
    portalRing.position.y = -0.25;
    portalRing.rotation.x = Math.PI / 2;
    holder.add(sword, portalRing);
    group.add(holder);
    units.push({ holder, portalRing });
  }

  const dir = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const startPos = new THREE.Vector3();

  return {
    group,
    update(t, mode, origin, target, progress = 0, colorHex = "#FF9624") {
      if (mode === "hidden") {
        group.visible = false;
        return;
      }
      group.visible = true;
      mat.color.set(colorHex).multiplyScalar(3.2);
      ringMat.color.set(colorHex).multiplyScalar(2.4);

      units.forEach(({ holder, portalRing }, i) => {
        const u = i / Math.max(1, count - 1) - 0.5; // -0.5 .. +0.5
        const arcAng = u * Math.PI * 0.82;
        const fanRadius = 3.2;
        startPos.set(
          origin.x + Math.sin(arcAng) * fanRadius,
          origin.y + 2.4 + Math.cos(arcAng) * 1.65 + Math.sin(t * 3 + i) * 0.12,
          origin.z - 0.6
        );

        if (mode === "halo_fan") {
          const reveal = THREE.MathUtils.clamp(progress * 1.6 - i * 0.08, 0, 1);
          holder.visible = reveal > 0.02;
          holder.position.copy(startPos);
          dir.subVectors(target, startPos).normalize();
          holder.quaternion.setFromUnitVectors(up, dir);
          holder.scale.setScalar(0.85 * reveal);
          portalRing.visible = true;
        } else {
          // "bridge_volley": Staggered supersonic launch from portal fan toward target along the bridge!
          const launchT = THREE.MathUtils.clamp((progress - i * 0.065) * 1.9, 0, 1);
          holder.visible = true;
          holder.position.lerpVectors(startPos, target, launchT * launchT);
          // Slight lateral spread around impact point
          holder.position.x += u * 1.4 * launchT;
          dir.subVectors(target, startPos).normalize();
          holder.quaternion.setFromUnitVectors(up, dir);
          holder.scale.setScalar(0.92);
          portalRing.visible = launchT < 0.15;
        }
      });
    },
  };
}
