import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export type WallFinishId = 'sandstone' | 'bushrock' | 'timber';

export interface LandscapeZoneInfo {
  id: 'retaining-wall' | 'native-garden' | 'stepping-lawn' | 'fire-court';
  title: string;
  category: string;
  summary: string;
  craftNotes: string[];
}

export const LANDSCAPE_ZONES: Record<LandscapeZoneInfo['id'], LandscapeZoneInfo> = {
  'retaining-wall': {
    id: 'retaining-wall',
    title: 'Terraced Retaining Wall & Drainage',
    category: 'Landscape Construction',
    summary:
      'Coursed structural blocks seated on a compacted base with concealed free-draining gravel backfill and perforated ag-pipe drainage behind the wall.',
    craftNotes: [
      'Bevelled coping capstones protect upper masonry courses',
      'Gravel drainage blanket prevents hydrostatic pressure build-up',
      'Available in sandstone ashlar, bushrock, or hardwood sleeper finishes',
    ],
  },
  'native-garden': {
    id: 'native-garden',
    title: 'Central Coast Native Planting Bed',
    category: 'Horticultural Services',
    summary:
      'Layered Australian natives chosen for coastal resilience—pairing Banksia, Kangaroo Paw, Westringia, Grass Trees, and Lomandra under eucalyptus canopy.',
    craftNotes: [
      'Drought-hardy native species suited to Central Coast soils',
      'Coarse organic mulch suppresses weeds and retains root moisture',
      'Staggered flowering canopy supports native birdlife year-round',
    ],
  },
  'stepping-lawn': {
    id: 'stepping-lawn',
    title: 'Stepping Stone Walkway & Turf',
    category: 'Landscaping & Maintenance',
    summary:
      'Hand-levelled pavers framed by river cobbles leading smoothly across manicured lawn between upper and lower garden zones.',
    craftNotes: [
      'Flush paver levels allow clean lawn mowing without edge snagging',
      'Natural river cobble margins handle coastal stormwater runoff',
      'Defined garden edging separates turf from mulched beds',
    ],
  },
  'fire-court': {
    id: 'fire-court',
    title: 'Decomposed Granite Fire Pit Court',
    category: 'Outdoor Living Improvements',
    summary:
      'A level social courtyard bordered in stone with a weathered Corten steel fire bowl, seasoned hardwood bench seating, and surrounding native beds.',
    craftNotes: [
      'Compacted granite fines provide a permeable, low-maintenance surface',
      'Circular stone border contains gravel cleanly against adjacent turf',
      'Hardwood and steel bench angled toward native foliage outlook',
    ],
  },
};

export interface BuiltLandscapeScene {
  root: THREE.Group;
  wallMaterials: Record<WallFinishId, THREE.MeshStandardMaterial>;
  wallBlockMeshes: THREE.Mesh[];
  copingMeshes: THREE.Mesh[];
  /** Groups that gently separate vertically/horizontally when Cross-Section slider > 0 */
  crossSectionLayers: {
    copingGroup: THREE.Group;
    drainageGroup: THREE.Group;
    soilMulchGroup: THREE.Group;
  };
  /** Clickable proxy meshes assigned to Raycaster Layer 1 */
  zoneProxies: THREE.Mesh[];
  /** Subtle ambient wind target for grass & foliage */
  swayTargets: { object: THREE.Object3D; baseRotZ: number; phase: number; amp: number }[];
  dispose: () => void;
}

function makeRoundedBlockGeometry(
  width: number,
  height: number,
  depth: number,
  bevel = 0.035
): THREE.ExtrudeGeometry {
  const hw = width / 2 - bevel;
  const hh = height / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    steps: 1,
  });
  geo.center();
  return geo;
}

function addContactShadow(
  parent: THREE.Object3D,
  radiusX: number,
  radiusZ: number,
  yOffset: number,
  material: THREE.MeshBasicMaterial,
  geometries: THREE.BufferGeometry[]
) {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  geo.rotateX(-Math.PI / 2);
  geometries.push(geo);
  const shadow = new THREE.Mesh(geo, material);
  shadow.position.y = yOffset;
  shadow.renderOrder = 1;
  parent.add(shadow);
}

/** Deterministic terrain elevation matching Central Coast gently terraced slope */
export function groundHeightAt(x: number, z: number): number {
  // Lower lawn & fire court in front (z > 0.6), upper terraced garden behind retaining wall (z < -0.5)
  if (z < -1.1) {
    const gentleRise = Math.min(1.6, (-1.1 - z) * 0.14);
    const undulation = Math.sin(x * 0.22) * 0.12 + Math.cos(z * 0.25) * 0.08;
    return 1.05 + gentleRise + undulation;
  }
  if (z <= 0.45) {
    // Transition slope across retaining wall footprint
    const t = THREE.MathUtils.clamp((0.45 - z) / 1.55, 0, 1);
    return t * 1.05;
  }
  // Gently graded foreground lawn + outer coastal hillside perimeter
  const radial = Math.hypot(x, z - 3.5);
  const outerSlope = Math.max(0, radial - 10.5) * -0.055;
  return outerSlope + Math.sin(x * 0.18 + z * 0.14) * 0.03;
}

