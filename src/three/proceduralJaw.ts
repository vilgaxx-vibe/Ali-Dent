import * as THREE from 'three';
import { ALL_TEETH, ToothCategory, ToothInfo } from '../data/dentalData';

export type JawViewMode = 'enamel' | 'xray' | 'anatomy';

export interface ToothRig {
  info: ToothInfo;
  rootGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  leftEnamel: THREE.Mesh;
  rightEnamel: THREE.Mesh;
  leftDentin: THREE.Mesh;
  rightDentin: THREE.Mesh;
  pulpMesh: THREE.Mesh;
  nerveMeshes: THREE.Mesh[];
  arteryMeshes: THREE.Mesh[];
  veinMeshes: THREE.Mesh[];
  rootMeshes: THREE.Mesh[];
  enamelMaterial: THREE.MeshPhysicalMaterial;
  dentinMaterial: THREE.MeshPhysicalMaterial;
  pulpMaterial: THREE.MeshStandardMaterial;
  nerveMaterial: THREE.MeshStandardMaterial;
  arteryMaterial: THREE.MeshStandardMaterial;
  veinMaterial: THREE.MeshStandardMaterial;
  rootMaterial: THREE.MeshPhysicalMaterial;
  basePosition: THREE.Vector3;
  outwardNormal: THREE.Vector3;
  baseQuaternion: THREE.Quaternion;
  hoverAmount: number;
  selectAmount: number;
}

export interface JawAssembly {
  jawGroup: THREE.Group;
  upperGumMaterial: THREE.MeshPhysicalMaterial;
  lowerGumMaterial: THREE.MeshPhysicalMaterial;
  teeth: ToothRig[];
  hitMeshes: THREE.Mesh[];
  dispose: () => void;
}

// Anatomical arch coordinates for positionIndex 1..8
const ARCH_COORDS: Record<number, { x: number; z: number }> = {
  1: { x: 0.21, z: 1.92 },
  2: { x: 0.57, z: 1.78 },
  3: { x: 0.92, z: 1.50 },
  4: { x: 1.20, z: 1.10 },
  5: { x: 1.42, z: 0.64 },
  6: { x: 1.60, z: 0.08 },
  7: { x: 1.72, z: -0.56 },
  8: { x: 1.78, z: -1.18 },
};

const CATEGORY_DIMS: Record<
  ToothCategory,
  { w: number; d: number; h: number; rootLen: number }
> = {
  incisor: { w: 0.165, d: 0.115, h: 0.34, rootLen: 0.44 },
  canine: { w: 0.175, d: 0.145, h: 0.38, rootLen: 0.52 },
  premolar: { w: 0.195, d: 0.195, h: 0.32, rootLen: 0.43 },
  molar: { w: 0.275, d: 0.255, h: 0.31, rootLen: 0.42 },
};

/**
 * Generates one symmetrical lateral half ('left' -> x<=0, 'right' -> x>=0)
 * of a sculpted anatomical tooth crown, including a flat sagittal inner wall
 * so exploded cross-sections look clean and solid.
 */
