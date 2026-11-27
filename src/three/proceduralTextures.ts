import * as THREE from 'three';

export interface ProceduralTextureSet {
  sandstoneAlbedo: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  bushrockAlbedo: THREE.CanvasTexture;
  bushrockBump: THREE.CanvasTexture;
  timberAlbedo: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  lawnAlbedo: THREE.CanvasTexture;
  lawnBump: THREE.CanvasTexture;
  gravelAlbedo: THREE.CanvasTexture;
  gravelBump: THREE.CanvasTexture;
  barkAlbedo: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const textures: THREE.CanvasTexture[] = [];
  const register = (t: THREE.CanvasTexture) => {
    textures.push(t);
    return t;
  };

  // 1. Sydney Sandstone (Warm coastal buff with mineral striations)
  const [ssColC, ssCol] = createCanvas(512);
  const [ssBmpC, ssBmp] = createCanvas(512);
  const randSS = seededRandom(101);
  ssCol.fillStyle = '#d8c5a3';
  ssCol.fillRect(0, 0, 512, 512);
  ssBmp.fillStyle = '#808080';
  ssBmp.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.045) * 10 + (randSS() - 0.5) * 14;
    const r = Math.min(255, Math.max(150, Math.round(214 + wave)));
    const g = Math.min(255, Math.max(130, Math.round(192 + wave * 0.85)));
    const b = Math.min(255, Math.max(100, Math.round(154 + wave * 0.65)));
    ssCol.fillStyle = `rgba(${r},${g},${b},0.45)`;
    ssCol.fillRect(0, y, 512, 4);
    const bv = Math.round(128 + wave * 1.4);
    ssBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
    ssBmp.fillRect(0, y, 512, 3);
  }
  for (let i = 0; i < 4200; i++) {
    const x = randSS() * 512;
    const y = randSS() * 512;
    const sz = 1 + randSS() * 2.5;
    const dark = randSS() > 0.5;
    ssCol.fillStyle = dark ? 'rgba(130,104,74,0.18)' : 'rgba(248,238,216,0.22)';
    ssCol.fillRect(x, y, sz, sz);
    ssBmp.fillStyle = dark ? 'rgba(65,65,65,0.35)' : 'rgba(205,205,205,0.35)';
    ssBmp.fillRect(x, y, sz, sz);
  }

  // 2. Central Coast Bushrock (Weathered ironstone grey/ochre with moss flecks)
  const [brColC, brCol] = createCanvas(512);
  const [brBmpC, brBmp] = createCanvas(512);
  const randBR = seededRandom(202);
  brCol.fillStyle = '#8e8476';
  brCol.fillRect(0, 0, 512, 512);
  brBmp.fillStyle = '#7c7c7c';
  brBmp.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 360; i++) {
    const x = randBR() * 512;
    const y = randBR() * 512;
    const rad = 12 + randBR() * 42;
    const tone = randBR();
    brCol.fillStyle =
      tone < 0.35
        ? 'rgba(110,98,82,0.26)'
        : tone < 0.72
          ? 'rgba(156,144,124,0.24)'
          : tone < 0.9
            ? 'rgba(128,96,68,0.22)'
            : 'rgba(104,118,88,0.24)';
    brCol.beginPath();
    brCol.arc(x, y, rad, 0, Math.PI * 2);
    brCol.fill();

    const gVal = Math.round(70 + randBR() * 120);
    brBmp.fillStyle = `rgba(${gVal},${gVal},${gVal},0.32)`;
    brBmp.beginPath();
    brBmp.arc(x, y, rad * 0.85, 0, Math.PI * 2);
    brBmp.fill();
  }
  for (let i = 0; i < 3500; i++) {
    const x = randBR() * 512;
    const y = randBR() * 512;
    brBmp.fillStyle = randBR() > 0.5 ? 'rgba(30,30,30,0.4)' : 'rgba(225,225,225,0.35)';
    brBmp.fillRect(x, y, 2, 2);
  }

  // 3. Hardwood Timber Sleeper (Australian Spotted Gum grain)
  const [tmColC, tmCol] = createCanvas(512);
  const [tmBmpC, tmBmp] = createCanvas(512);
  const randTM = seededRandom(303);
  tmCol.fillStyle = '#8b6345';
  tmCol.fillRect(0, 0, 512, 512);
  tmBmp.fillStyle = '#808080';
  tmBmp.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const grain = Math.sin(y * 0.14) * 14 + Math.cos(y * 0.04) * 9 + (randTM() - 0.5) * 10;
    const r = Math.min(200, Math.max(75, Math.round(136 + grain)));
    const g = Math.min(155, Math.max(50, Math.round(97 + grain * 0.72)));
    const b = Math.min(115, Math.max(35, Math.round(67 + grain * 0.52)));
    tmCol.fillStyle = `rgb(${r},${g},${b})`;
    tmCol.fillRect(0, y, 512, 2);
    const bv = Math.min(220, Math.max(40, Math.round(128 + grain * 2)));
    tmBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
    tmBmp.fillRect(0, y, 512, 2);
  }
  // Subtle horizontal sleeper seam lines
  tmCol.fillStyle = 'rgba(42,28,18,0.55)';
  tmBmp.fillStyle = '#252525';
  for (let row = 1; row < 4; row++) {
    tmCol.fillRect(0, row * 128 - 2, 512, 4);
    tmBmp.fillRect(0, row * 128 - 2, 512, 4);
  }

  // 4. Manicured Couch Lawn Turf (Natural mottled mowing stripes)
  const [lnColC, lnCol] = createCanvas(512);
  const [lnBmpC, lnBmp] = createCanvas(512);
  const randLN = seededRandom(404);
  lnCol.fillStyle = '#5c7847';
  lnCol.fillRect(0, 0, 512, 512);
  lnBmp.fillStyle = '#787878';
  lnBmp.fillRect(0, 0, 512, 512);

  // Gentle mowing stripe bands
  for (let s = 0; s < 8; s++) {
    lnCol.fillStyle = s % 2 === 0 ? 'rgba(122,150,92,0.16)' : 'rgba(62,84,48,0.14)';
    lnCol.fillRect(s * 64, 0, 64, 512);
  }
  for (let i = 0; i < 9500; i++) {
    const x = randLN() * 512;
    const y = randLN() * 512;
    const shade = randLN();
    lnCol.fillStyle =
      shade < 0.35
        ? 'rgba(72,96,52,0.35)'
        : shade < 0.72
          ? 'rgba(110,138,82,0.3)'
          : 'rgba(148,168,112,0.22)';
    lnCol.fillRect(x, y, 2, 4);
    const bv = shade < 0.5 ? 95 : 168;
    lnBmp.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    lnBmp.fillRect(x, y, 2, 3);
  }

  // 5. Decomposed Granite / Crushed Gravel Court
  const [grColC, grCol] = createCanvas(512);
  const [grBmpC, grBmp] = createCanvas(512);
  const randGR = seededRandom(505);
  grCol.fillStyle = '#c8ae82';
  grCol.fillRect(0, 0, 512, 512);
  grBmp.fillStyle = '#808080';
  grBmp.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8500; i++) {
    const x = randGR() * 512;
    const y = randGR() * 512;
    const sz = 1.5 + randGR() * 3.2;
    const t = randGR();
    grCol.fillStyle =
      t < 0.3
        ? '#a78a5d'
        : t < 0.65
          ? '#d6be96'
          : t < 0.85
            ? '#8f7b62'
            : '#e5d4b5';
    grCol.fillRect(x, y, sz, sz);
    const bv = Math.round(55 + t * 165);
    grBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
    grBmp.fillRect(x, y, sz, sz);
  }

  // 6. Central Coast Scribbly Gum Eucalyptus Bark
  const [bkColC, bkCol] = createCanvas(512);
  const [bkBmpC, bkBmp] = createCanvas(512);
  const randBK = seededRandom(606);
  bkCol.fillStyle = '#cbc5b8';
  bkCol.fillRect(0, 0, 512, 512);
  bkBmp.fillStyle = '#828282';
  bkBmp.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i++) {
    const x = randBK() * 512;
    const y = randBK() * 512;
    const w = 18 + randBK() * 60;
    const h = 40 + randBK() * 140;
    bkCol.fillStyle = randBK() > 0.5 ? 'rgba(164,158,144,0.28)' : 'rgba(222,218,208,0.28)';
    bkCol.fillRect(x, y, w, h);
  }
  // Signature organic scribbly-gum markings
  bkCol.strokeStyle = 'rgba(92,82,68,0.45)';
  bkCol.lineWidth = 2;
  bkBmp.strokeStyle = 'rgba(40,40,40,0.5)';
  bkBmp.lineWidth = 2;
  for (let s = 0; s < 75; s++) {
    let sx = randBK() * 512;
    let sy = randBK() * 512;
    bkCol.beginPath();
    bkBmp.beginPath();
    bkCol.moveTo(sx, sy);
    bkBmp.moveTo(sx, sy);
    for (let step = 0; step < 5; step++) {
      sx += (randBK() - 0.5) * 32;
      sy += (randBK() - 0.5) * 24;
      bkCol.lineTo(sx, sy);
      bkBmp.lineTo(sx, sy);
    }
    bkCol.stroke();
    bkBmp.stroke();
  }

  // 7. Soft Radial Contact Shadow Texture
  const [shC, shCtx] = createCanvas(256);
  const grad = shCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(22, 28, 18, 0.58)');
  grad.addColorStop(0.55, 'rgba(22, 28, 18, 0.24)');
  grad.addColorStop(1, 'rgba(22, 28, 18, 0.0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);
  const contactShadow = register(new THREE.CanvasTexture(shC));
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.anisotropy = maxAnisotropy;

  return {
    sandstoneAlbedo: register(finalizeTexture(ssColC, true, maxAnisotropy, 1, 1)),
    sandstoneBump: register(finalizeTexture(ssBmpC, false, maxAnisotropy, 1, 1)),
    bushrockAlbedo: register(finalizeTexture(brColC, true, maxAnisotropy, 1, 1)),
    bushrockBump: register(finalizeTexture(brBmpC, false, maxAnisotropy, 1, 1)),
    timberAlbedo: register(finalizeTexture(tmColC, true, maxAnisotropy, 1, 1)),
    timberBump: register(finalizeTexture(tmBmpC, false, maxAnisotropy, 1, 1)),
    lawnAlbedo: register(finalizeTexture(lnColC, true, maxAnisotropy, 6, 6)),
    lawnBump: register(finalizeTexture(lnBmpC, false, maxAnisotropy, 6, 6)),
    gravelAlbedo: register(finalizeTexture(grColC, true, maxAnisotropy, 3, 3)),
    gravelBump: register(finalizeTexture(grBmpC, false, maxAnisotropy, 3, 3)),
    barkAlbedo: register(finalizeTexture(bkColC, true, maxAnisotropy, 1, 3)),
    barkBump: register(finalizeTexture(bkBmpC, false, maxAnisotropy, 1, 3)),
    contactShadow,
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}