export function buildCentralCoastLandscape(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): BuiltLandscapeScene {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const swayTargets: BuiltLandscapeScene['swayTargets'] = [];
  const zoneProxies: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // =========================================================================
  // 1. SHARED PBR MATERIALS (Varied roughness & metalness across surfaces)
  // =========================================================================
  const wallMaterials: Record<WallFinishId, THREE.MeshStandardMaterial> = {
    sandstone: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.sandstoneAlbedo,
        bumpMap: textures.sandstoneBump,
        bumpScale: 0.04,
        roughness: 0.86,
        metalness: 0.03,
      })
    ),
    bushrock: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.bushrockAlbedo,
        bumpMap: textures.bushrockBump,
        bumpScale: 0.075,
        roughness: 0.94,
        metalness: 0.02,
      })
    ),
    timber: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.timberAlbedo,
        bumpMap: textures.timberBump,
        bumpScale: 0.035,
        roughness: 0.72,
        metalness: 0.04,
      })
    ),
  };

  const copingMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sandstoneAlbedo,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.02,
      color: new THREE.Color('#e6d7bc'),
      roughness: 0.62, // Smoother honed finish contrasts against rough wall face (>=0.25 delta)
      metalness: 0.04,
    })
  );

  const lawnMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.lawnAlbedo,
      bumpMap: textures.lawnBump,
      bumpScale: 0.025,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const mulchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4e3c2d'),
      bumpMap: textures.gravelBump,
      bumpScale: 0.05,
      roughness: 0.96,
      metalness: 0.0,
    })
  );

  const gravelCourtMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.gravelAlbedo,
      bumpMap: textures.gravelBump,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const drainageGravelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#969a94'),
      bumpMap: textures.gravelBump,
      bumpScale: 0.06,
      roughness: 0.92,
      metalness: 0.05,
    })
  );

  const agPipeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2a2d29'),
      roughness: 0.42,
      metalness: 0.12,
    })
  );

  const paverMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sandstoneAlbedo,
      bumpMap: textures.sandstoneBump,
      bumpScale: 0.018,
      color: new THREE.Color('#ece0c8'),
      roughness: 0.58,
      metalness: 0.03,
    })
  );

  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.barkAlbedo,
      bumpMap: textures.barkBump,
      bumpScale: 0.045,
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.timberAlbedo,
      bumpMap: textures.timberBump,
      bumpScale: 0.025,
      color: new THREE.Color('#7a5337'),
      roughness: 0.62,
      metalness: 0.05,
    })
  );

  const cortenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9d4c2a'),
      bumpMap: textures.bushrockBump,
      bumpScale: 0.02,
      roughness: 0.68,
      metalness: 0.48,
    })
  );

  const wroughtIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#282b27'),
      roughness: 0.34,
      metalness: 0.85,
    })
  );

  const foliageSageMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6f825e'), // Echoes Danscapes #6B7A5B / #A0AE92 sage
      roughness: 0.84,
      metalness: 0.0,
    })
  );

  const foliageDeepMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3f5236'),
      roughness: 0.78,
      metalness: 0.0,
    })
  );

  const foliageSilverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#92a386'), // Silver-green Westringia / Eucalyptus
      roughness: 0.86,
      metalness: 0.0,
    })
  );

  const heatherPlumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#AB80A2'), // Verified Danscapes accent plum
      roughness: 0.65,
      metalness: 0.0,
    })
  );

  const banksiaGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d2a343'),
      roughness: 0.72,
      metalness: 0.05,
    })
  );

  const kangarooPawMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c6472c'),
      roughness: 0.56,
      metalness: 0.04,
    })
  );

  const charredTrunkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2c2825'),
      bumpMap: textures.barkBump,
      bumpScale: 0.06,
      roughness: 0.95,
      metalness: 0.02,
    })
  );

  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // =========================================================================
  // 2. EXPANSIVE NATURAL TERRAIN (No floating box / indoor wall perimeter)
  // =========================================================================
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(66, 66, 72, 72));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    let y = groundHeightAt(x, z);
    // Natural rolling distant bushland hills at perimeter
    const dist = Math.hypot(x, z);
    if (dist > 14) {
      const ridge = (dist - 14) * 0.14 * (0.6 + 0.4 * Math.sin(x * 0.18) * Math.cos(z * 0.16));
      y += z < -4 ? ridge * 1.4 : ridge * 0.25;
    }
    posAttr.setY(i, y);
  }
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, lawnMat);
  terrainMesh.receiveShadow = !isSoftwareGl;
  root.add(terrainMesh);

  // =========================================================================
  // 3. COMPOSITE TERRACED RETAINING WALL + DRAINAGE CROSS-SECTION
  // =========================================================================
  const wallGroup = new THREE.Group();
  const copingGroup = new THREE.Group();
  const drainageGroup = new THREE.Group();
  const soilMulchGroup = new THREE.Group();
  const wallBlockMeshes: THREE.Mesh[] = [];
  const copingMeshes: THREE.Mesh[] = [];

  // Curved natural arc following the Central Coast backyard contour
  const courses = 3;
  const blocksPerCourse = 9;
  const blockH = 0.34;
  const blockD = 0.44;
  const blockGeo = trackGeo(makeRoundedBlockGeometry(1.12, blockH - 0.014, blockD, 0.025));
  const halfBlockGeo = trackGeo(makeRoundedBlockGeometry(0.56, blockH - 0.014, blockD, 0.025));
  const copingGeo = trackGeo(makeRoundedBlockGeometry(1.16, 0.09, blockD + 0.08, 0.018));

  const arcRadius = 11.2;
  const arcSpan = 0.94; // radians

  for (let c = 0; c < courses; c++) {
    const stagger = c % 2 === 1 ? 0.5 : 0;
    const count = c % 2 === 1 ? blocksPerCourse - 1 : blocksPerCourse;
    for (let i = 0; i < count; i++) {
      const t = (i + stagger + 0.5) / blocksPerCourse - 0.5;
      const angle = t * arcSpan;
      const bx = Math.sin(angle) * arcRadius;
      const bz = -Math.cos(angle) * arcRadius + 10.6;
      const by = c * blockH + blockH * 0.5 + 0.02;

      const mesh = new THREE.Mesh(blockGeo, wallMaterials.sandstone);
      mesh.position.set(bx, by, bz);
      mesh.rotation.y = -angle;
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      wallGroup.add(mesh);
      wallBlockMeshes.push(mesh);
    }

    // End-cap half blocks on staggered middle course for clean masonry bond
    if (c % 2 === 1) {
      [-0.47, 0.47].forEach((edgeT) => {
        const angle = edgeT * arcSpan;
        const mesh = new THREE.Mesh(halfBlockGeo, wallMaterials.sandstone);
        mesh.position.set(
          Math.sin(angle) * arcRadius,
          c * blockH + blockH * 0.5 + 0.02,
          -Math.cos(angle) * arcRadius + 10.6
        );
        mesh.rotation.y = -angle;
        mesh.castShadow = !isSoftwareGl;
        mesh.receiveShadow = !isSoftwareGl;
        wallGroup.add(mesh);
        wallBlockMeshes.push(mesh);
      });
    }
  }

  // Honed sandstone coping slabs atop the wall (lifts in cross-section mode)
  for (let i = 0; i < blocksPerCourse; i++) {
    const t = (i + 0.5) / blocksPerCourse - 0.5;
    const angle = t * arcSpan;
    const cap = new THREE.Mesh(copingGeo, copingMat);
    cap.position.set(
      Math.sin(angle) * arcRadius,
      courses * blockH + 0.065,
      -Math.cos(angle) * arcRadius + 10.6
    );
    cap.rotation.y = -angle;
    cap.castShadow = !isSoftwareGl;
    cap.receiveShadow = !isSoftwareGl;
    copingGroup.add(cap);
    copingMeshes.push(cap);
  }

  // Drainage gravel backfill prism + perforated ag-pipe behind the retaining wall
  const pipeCurvePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12 - 0.5;
    const angle = t * arcSpan * 0.96;
    const r = arcRadius + 0.52;
    pipeCurvePoints.push(
      new THREE.Vector3(Math.sin(angle) * r, 0.24, -Math.cos(angle) * r + 10.6)
    );
  }
  const pipeCurve = new THREE.CatmullRomCurve3(pipeCurvePoints);
  const agPipeGeo = trackGeo(new THREE.TubeGeometry(pipeCurve, 36, 0.09, 12, false));
  const agPipeMesh = new THREE.Mesh(agPipeGeo, agPipeMat);
  agPipeMesh.castShadow = !isSoftwareGl;
  drainageGroup.add(agPipeMesh);

  // Gravel drainage blanket following wall curvature
  const gravelBedGeo = trackGeo(new THREE.TubeGeometry(pipeCurve, 28, 0.26, 8, false));
  const gravelBedMesh = new THREE.Mesh(gravelBedGeo, drainageGravelMat);
  gravelBedMesh.position.y = 0.22;
  gravelBedMesh.scale.set(1, 1.35, 1);
  drainageGroup.add(gravelBedMesh);

  // Upper native garden bed dark organic mulch layer
  const mulchGeo = trackGeo(new THREE.CylinderGeometry(5.6, 5.9, 0.14, 32, 1, false, Math.PI * 0.72, Math.PI * 0.56));
  const mulchMesh = new THREE.Mesh(mulchGeo, mulchMat);
  mulchMesh.position.set(0, 1.04, 1.6);
  mulchMesh.scale.set(1.35, 1, 0.9);
  mulchMesh.receiveShadow = !isSoftwareGl;
  soilMulchGroup.add(mulchMesh);

  // Secondary dark garden border bed behind wall
  const upperBedGeo = trackGeo(new THREE.BoxGeometry(9.6, 0.12, 3.6));
  const upperBedMesh = new THREE.Mesh(upperBedGeo, mulchMat);
  upperBedMesh.position.set(0, 1.15, -3.1);
  upperBedMesh.receiveShadow = !isSoftwareGl;
  soilMulchGroup.add(upperBedMesh);

  root.add(wallGroup, copingGroup, drainageGroup, soilMulchGroup);

  // =========================================================================
  // 4. STEPPING STONE WALKWAY & INSTANCED RIVER COBBLES
  // =========================================================================
  const walkwayGroup = new THREE.Group();
  const paverGeo = trackGeo(makeRoundedBlockGeometry(0.95, 0.08, 0.56, 0.016));
  const stepPositions: [number, number, number][] = [
    [-3.1, 4.9, 0.15],
    [-2.45, 4.15, 0.22],
    [-1.75, 3.4, 0.28],
    [-1.0, 2.75, 0.2],
    [-0.2, 2.15, 0.12],
    [0.65, 1.65, 0.05],
    [1.55, 1.25, -0.05],
    [2.5, 0.95, -0.14],
  ];

  stepPositions.forEach(([sx, sz, rotY]) => {
    const sy = groundHeightAt(sx, sz) + 0.045;
    const paver = new THREE.Mesh(paverGeo, paverMat);
    paver.position.set(sx, sy, sz);
    paver.rotation.y = rotY;
    paver.castShadow = !isSoftwareGl;
    paver.receiveShadow = !isSoftwareGl;
    walkwayGroup.add(paver);
  });

  // 150 Instanced river cobbles bordering the stepping stones & wall toe
  const cobbleCount = 150;
  const cobbleGeo = trackGeo(new THREE.IcosahedronGeometry(0.11, 1));
  const cobbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
    })
  );
  const cobbleInstanced = new THREE.InstancedMesh(cobbleGeo, cobbleMat, cobbleCount);
  cobbleInstanced.castShadow = !isSoftwareGl;
  cobbleInstanced.receiveShadow = !isSoftwareGl;

  const dummy = new THREE.Object3D();
  const cobblePalette = [
    new THREE.Color('#cbbca3'),
    new THREE.Color('#a89b87'),
    new THREE.Color('#8e897f'),
    new THREE.Color('#d7c8ae'),
    new THREE.Color('#97856d'),
  ];
  let cSeed = 909;
  const cRand = () => {
    cSeed = (cSeed * 16807) % 2147483647;
    return (cSeed - 1) / 2147483646;
  };

  for (let i = 0; i < cobbleCount; i++) {
    let cx = 0;
    let cz = 0;
    if (i < 95) {
      // Along stepping stone margin
      const seg = stepPositions[i % stepPositions.length];
      const side = i % 2 === 0 ? 1 : -1;
      cx = seg[0] + (cRand() - 0.5) * 0.9 + side * (0.45 + cRand() * 0.35);
      cz = seg[1] + (cRand() - 0.5) * 0.7;
    } else {
      // Along retaining wall base toe
      const t = ((i - 95) / 55) - 0.5;
      const angle = t * arcSpan * 0.98;
      const r = arcRadius - 0.36 - cRand() * 0.3;
      cx = Math.sin(angle) * r;
      cz = -Math.cos(angle) * r + 10.6;
    }
    const cy = groundHeightAt(cx, cz) + 0.045;
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(cRand() * 0.6, cRand() * Math.PI * 2, cRand() * 0.6);
    const sx = 0.7 + cRand() * 0.75;
    const sy = 0.42 + cRand() * 0.32;
    const sz = 0.7 + cRand() * 0.7;
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    cobbleInstanced.setMatrixAt(i, dummy.matrix);
    cobbleInstanced.setColorAt(i, cobblePalette[Math.floor(cRand() * cobblePalette.length)]);
  }
  cobbleInstanced.instanceMatrix.needsUpdate = true;
  if (cobbleInstanced.instanceColor) cobbleInstanced.instanceColor.needsUpdate = true;
  cobbleInstanced.computeBoundingSphere();
  walkwayGroup.add(cobbleInstanced);
  root.add(walkwayGroup);

  // =========================================================================
  // 5. FIRE PIT SEATING COURT & TIMBER BENCH (Composite 10+ Parts)
  // =========================================================================
  const courtGroup = new THREE.Group();
  const courtCenter = new THREE.Vector3(3.45, 0, 3.65);
  const courtBaseY = groundHeightAt(courtCenter.x, courtCenter.z);
  courtGroup.position.set(courtCenter.x, courtBaseY + 0.025, courtCenter.z);

  // Compacted decomposed granite disc
  const courtDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.25, 2.32, 0.06, 36)),
    gravelCourtMat
  );
  courtDisc.position.y = 0.03;
  courtDisc.receiveShadow = !isSoftwareGl;
  courtGroup.add(courtDisc);

  // Stone edging border segments around fire court
  const edgeSegGeo = trackGeo(makeRoundedBlockGeometry(0.46, 0.11, 0.18, 0.015));
  const borderCount = 26;
  for (let i = 0; i < borderCount; i++) {
    const a = (i / borderCount) * Math.PI * 2;
    const seg = new THREE.Mesh(edgeSegGeo, wallMaterials.sandstone);
    seg.position.set(Math.cos(a) * 2.3, 0.065, Math.sin(a) * 2.3);
    seg.rotation.y = -a + Math.PI / 2;
    seg.castShadow = !isSoftwareGl;
    seg.receiveShadow = !isSoftwareGl;
    courtGroup.add(seg);
  }

  // Corten Steel Fire Pit Bowl (LatheGeometry + 3 curved wrought-iron legs + timber logs)
  const firePit = new THREE.Group();
  firePit.position.set(0, 0.06, 0);
  addContactShadow(firePit, 0.78, 0.78, 0.01, contactShadowMat, geometries);

  const bowlProfile = [
    new THREE.Vector2(0.0, 0.24),
    new THREE.Vector2(0.28, 0.26),
    new THREE.Vector2(0.56, 0.39),
    new THREE.Vector2(0.68, 0.56),
    new THREE.Vector2(0.64, 0.57),
    new THREE.Vector2(0.51, 0.42),
    new THREE.Vector2(0.24, 0.30),
    new THREE.Vector2(0.0, 0.28),
  ];
  const bowlMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(bowlProfile, 32)), cortenMat);
  bowlMesh.castShadow = !isSoftwareGl;
  bowlMesh.receiveShadow = !isSoftwareGl;
  firePit.add(bowlMesh);

  // 3 Curved forged iron legs
  for (let l = 0; l < 3; l++) {
    const ang = (l / 3) * Math.PI * 2 + 0.4;
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.44, 0.36, Math.sin(ang) * 0.44),
      new THREE.Vector3(Math.cos(ang) * 0.56, 0.19, Math.sin(ang) * 0.56),
      new THREE.Vector3(Math.cos(ang) * 0.48, 0.0, Math.sin(ang) * 0.48),
    ]);
    const legMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(legCurve, 12, 0.022, 8, false)),
      wroughtIronMat
    );
    legMesh.castShadow = !isSoftwareGl;
    firePit.add(legMesh);
  }

  // Crossed seasoned hardwood logs resting inside bowl
  const logGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.052, 0.58, 10));
  [
    [0, 0.37, 0.04, 1.38, 0.35, 0.15],
    [0.05, 0.39, -0.04, 1.42, -0.75, 0.12],
    [-0.06, 0.41, 0.02, 1.32, 1.25, -0.18],
  ].forEach(([lx, ly, lz, rx, ry, rz]) => {
    const log = new THREE.Mesh(logGeo, darkWoodMat);
    log.position.set(lx, ly, lz);
    log.rotation.set(rx, ry, rz);
    log.castShadow = !isSoftwareGl;
    firePit.add(log);
  });
  courtGroup.add(firePit);

  // Composite 7-part Hardwood & Black Steel Garden Bench
  const bench = new THREE.Group();
  bench.position.set(0.95, 0.06, 1.18);
  bench.rotation.y = -0.68;
  addContactShadow(bench, 0.98, 0.36, 0.01, contactShadowMat, geometries);

  const slatGeo = trackGeo(makeRoundedBlockGeometry(1.68, 0.045, 0.12, 0.008));
  [-0.14, 0, 0.14].forEach((zOff) => {
    const slat = new THREE.Mesh(slatGeo, darkWoodMat);
    slat.position.set(0, 0.46, zOff);
    slat.castShadow = !isSoftwareGl;
    slat.receiveShadow = !isSoftwareGl;
    bench.add(slat);
  });
  const frameGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.44, 0.44));
  [-0.68, 0.68].forEach((xOff) => {
    const legFrame = new THREE.Mesh(frameGeo, wroughtIronMat);
    legFrame.position.set(xOff, 0.22, 0);
    legFrame.castShadow = !isSoftwareGl;
    bench.add(legFrame);
  });
  const stretcher = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.38, 0.04, 0.04)),
    wroughtIronMat
  );
  stretcher.position.set(0, 0.16, 0);
  bench.add(stretcher);
  courtGroup.add(bench);
  root.add(courtGroup);

  // =========================================================================
  // 6. COMPOSITE AUSTRALIAN NATIVE TREES & FLORA (3–12+ Parts Each)
  // =========================================================================
  const createScribblyGum = (x: number, z: number, scale: number, rotY: number) => {
    const tree = new THREE.Group();
    const gy = groundHeightAt(x, z);
    tree.position.set(x, gy, z);
    tree.rotation.y = rotY;
    tree.scale.setScalar(scale);

    addContactShadow(tree, 2.2, 2.2, 0.03, contactShadowMat, geometries);

    // Root flare base
    const flare = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.26, 0.42, 0.45, 12)),
      barkMat
    );
    flare.position.y = 0.2;
    flare.castShadow = !isSoftwareGl;
    tree.add(flare);

    // Sinuous curved eucalyptus trunk (TubeGeometry)
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.0, 0),
      new THREE.Vector3(0.18, 1.4, 0.08),
      new THREE.Vector3(-0.08, 2.9, -0.1),
      new THREE.Vector3(0.12, 4.3, 0.04),
    ]);
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(trunkCurve, 20, 0.22, 10, false)),
      barkMat
    );
    trunk.castShadow = !isSoftwareGl;
    trunk.receiveShadow = !isSoftwareGl;
    tree.add(trunk);

    // 4 Forked limbs + layered irregular olive-sage canopies
    const limbs: [THREE.Vector3[], [number, number, number], number, THREE.Material][] = [
      [
        [new THREE.Vector3(-0.02, 2.6, -0.05), new THREE.Vector3(-0.95, 3.6, 0.45), new THREE.Vector3(-1.45, 4.35, 0.72)],
        [-1.55, 4.5, 0.75],
        1.15,
        foliageSageMat,
      ],
      [
        [new THREE.Vector3(0.05, 3.0, 0.0), new THREE.Vector3(1.05, 3.9, -0.35), new THREE.Vector3(1.55, 4.6, -0.58)],
        [1.6, 4.75, -0.55],
        1.22,
        foliageSilverMat,
      ],
      [
        [new THREE.Vector3(0.08, 3.6, 0.02), new THREE.Vector3(0.35, 4.7, 0.75)],
        [0.4, 5.0, 0.8],
        1.08,
        foliageDeepMat,
      ],
      [
        [new THREE.Vector3(0.12, 4.1, 0.04), new THREE.Vector3(-0.28, 5.15, -0.45)],
        [-0.25, 5.45, -0.35],
        1.32,
        foliageSageMat,
      ],
    ];

    const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 1));
    limbs.forEach(([pts, crownPos, crownRad, mat], idx) => {
      const bCurve = new THREE.CatmullRomCurve3(pts);
      const branch = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(bCurve, 12, 0.095, 8, false)),
        barkMat
      );
      branch.castShadow = !isSoftwareGl;
      tree.add(branch);

      const crown = new THREE.Mesh(canopyGeo, mat);
      crown.position.set(crownPos[0], crownPos[1], crownPos[2]);
      crown.scale.set(crownRad * 1.15, crownRad * 0.68, crownRad * 1.05);
      crown.rotation.set(idx * 0.4, idx * 0.9, 0.15);
      crown.castShadow = !isSoftwareGl;
      crown.receiveShadow = !isSoftwareGl;
      tree.add(crown);
    });

    swayTargets.push({ object: tree, baseRotZ: 0, phase: x * 0.7, amp: 0.008 });
    root.add(tree);
  };

  // Hero Central Coast Scribbly Gums framing upper native garden & outer bushland ridge
  createScribblyGum(-4.8, -3.6, 1.08, 0.4);
  createScribblyGum(4.9, -4.4, 1.16, 2.1);
  createScribblyGum(-8.6, -6.8, 1.3, 1.2);
  createScribblyGum(8.9, -6.2, 1.25, 3.8);
  createScribblyGum(-1.2, -9.2, 1.4, 2.7);
  createScribblyGum(2.8, -10.5, 1.35, 0.8);

  // Coastal Banksia (TubeGeometry woody branches + foliage + golden Lathe flower cones)
  const createBanksia = (x: number, z: number, scale: number) => {
    const group = new THREE.Group();
    group.position.set(x, groundHeightAt(x, z), z);
    group.scale.setScalar(scale);
    addContactShadow(group, 1.0, 1.0, 0.03, contactShadowMat, geometries);

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.12, 0.65, 0.05),
      new THREE.Vector3(-0.08, 1.25, -0.05),
    ]);
    const stem = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(stemCurve, 10, 0.08, 7, false)),
      darkWoodMat
    );
    stem.castShadow = !isSoftwareGl;
    group.add(stem);

    const leafClusterGeo = trackGeo(new THREE.DodecahedronGeometry(0.55, 1));
    [
      [0, 1.15, 0, 1.15, 0.85, 1.05],
      [-0.45, 0.95, 0.25, 0.82, 0.7, 0.85],
      [0.42, 1.0, -0.22, 0.88, 0.72, 0.82],
    ].forEach(([cx, cy, cz, sx, sy, sz]) => {
      const m = new THREE.Mesh(leafClusterGeo, foliageDeepMat);
      m.position.set(cx, cy, cz);
      m.scale.set(sx, sy, sz);
      m.castShadow = !isSoftwareGl;
      group.add(m);
    });

    // Golden cylindrical Banksia flower spikes (LatheGeometry)
    const spikeProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.055, 0.03),
      new THREE.Vector2(0.062, 0.14),
      new THREE.Vector2(0.052, 0.24),
      new THREE.Vector2(0.0, 0.27),
    ];
    const spikeGeo = trackGeo(new THREE.LatheGeometry(spikeProfile, 12));
    [
      [0.12, 1.54, 0.12],
      [-0.38, 1.32, 0.3],
      [0.42, 1.36, -0.16],
      [-0.12, 1.48, -0.28],
    ].forEach(([fx, fy, fz]) => {
      const spike = new THREE.Mesh(spikeGeo, banksiaGoldMat);
      spike.position.set(fx, fy, fz);
      spike.castShadow = !isSoftwareGl;
      group.add(spike);
    });

    root.add(group);
  };

  createBanksia(-2.3, -2.5, 1.05);
  createBanksia(2.6, -2.7, 0.95);
  createBanksia(5.8, -0.6, 0.92);

  // Australian Grass Tree (Xanthorrhoea — echoes photo 6 from Danscapes' real site!)
  const createGrassTree = (x: number, z: number, scale: number) => {
    const gt = new THREE.Group();
    gt.position.set(x, groundHeightAt(x, z), z);
    gt.scale.setScalar(scale);
    addContactShadow(gt, 0.85, 0.85, 0.03, contactShadowMat, geometries);

    const trunkProfile = [
      new THREE.Vector2(0.22, 0),
      new THREE.Vector2(0.18, 0.35),
      new THREE.Vector2(0.2, 0.72),
      new THREE.Vector2(0.16, 0.96),
      new THREE.Vector2(0.0, 0.98),
    ];
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(trunkProfile, 14)),
      charredTrunkMat
    );
    trunk.castShadow = !isSoftwareGl;
    gt.add(trunk);

    // Radiating crown of slender arched fronds
    const frondGeo = trackGeo(new THREE.ConeGeometry(0.028, 1.05, 4));
    frondGeo.translate(0, 0.52, 0);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const tier = i % 3;
      const frond = new THREE.Mesh(frondGeo, tier === 0 ? foliageSageMat : foliageSilverMat);
      frond.position.set(0, 0.92, 0);
      frond.rotation.y = a;
      frond.rotation.z = 0.45 + tier * 0.38;
      gt.add(frond);
    }

    // Iconic tall central spear stalk
    const spear = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.022, 0.032, 1.55, 8)),
      darkWoodMat
    );
    spear.position.y = 1.65;
    spear.castShadow = !isSoftwareGl;
    gt.add(spear);

    root.add(gt);
  };

  createGrassTree(0.45, -2.35, 1.0);
  createGrassTree(-4.6, 1.65, 0.86);

  // Kangaroo Paw Clusters (Crimson-amber native accents from verified client feedback!)
  const createKangarooPaw = (x: number, z: number) => {
    const kp = new THREE.Group();
    kp.position.set(x, groundHeightAt(x, z), z);

    const bladeGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.68, 4));
    bladeGeo.translate(0, 0.34, 0);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const leaf = new THREE.Mesh(bladeGeo, foliageDeepMat);
      leaf.rotation.y = a;
      leaf.rotation.z = 0.25 + (i % 3) * 0.16;
      kp.add(leaf);
    }

    const bloomGeo = trackGeo(new THREE.CapsuleGeometry(0.038, 0.12, 4, 8));
    [
      [0.08, 0.98, 0.04],
      [-0.1, 1.12, -0.05],
      [0.02, 0.88, -0.1],
    ].forEach(([bx, by, bz]) => {
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(bx * 0.5, by * 0.6, bz * 0.5),
        new THREE.Vector3(bx, by, bz),
      ]);
      const stalk = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(stalkCurve, 8, 0.014, 6, false)),
        foliageSageMat
      );
      kp.add(stalk);

      const bloom = new THREE.Mesh(bloomGeo, kangarooPawMat);
      bloom.position.set(bx, by + 0.04, bz);
      bloom.rotation.z = 0.45;
      kp.add(bloom);
    });
    swayTargets.push({ object: kp, baseRotZ: 0, phase: x * 1.4, amp: 0.018 });
    root.add(kp);
  };

  createKangarooPaw(-1.1, -1.9);
  createKangarooPaw(-3.3, -1.85);
  createKangarooPaw(1.65, -1.95);
  createKangarooPaw(4.5, 1.35);

  // Sculpted Evergreen Hedge & Flowering Westringia (echoes verified #AB80A2 plum blossom!)
  const createWestringiaMound = (x: number, z: number, rad: number) => {
    const mound = new THREE.Group();
    mound.position.set(x, groundHeightAt(x, z), z);
    addContactShadow(mound, rad * 1.05, rad * 1.05, 0.02, contactShadowMat, geometries);

    const bodyGeo = trackGeo(new THREE.DodecahedronGeometry(rad, 1));
    const main = new THREE.Mesh(bodyGeo, foliageSilverMat);
    main.position.y = rad * 0.55;
    main.scale.set(1.15, 0.72, 1.05);
    main.castShadow = !isSoftwareGl;
    main.receiveShadow = !isSoftwareGl;
    mound.add(main);

    const sub = new THREE.Mesh(bodyGeo, foliageSageMat);
    sub.position.set(rad * 0.45, rad * 0.42, rad * 0.25);
    sub.scale.set(0.7, 0.55, 0.68);
    mound.add(sub);

    // Delicate heather-plum flowers (#AB80A2) across upper dome
    const flowerGeo = trackGeo(new THREE.IcosahedronGeometry(0.055, 0));
    for (let f = 0; f < 10; f++) {
      const a = (f / 10) * Math.PI * 2 + x;
      const r = rad * (0.45 + (f % 3) * 0.22);
      const fl = new THREE.Mesh(flowerGeo, heatherPlumMat);
      fl.position.set(Math.cos(a) * r, rad * (0.82 - (f % 3) * 0.14), Math.sin(a) * r);
      mound.add(fl);
    }
    root.add(mound);
  };

  createWestringiaMound(-3.9, -1.5, 0.62);
  createWestringiaMound(-0.4, -2.55, 0.72);
  createWestringiaMound(3.4, -1.7, 0.66);
  createWestringiaMound(-4.4, 3.1, 0.58);
  createWestringiaMound(5.4, 4.9, 0.62);

  // Sculpted multi-part screening hedge along left rear boundary
  const hedgeGroup = new THREE.Group();
  const hedgeGeo = trackGeo(makeRoundedBlockGeometry(1.45, 1.25, 0.82, 0.14));
  for (let h = 0; h < 4; h++) {
    const seg = new THREE.Mesh(hedgeGeo, h % 2 === 0 ? foliageDeepMat : foliageSageMat);
    const hx = -6.2 + h * 1.25;
    const hz = -3.8 - h * 0.2;
    seg.position.set(hx, groundHeightAt(hx, hz) + 0.55, hz);
    seg.rotation.y = 0.16;
    seg.castShadow = !isSoftwareGl;
    seg.receiveShadow = !isSoftwareGl;
    hedgeGroup.add(seg);
  }
  root.add(hedgeGroup);

  // =========================================================================
  // 7. INSTANCED NATIVE LOMANDRA GRASS TUFTS (96 Instances)
  // =========================================================================
  const tuftCount = 96;
  const tuftGeo = trackGeo(new THREE.ConeGeometry(0.24, 0.52, 6));
  tuftGeo.translate(0, 0.22, 0);
  const tuftMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.0,
    })
  );
  const tuftMesh = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  tuftMesh.castShadow = !isSoftwareGl;
  tuftMesh.receiveShadow = !isSoftwareGl;

  const tuftColors = [
    new THREE.Color('#6b7a5b'),
    new THREE.Color('#5a6d49'),
    new THREE.Color('#80946a'),
    new THREE.Color('#4a5f3e'),
  ];
  for (let i = 0; i < tuftCount; i++) {
    const angle = (i / tuftCount) * Math.PI * 2;
    const isUpper = i < 52;
    const tx = isUpper
      ? (cRand() - 0.5) * 9.8
      : Math.cos(angle) * (6.2 + cRand() * 4.2);
    const tz = isUpper
      ? -1.4 - cRand() * 3.1
      : Math.sin(angle) * (5.2 + cRand() * 3.5);

    const ty = groundHeightAt(tx, tz) - 0.02;
    dummy.position.set(tx, ty, tz);
    dummy.rotation.set((cRand() - 0.5) * 0.22, cRand() * Math.PI * 2, (cRand() - 0.5) * 0.22);
    const s = 0.72 + cRand() * 0.58;
    dummy.scale.set(s, s * (0.85 + cRand() * 0.45), s);
    dummy.updateMatrix();
    tuftMesh.setMatrixAt(i, dummy.matrix);
    tuftMesh.setColorAt(i, tuftColors[Math.floor(cRand() * tuftColors.length)]);
  }
  tuftMesh.instanceMatrix.needsUpdate = true;
  if (tuftMesh.instanceColor) tuftMesh.instanceColor.needsUpdate = true;
  tuftMesh.computeBoundingSphere();
  root.add(tuftMesh);

  // =========================================================================
  // 8. DEDICATED RAYCASTING PROXY ZONES (Layer 1 — Zero Complex Mesh Intersects)
  // =========================================================================
  const proxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const addProxy = (
    zoneId: LandscapeZoneInfo['id'],
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number
  ) => {
    const proxy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), proxyMat);
    proxy.position.set(x, y, z);
    proxy.layers.set(1);
    proxy.userData.zoneId = zoneId;
    root.add(proxy);
    zoneProxies.push(proxy);
  };

  addProxy('retaining-wall', 9.2, 1.35, 1.2, 0, 0.72, -0.5);
  addProxy('native-garden', 9.0, 2.2, 3.4, 0, 2.0, -2.8);
  addProxy('stepping-lawn', 6.4, 0.55, 4.4, -0.5, 0.35, 3.0);
  addProxy('fire-court', 4.6, 1.1, 4.6, 3.45, 0.58, 3.65);

  return {
    root,
    wallMaterials,
    wallBlockMeshes,
    copingMeshes,
    crossSectionLayers: {
      copingGroup,
      drainageGroup,
      soilMulchGroup,
    },
    zoneProxies,
    swayTargets,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