function createHalfCrownGeometry(
  category: ToothCategory,
  half: 'left' | 'right',
  scaleFactor = 1.0
): THREE.BufferGeometry {
  const { w, d, h } = CATEGORY_DIMS[category];
  const width = w * scaleFactor;
  const depth = d * scaleFactor;
  const height = h * scaleFactor;

  const uSegs = 16; // angle from -PI/2 to +PI/2 on one side
  const vSegs = 16; // height from 0 (neck) to 1 (occlusal/incisal)

  const positions: number[] = [];
  const indices: number[] = [];

  const sign = half === 'right' ? 1 : -1;

  // Helper to evaluate sculpted surface point for (u in [0..1], v in [0..1])
  // theta spans -PI/2 (back/-Z) to +PI/2 (front/+Z) on the chosen side
  const evalPoint = (u: number, v: number): [number, number, number] => {
    const theta = -Math.PI / 2 + u * Math.PI; // -90deg .. +90deg
    const cosT = Math.cos(theta); // 0 at cut plane, 1 at side extremity
    const sinT = Math.sin(theta); // -1 at back, +1 at front

    // Cervical bulge & taper profile
    const neckTaper = 0.72 + 0.34 * Math.sin(v * Math.PI * 0.85);
    let rx = width * neckTaper;
    let rz = depth * neckTaper;

    // Height deformation for occlusal/incisal anatomy
    let y = v * height;

    if (category === 'incisor') {
      // Narrower front-to-back near the incisal biting edge
      const chiselFactor = 1 - 0.68 * Math.pow(v, 1.8);
      rz *= chiselFactor;
      rx *= 0.88 + 0.22 * v;
      // Slight rounded corners at incisal edge
      const cornerDrop = Math.pow(cosT, 2.2) * 0.03 * height * v;
      y -= cornerDrop;
    } else if (category === 'canine') {
      const tipFactor = 1 - 0.62 * Math.pow(v, 1.5);
      rz *= tipFactor;
      rx *= 1 - 0.45 * Math.pow(v, 2.2);
      // Pointed central cusp ridge
      const cuspLift = (1 - Math.abs(cosT) * 0.85) * 0.14 * height * Math.pow(v, 1.5);
      y += cuspLift;
    } else if (category === 'premolar') {
      // Slightly squared occlusal silhouette
      const sq = 1 + 0.14 * Math.pow(Math.abs(sinT * cosT) * 2, 1.2);
      rx *= sq;
      rz *= sq;
      // Buccal (+Z) & lingual (-Z) cusps with central groove at sinT ~ 0
      if (v > 0.65) {
        const topBlend = (v - 0.65) / 0.35;
        const cusp = Math.abs(sinT) * 0.16 * height;
        const groove = (1 - Math.abs(sinT)) * 0.08 * height;
        y += (cusp - groove) * topBlend;
      }
    } else {
      // Molar: squarish crown with 4 distinct cusps & central fossa
      const sq = 1 + 0.2 * Math.pow(Math.abs(sinT * cosT) * 2, 1.1);
      rx *= sq * (0.94 + 0.08 * Math.sin(v * Math.PI));
      rz *= sq * (0.94 + 0.08 * Math.sin(v * Math.PI));
      if (v > 0.6) {
        const topBlend = (v - 0.6) / 0.4;
        const quad = Math.abs(sinT) * Math.abs(cosT);
        const cuspHeight = (0.14 * Math.pow(quad * 2.2, 0.8) - 0.09 * (1 - quad * 2.4)) * height;
        y += cuspHeight * topBlend;
      }
    }

    const x = sign * rx * cosT;
    const z = rz * sinT;
    return [x, y, z];
  };

  // Outer shell grid
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const [x, y, z] = evalPoint(u, v);
      positions.push(x, y, z);
    }
  }

  const rowStride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = (iv + 1) * rowStride + iu;
      const dIdx = c + 1;
      if (half === 'right') {
        indices.push(a, c, b);
        indices.push(b, c, dIdx);
      } else {
        indices.push(a, b, c);
        indices.push(b, dIdx, c);
      }
    }
  }

  // Top occlusal cap (converging from v=1 ring to center ridge x=0, z=0, y=topCenterY)
  const topRingStart = positions.length / 3;
  for (let iu = 0; iu <= uSegs; iu++) {
    const u = iu / uSegs;
    const [x, y, z] = evalPoint(u, 1);
    positions.push(x, y, z);
  }
  const topCenterIdx = positions.length / 3;
  const centerTopY =
    category === 'canine'
      ? height * 1.1
      : category === 'molar' || category === 'premolar'
        ? height * 0.93
        : height * 0.98;
  positions.push(0, centerTopY, 0);

  for (let iu = 0; iu < uSegs; iu++) {
    const a = topRingStart + iu;
    const b = topRingStart + iu + 1;
    if (half === 'right') {
      indices.push(a, topCenterIdx, b);
    } else {
      indices.push(a, b, topCenterIdx);
    }
  }

  // Bottom cervical cap (v=0)
  const botRingStart = positions.length / 3;
  for (let iu = 0; iu <= uSegs; iu++) {
    const u = iu / uSegs;
    const [x, y, z] = evalPoint(u, 0);
    positions.push(x, y, z);
  }
  const botCenterIdx = positions.length / 3;
  positions.push(0, 0, 0);

  for (let iu = 0; iu < uSegs; iu++) {
    const a = botRingStart + iu;
    const b = botRingStart + iu + 1;
    if (half === 'right') {
      indices.push(a, b, botCenterIdx);
    } else {
      indices.push(a, botCenterIdx, b);
    }
  }

  // Inner sagittal flat cut plane (x = 0) connecting back (u=0) and front (u=1) edges
  const cutStart = positions.length / 3;
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const [, yBack, zBack] = evalPoint(0, v);
    const [, yFront, zFront] = evalPoint(1, v);
    positions.push(0, yBack, zBack);
    positions.push(0, yFront, zFront);
  }
  for (let iv = 0; iv < vSegs; iv++) {
    const b0 = cutStart + iv * 2;
    const f0 = b0 + 1;
    const b1 = b0 + 2;
    const f1 = b0 + 3;
    if (half === 'right') {
      indices.push(b0, f0, b1);
      indices.push(f0, f1, b1);
    } else {
      indices.push(b0, b1, f0);
      indices.push(f0, b1, f1);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates root geometry offsets & curved paths for 1, 2, or 3 roots.
 */
function getRootPaths(
  category: ToothCategory,
  roots: number,
  arch: 'upper' | 'lower'
): THREE.Vector3[][] {
  const { w, d, rootLen } = CATEGORY_DIMS[category];
  const paths: THREE.Vector3[][] = [];

  if (roots === 1) {
    paths.push([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(0, -rootLen * 0.48, -0.015),
      new THREE.Vector3(0.01, -rootLen, -0.03),
    ]);
  } else if (roots === 2) {
    const spread = arch === 'upper' ? d * 0.42 : w * 0.42;
    if (arch === 'upper') {
      // Buccal & palatal roots
      paths.push([
        new THREE.Vector3(0, 0.03, spread * 0.45),
        new THREE.Vector3(0, -rootLen * 0.5, spread * 0.95),
        new THREE.Vector3(0, -rootLen, spread * 0.72),
      ]);
      paths.push([
        new THREE.Vector3(0, 0.03, -spread * 0.45),
        new THREE.Vector3(0, -rootLen * 0.5, -spread * 0.95),
        new THREE.Vector3(0, -rootLen * 0.95, -spread * 0.75),
      ]);
    } else {
      // Mesial & distal roots for lower molars
      paths.push([
        new THREE.Vector3(-spread * 0.45, 0.03, 0),
        new THREE.Vector3(-spread * 0.92, -rootLen * 0.5, -0.01),
        new THREE.Vector3(-spread * 0.65, -rootLen, -0.03),
      ]);
      paths.push([
        new THREE.Vector3(spread * 0.45, 0.03, 0),
        new THREE.Vector3(spread * 0.92, -rootLen * 0.5, -0.01),
        new THREE.Vector3(spread * 0.65, -rootLen * 0.96, -0.03),
      ]);
    }
  } else {
    // 3 roots (upper molars): 2 buccal + 1 palatal
    paths.push([
      new THREE.Vector3(-w * 0.36, 0.03, d * 0.34),
      new THREE.Vector3(-w * 0.56, -rootLen * 0.48, d * 0.56),
      new THREE.Vector3(-w * 0.40, -rootLen * 0.96, d * 0.42),
    ]);
    paths.push([
      new THREE.Vector3(w * 0.36, 0.03, d * 0.34),
      new THREE.Vector3(w * 0.56, -rootLen * 0.48, d * 0.56),
      new THREE.Vector3(w * 0.40, -rootLen * 0.96, d * 0.42),
    ]);
    paths.push([
      new THREE.Vector3(0, 0.03, -d * 0.35),
      new THREE.Vector3(0, -rootLen * 0.52, -d * 0.68),
      new THREE.Vector3(0, -rootLen * 1.06, -d * 0.54),
    ]);
  }

  return paths;
}

function createTaperedRootGeometry(
  curvePoints: THREE.Vector3[],
  baseRadius: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(curvePoints);
  const tubularSegs = 16;
  const radialSegs = 12;
  const geom = new THREE.TubeGeometry(curve, tubularSegs, baseRadius, radialSegs, false);

  // Taper vertices along the root from neck (v=0) to apex (v=1)
  const pos = geom.attributes.position;
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const center = curve.getPointAt(t);
    const scale = Math.max(0.14, 1 - Math.pow(t, 1.35) * 0.86);
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      if (idx < pos.count) {
        const vx = pos.getX(idx) - center.x;
        const vy = pos.getY(idx) - center.y;
        const vz = pos.getZ(idx) - center.z;
        pos.setXYZ(
          idx,
          center.x + vx * scale,
          center.y + vy * scale,
          center.z + vz * scale
        );
      }
    }
    void frames;
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

function createGingivaMesh(
  arch: 'upper' | 'lower',
  material: THREE.MeshPhysicalMaterial
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  // Build horseshoe spine from right 8th molar -> front -> left 8th molar
  for (let p = 8; p >= 1; p--) {
    const c = ARCH_COORDS[p];
    pts.push(new THREE.Vector3(-c.x, 0, c.z));
  }
  for (let p = 1; p <= 8; p++) {
    const c = ARCH_COORDS[p];
    pts.push(new THREE.Vector3(c.x, 0, c.z));
  }
  // Extend slightly behind 8th molars for clean rounded ends
  pts.unshift(new THREE.Vector3(-1.82, 0.08, -1.42));
  pts.push(new THREE.Vector3(1.82, 0.08, -1.42));

  const curve = new THREE.CatmullRomCurve3(pts);
  const geom = new THREE.TubeGeometry(curve, 96, 0.25, 18, false);
  // Flatten slightly vertically & flare upward/downward as alveolar ridge
  geom.scale(1.0, 0.92, 1.0);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.y = arch === 'upper' ? 0.72 : -0.72;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildProceduralJaw(isSoftwareGl: boolean): JawAssembly {
  const jawGroup = new THREE.Group();

  // Geometry cache by category+half to keep memory lean
  const crownGeoCache = new Map<string, THREE.BufferGeometry>();
  const getCrownGeo = (cat: ToothCategory, half: 'left' | 'right', scale: number) => {
    const key = `${cat}_${half}_${scale.toFixed(2)}`;
    if (!crownGeoCache.has(key)) {
      crownGeoCache.set(key, createHalfCrownGeometry(cat, half, scale));
    }
    return crownGeoCache.get(key)!;
  };

  const upperGumMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#28141E'),
    emissive: new THREE.Color('#0E0814'),
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.3,
    transparent: true,
    opacity: 0.84,
    depthWrite: true,
  });

  const lowerGumMaterial = upperGumMaterial.clone();

  const upperGum = createGingivaMesh('upper', upperGumMaterial);
  const lowerGum = createGingivaMesh('lower', lowerGumMaterial);
  jawGroup.add(upperGum, lowerGum);

  const teeth: ToothRig[] = [];
  const hitMeshes: THREE.Mesh[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [
    upperGum.geometry,
    lowerGum.geometry,
  ];
  const disposableMaterials: THREE.Material[] = [
    upperGumMaterial,
    lowerGumMaterial,
  ];

  // Build all 32 teeth
  for (const info of ALL_TEETH) {
    const coord = ARCH_COORDS[info.positionIndex];
    const dims = CATEGORY_DIMS[info.category];

    // Dental quadrant anatomical X:
    // Quadrant 1 (upper right) & 4 (lower right) -> patient right (-X in front view)
    // Quadrant 2 (upper left) & 3 (lower left) -> patient left (+X in front view)
    const signX = info.side === 'right' ? -1 : 1;
    const posX = signX * coord.x;
    const posZ = coord.z;
    const posY = info.arch === 'upper' ? 0.54 : -0.54;

    const toothRootGroup = new THREE.Group();
    toothRootGroup.position.set(posX, posY, posZ);

    // Compute outward arch normal vector in XZ plane
    const nextIdx = Math.min(8, info.positionIndex + 1);
    const prevIdx = Math.max(1, info.positionIndex - 1);
    const pNext = ARCH_COORDS[nextIdx];
    const pPrev = ARCH_COORDS[prevIdx];
    let tx = signX * (pNext.x - pPrev.x);
    let tz = pNext.z - pPrev.z;
    if (info.positionIndex === 1) {
      tx = signX * 1;
      tz = -0.15;
    }
    const tangent = new THREE.Vector3(tx, 0, tz).normalize();
    // Outward normal perpendicular to tangent in XZ plane
    const outward = new THREE.Vector3(
      info.side === 'right' ? tangent.z : -tangent.z,
      0,
      info.side === 'right' ? -tangent.x : tangent.x
    ).normalize();
    if (outward.dot(new THREE.Vector3(posX, 0, posZ)) < 0) {
      outward.negate();
    }

    // Orient tooth so local +Z points outward from arch, and local +Y points toward crown tip
    const rotY = Math.atan2(outward.x, outward.z);
    const baseEuler =
      info.arch === 'upper'
        ? new THREE.Euler(Math.PI, rotY, 0, 'YXZ')
        : new THREE.Euler(0, rotY, 0, 'YXZ');
    // Slight natural labial tilt (upper incisors tilt slightly forward)
    if (info.arch === 'upper') {
      baseEuler.x += info.category === 'incisor' ? -0.12 : -0.05;
    } else {
      baseEuler.x += info.category === 'incisor' ? 0.08 : 0.04;
    }

    toothRootGroup.rotation.copy(baseEuler);
    const baseQuaternion = toothRootGroup.quaternion.clone();

    // Materials per tooth (allows independent highlight, transparency, and pulse)
    const enamelMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F2F6FA'),
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      reflectivity: 0.9,
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide,
    });

    const dentinMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E3D5B8'),
      emissive: new THREE.Color('#003355'),
      emissiveIntensity: 0.05,
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.35,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });

    const rootMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C8BA9E'),
      emissive: new THREE.Color('#002244'),
      emissiveIntensity: 0.08,
      roughness: 0.45,
      metalness: 0.02,
      transparent: true,
      opacity: 0.72,
    });

    const pulpMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#00E5FF'),
      emissive: new THREE.Color('#00E5FF'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9,
    });

    const nerveMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFD166'),
      emissive: new THREE.Color('#00E5FF'),
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.2,
    });

    const arteryMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FF2A55'),
      emissive: new THREE.Color('#FF1E4D'),
      emissiveIntensity: 1.15,
      roughness: 0.28,
      metalness: 0.1,
    });

    const veinMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1D7AFC'),
      emissive: new THREE.Color('#0066FF'),
      emissiveIntensity: 1.1,
      roughness: 0.28,
      metalness: 0.1,
    });

    disposableMaterials.push(
      enamelMaterial,
      dentinMaterial,
      rootMaterial,
      pulpMaterial,
      nerveMaterial,
      arteryMaterial,
      veinMaterial
    );

    // 1. Enamel left & right shells
    const leftEnamel = new THREE.Mesh(
      getCrownGeo(info.category, 'left', 1.0),
      enamelMaterial
    );
    const rightEnamel = new THREE.Mesh(
      getCrownGeo(info.category, 'right', 1.0),
      enamelMaterial
    );
    leftEnamel.castShadow = !isSoftwareGl;
    rightEnamel.castShadow = !isSoftwareGl;
    leftEnamel.receiveShadow = !isSoftwareGl;
    rightEnamel.receiveShadow = !isSoftwareGl;
    toothRootGroup.add(leftEnamel, rightEnamel);

    // 2. Dentin inner left & right cores (74% scale)
    const leftDentin = new THREE.Mesh(
      getCrownGeo(info.category, 'left', 0.74),
      dentinMaterial
    );
    const rightDentin = new THREE.Mesh(
      getCrownGeo(info.category, 'right', 0.74),
      dentinMaterial
    );
    leftDentin.position.y = 0.025;
    rightDentin.position.y = 0.025;
    toothRootGroup.add(leftDentin, rightDentin);

    // 3. Pulp Chamber in crown center
    const pulpGeo = new THREE.SphereGeometry(
      Math.min(dims.w, dims.d) * 0.34,
      16,
      14
    );
    pulpGeo.scale(1.0, 1.35, 0.82);
    disposableGeometries.push(pulpGeo);
    const pulpMesh = new THREE.Mesh(pulpGeo, pulpMaterial);
    pulpMesh.position.set(0, dims.h * 0.24, 0);
    toothRootGroup.add(pulpMesh);

    // 4. Roots, Branching Nerves, Arteries & Veins
    const rootPaths = getRootPaths(info.category, info.roots, info.arch);
    const rootMeshes: THREE.Mesh[] = [];
    const nerveMeshes: THREE.Mesh[] = [];
    const arteryMeshes: THREE.Mesh[] = [];
    const veinMeshes: THREE.Mesh[] = [];

    const baseRootRadius =
      info.roots === 1
        ? Math.min(dims.w, dims.d) * 0.56
        : Math.min(dims.w, dims.d) * 0.33;

    // Crown pulp horn nerve branches (2 horns reaching upward inside crown)
    const hornOffsets =
      info.category === 'molar'
        ? [
            [-dims.w * 0.26, dims.h * 0.55, dims.d * 0.2],
            [dims.w * 0.26, dims.h * 0.55, dims.d * 0.2],
            [-dims.w * 0.24, dims.h * 0.52, -dims.d * 0.2],
            [dims.w * 0.24, dims.h * 0.52, -dims.d * 0.2],
          ]
        : [
            [-dims.w * 0.18, dims.h * 0.52, 0],
            [dims.w * 0.18, dims.h * 0.52, 0],
          ];

    for (const [hx, hy, hz] of hornOffsets) {
      const hornCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, dims.h * 0.22, 0),
        new THREE.Vector3(hx * 0.55, dims.h * 0.38, hz * 0.55),
        new THREE.Vector3(hx, hy, hz),
      ]);
      const hornGeo = new THREE.TubeGeometry(hornCurve, 10, 0.011, 6, false);
      disposableGeometries.push(hornGeo);
      const hornMesh = new THREE.Mesh(hornGeo, nerveMaterial);
      toothRootGroup.add(hornMesh);
      nerveMeshes.push(hornMesh);
    }

    rootPaths.forEach((pts, rIdx) => {
      // Root outer casing
      const rootGeo = createTaperedRootGeometry(pts, baseRootRadius);
      disposableGeometries.push(rootGeo);
      const rootMesh = new THREE.Mesh(rootGeo, rootMaterial);
      toothRootGroup.add(rootMesh);
      rootMeshes.push(rootMesh);

      // Nerve fiber running from crown pulp down to apex
      const nervePts = [
        new THREE.Vector3(0, dims.h * 0.22, 0),
        pts[0],
        pts[1].clone().add(new THREE.Vector3(0.008, 0, 0.006)),
        pts[2],
      ];
      const nerveCurve = new THREE.CatmullRomCurve3(nervePts);
      const nerveGeo = new THREE.TubeGeometry(nerveCurve, 16, 0.013, 6, false);
      disposableGeometries.push(nerveGeo);
      const nerveMesh = new THREE.Mesh(nerveGeo, nerveMaterial);
      toothRootGroup.add(nerveMesh);
      nerveMeshes.push(nerveMesh);

      // Artery (Ruby Red) running spirally alongside nerve
      const arteryPts = [
        new THREE.Vector3(-0.016, dims.h * 0.20, 0.012),
        pts[0].clone().add(new THREE.Vector3(-0.016, 0, 0.014)),
        pts[1].clone().add(new THREE.Vector3(-0.018, 0, 0.016)),
        pts[2].clone().add(new THREE.Vector3(-0.008, -0.02, 0.008)),
      ];
      const arteryCurve = new THREE.CatmullRomCurve3(arteryPts);
      const arteryGeo = new THREE.TubeGeometry(arteryCurve, 16, 0.011, 6, false);
      disposableGeometries.push(arteryGeo);
      const arteryMesh = new THREE.Mesh(arteryGeo, arteryMaterial);
      toothRootGroup.add(arteryMesh);
      arteryMeshes.push(arteryMesh);

      // Vein (Deep Blue) on opposite side
      const veinPts = [
        new THREE.Vector3(0.016, dims.h * 0.20, -0.012),
        pts[0].clone().add(new THREE.Vector3(0.016, 0, -0.014)),
        pts[1].clone().add(new THREE.Vector3(0.018, 0, -0.016)),
        pts[2].clone().add(new THREE.Vector3(0.008, -0.02, -0.008)),
      ];
      const veinCurve = new THREE.CatmullRomCurve3(veinPts);
      const veinGeo = new THREE.TubeGeometry(veinCurve, 16, 0.011, 6, false);
      disposableGeometries.push(veinGeo);
      const veinMesh = new THREE.Mesh(veinGeo, veinMaterial);
      toothRootGroup.add(veinMesh);
      veinMeshes.push(veinMesh);

      void rIdx;
    });

    // 5. Simplified Invisible Hit Proxy for ultra-fast raycasting
    const hitGeo = new THREE.BoxGeometry(
      dims.w * 2.15,
      dims.h * 1.2,
      dims.d * 2.15
    );
    const hitMat = new THREE.MeshBasicMaterial({
      visible: false,
    });
    disposableGeometries.push(hitGeo);
    disposableMaterials.push(hitMat);
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(0, dims.h * 0.45, 0);
    hitMesh.layers.set(1);
    hitMesh.userData.fdi = info.fdi;
    toothRootGroup.add(hitMesh);
    hitMeshes.push(hitMesh);

    jawGroup.add(toothRootGroup);

    teeth.push({
      info,
      rootGroup: toothRootGroup,
      hitMesh,
      leftEnamel,
      rightEnamel,
      leftDentin,
      rightDentin,
      pulpMesh,
      nerveMeshes,
      arteryMeshes,
      veinMeshes,
      rootMeshes,
      enamelMaterial,
      dentinMaterial,
      pulpMaterial,
      nerveMaterial,
      arteryMaterial,
      veinMaterial,
      rootMaterial,
      basePosition: new THREE.Vector3(posX, posY, posZ),
      outwardNormal: outward.clone(),
      baseQuaternion,
      hoverAmount: 0,
      selectAmount: 0,
    });
  }

  // Add all cached crown geometries to disposable list
  crownGeoCache.forEach((g) => disposableGeometries.push(g));

  const dispose = () => {
    disposableGeometries.forEach((g) => g.dispose());
    disposableMaterials.forEach((m) => m.dispose());
  };

  return {
    jawGroup,
    upperGumMaterial,
    lowerGumMaterial,
    teeth,
    hitMeshes,
    dispose,
  };
}
