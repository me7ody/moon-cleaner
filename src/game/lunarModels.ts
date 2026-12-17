import * as THREE from 'three';
import { EquipmentItem, RelicDef, TreasureVisualKind } from './catalog';

export const MOON_RADIUS = 11.5;

// Deterministic PRNG so craters and regolith look consistent and crisp
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Dynamic procedural equirectangular lunar albedo + bump texture system.
 * Supports real-time toothbrush wiping (dirty soot -> pearlescent clean moonstone)
 * and area-weighted cleanliness coverage measurement.
 */
export class LunarSurfaceCanvas {
  public readonly width = 1024;
  public readonly height = 512;
  public readonly albedoTexture: THREE.CanvasTexture;
  public readonly bumpTexture: THREE.CanvasTexture;

  private readonly cleanCanvas: HTMLCanvasElement;
  private readonly dirtyCanvas: HTMLCanvasElement;
  private readonly compositeCanvas: HTMLCanvasElement;
  private readonly compCtx: CanvasRenderingContext2D;

  private readonly gridW = 64;
  private readonly gridH = 32;
  private readonly grid: Float32Array;
  private readonly weights: Float32Array;
  private totalWeight = 0;
  private cleanedWeight = 0;
  private dirtyFlag = false;

  constructor(maxAnisotropy: number) {
    this.cleanCanvas = document.createElement('canvas');
    this.cleanCanvas.width = this.width;
    this.cleanCanvas.height = this.height;

    this.dirtyCanvas = document.createElement('canvas');
    this.dirtyCanvas.width = this.width;
    this.dirtyCanvas.height = this.height;

    this.compositeCanvas = document.createElement('canvas');
    this.compositeCanvas.width = this.width;
    this.compositeCanvas.height = this.height;
    this.compCtx = this.compositeCanvas.getContext('2d')!;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 512;
    bumpCanvas.height = 256;

    this.grid = new Float32Array(this.gridW * this.gridH);
    this.weights = new Float32Array(this.gridW * this.gridH);
    for (let gy = 0; gy < this.gridH; gy++) {
      const lat = ((gy + 0.5) / this.gridH - 0.5) * Math.PI;
      const w = Math.max(0.12, Math.cos(lat));
      for (let gx = 0; gx < this.gridW; gx++) {
        const idx = gy * this.gridW + gx;
        this.weights[idx] = w;
        this.totalWeight += w;
      }
    }

    this.paintBaseLayers(bumpCanvas);

    this.albedoTexture = new THREE.CanvasTexture(this.compositeCanvas);
    this.albedoTexture.colorSpace = THREE.SRGBColorSpace;
    this.albedoTexture.wrapS = THREE.RepeatWrapping;
    this.albedoTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.albedoTexture.anisotropy = maxAnisotropy;

    this.bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    this.bumpTexture.wrapS = THREE.RepeatWrapping;
    this.bumpTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.bumpTexture.anisotropy = maxAnisotropy;

    this.resetDirt();
  }

  private paintBaseLayers(bumpCanvas: HTMLCanvasElement): void {
    const rand = mulberry32(19690720);
    const cCtx = this.cleanCanvas.getContext('2d')!;
    const dCtx = this.dirtyCanvas.getContext('2d')!;
    const bCtx = bumpCanvas.getContext('2d')!;

    // 1. Clean porcelain-silver lunar base
    const cleanGrad = cCtx.createLinearGradient(0, 0, 0, this.height);
    cleanGrad.addColorStop(0, '#eef5ff');
    cleanGrad.addColorStop(0.5, '#dde7f4');
    cleanGrad.addColorStop(1, '#eaf2fc');
    cCtx.fillStyle = cleanGrad;
    cCtx.fillRect(0, 0, this.width, this.height);

    // Subtle pearlescent lunar maria
    for (let i = 0; i < 26; i++) {
      const x = rand() * this.width;
      const y = (0.14 + rand() * 0.72) * this.height;
      const r = 38 + rand() * 95;
      const g = cCtx.createRadialGradient(x, y, r * 0.15, x, y, r);
      g.addColorStop(0, 'rgba(182, 198, 222, 0.34)');
      g.addColorStop(1, 'rgba(182, 198, 222, 0)');
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();
    }

    // 2. Bump base
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, bumpCanvas.width, bumpCanvas.height);

    // 3. Sculpted craters across both Clean Albedo and Bump map
    for (let i = 0; i < 145; i++) {
      const x = rand() * this.width;
      const y = (0.08 + rand() * 0.84) * this.height;
      const r = 6 + Math.pow(rand(), 2.2) * 44;

      // Clean crater ring highlight & gentle interior
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fillStyle = 'rgba(176, 190, 212, 0.28)';
      cCtx.fill();
      cCtx.lineWidth = Math.max(1.2, r * 0.08);
      cCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      cCtx.stroke();

      // Matching bump crater
      const bx = (x / this.width) * bumpCanvas.width;
      const by = (y / this.height) * bumpCanvas.height;
      const br = (r / this.width) * bumpCanvas.width;
      const bg = bCtx.createRadialGradient(bx, by, br * 0.2, bx, by, br * 1.15);
      bg.addColorStop(0, '#444444');
      bg.addColorStop(0.74, '#626262');
      bg.addColorStop(0.88, '#c8c8c8');
      bg.addColorStop(1, '#808080');
      bCtx.fillStyle = bg;
      bCtx.beginPath();
      bCtx.arc(bx, by, br * 1.15, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine crystalline sparkle speckles on clean moon
    for (let i = 0; i < 900; i++) {
      const x = rand() * this.width;
      const y = rand() * this.height;
      const s = 0.8 + rand() * 1.6;
      cCtx.fillStyle = rand() > 0.4 ? 'rgba(255,255,255,0.42)' : 'rgba(148,175,212,0.22)';
      cCtx.fillRect(x, y, s, s);
    }

    // 4. Dirty dusty regolith + meteorite soot layer (high contrast vs gleaming clean moonstone)
    dCtx.drawImage(this.cleanCanvas, 0, 0);
    dCtx.fillStyle = 'rgba(42, 37, 35, 0.84)';
    dCtx.fillRect(0, 0, this.width, this.height);

    // Soot blotches & dusty basalt grime
    for (let i = 0; i < 210; i++) {
      const x = rand() * this.width;
      const y = rand() * this.height;
      const r = 16 + rand() * 62;
      const dark = rand() > 0.35;
      const g = dCtx.createRadialGradient(x, y, r * 0.1, x, y, r);
      g.addColorStop(0, dark ? 'rgba(28, 24, 24, 0.78)' : 'rgba(84, 73, 62, 0.58)');
      g.addColorStop(1, 'rgba(28, 24, 24, 0)');
      dCtx.fillStyle = g;
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.fill();
    }

    // Dusty speckle grain
    for (let i = 0; i < 1400; i++) {
      const x = rand() * this.width;
      const y = rand() * this.height;
      dCtx.fillStyle = rand() > 0.5 ? 'rgba(34, 30, 30, 0.38)' : 'rgba(128, 118, 106, 0.3)';
      dCtx.fillRect(x, y, 2, 2);
    }
  }

  public resetDirt(): void {
    this.compCtx.drawImage(this.dirtyCanvas, 0, 0);
    this.grid.fill(0);
    this.cleanedWeight = 0;
    // Polish a small welcoming starter halo around the spawn beacon (normal = 0, 0.15, 0.988)
    this.scrubAtWorldNormal(0, 0.15, 0.988, 0.17, 1.0, false);
    this.albedoTexture.needsUpdate = true;
    this.dirtyFlag = false;
  }

  public getCleanPercent(): number {
    if (this.totalWeight <= 0) return 0;
    return Math.min(100, (this.cleanedWeight / this.totalWeight) * 100);
  }

  public flushTextureIfDirty(): void {
    if (this.dirtyFlag) {
      this.albedoTexture.needsUpdate = true;
      this.dirtyFlag = false;
    }
  }

  public scrubAtWorldNormal(
    nx: number,
    ny: number,
    nz: number,
    angularRadius: number,
    strength = 1.0,
    countStats = true
  ): { newlyCleanedCells: number; cleanPercent: number } {
    // Convert unit normal to Three.js SphereGeometry UV
    const u = 0.5 + Math.atan2(nx, nz) / (Math.PI * 2);
    const clampedY = Math.max(-1, Math.min(1, ny));
    const v = 0.5 - Math.asin(clampedY) / Math.PI;

    const px = u * this.width;
    const py = v * this.height;
    const latCos = Math.max(0.25, Math.sqrt(Math.max(0.01, 1 - clampedY * clampedY)));
    const radY = Math.max(10, (angularRadius / Math.PI) * this.height);
    const radX = Math.min(this.width * 0.28, radY / latCos);

    // Stamp clean moonstone onto composite canvas (with horizontal seam wrap)
    const drawCleanOval = (cx: number) => {
      this.compCtx.save();
      this.compCtx.beginPath();
      this.compCtx.ellipse(cx, py, radX, radY, 0, 0, Math.PI * 2);
      this.compCtx.clip();
      this.compCtx.globalAlpha = Math.min(1, 0.55 + strength * 0.45);
      this.compCtx.drawImage(
        this.cleanCanvas,
        Math.max(0, cx - radX - 2),
        Math.max(0, py - radY - 2),
        Math.min(this.width, radX * 2 + 4),
        Math.min(this.height, radY * 2 + 4),
        Math.max(0, cx - radX - 2),
        Math.max(0, py - radY - 2),
        Math.min(this.width, radX * 2 + 4),
        Math.min(this.height, radY * 2 + 4)
      );
      this.compCtx.restore();
    };

    drawCleanOval(px);
    if (px - radX < 0) drawCleanOval(px + this.width);
    if (px + radX > this.width) drawCleanOval(px - this.width);

    // Update spherical coverage grid
    const gxCenter = u * this.gridW;
    const gyCenter = v * this.gridH;
    const gRadY = Math.max(1.2, (angularRadius / Math.PI) * this.gridH * 1.15);
    const gRadX = Math.max(1.2, gRadY / latCos);

    let newlyCleanedCells = 0;
    const minGy = Math.max(0, Math.floor(gyCenter - gRadY));
    const maxGy = Math.min(this.gridH - 1, Math.ceil(gyCenter + gRadY));
    const minGx = Math.floor(gxCenter - gRadX);
    const maxGx = Math.ceil(gxCenter + gRadX);

    for (let gy = minGy; gy <= maxGy; gy++) {
      const dy = (gy + 0.5 - gyCenter) / gRadY;
      for (let gxRaw = minGx; gxRaw <= maxGx; gxRaw++) {
        const dx = (gxRaw + 0.5 - gxCenter) / gRadX;
        const distSq = dx * dx + dy * dy;
        if (distSq > 1) continue;

        const gx = ((gxRaw % this.gridW) + this.gridW) % this.gridW;
        const idx = gy * this.gridW + gx;
        const prev = this.grid[idx];
        const add = (1 - distSq * 0.55) * 0.65 * strength;
        const next = Math.min(1, prev + add);
        if (next > prev) {
          this.grid[idx] = next;
          this.cleanedWeight += (next - prev) * this.weights[idx];
          if (countStats && prev < 0.7 && next >= 0.7) {
            newlyCleanedCells += 1;
          }
        }
      }
    }

    this.dirtyFlag = true;
    return {
      newlyCleanedCells,
      cleanPercent: this.getCleanPercent(),
    };
  }

  public dirtyAtWorldNormal(nx: number, ny: number, nz: number, angularRadius: number): void {
    const u = 0.5 + Math.atan2(nx, nz) / (Math.PI * 2);
    const clampedY = Math.max(-1, Math.min(1, ny));
    const v = 0.5 - Math.asin(clampedY) / Math.PI;
    const px = u * this.width;
    const py = v * this.height;
    const latCos = Math.max(0.28, Math.sqrt(Math.max(0.01, 1 - clampedY * clampedY)));
    const radY = Math.max(8, (angularRadius / Math.PI) * this.height);
    const radX = Math.min(this.width * 0.16, radY / latCos);

    const drawDirtyOval = (cx: number) => {
      this.compCtx.save();
      this.compCtx.beginPath();
      this.compCtx.ellipse(cx, py, radX, radY, 0, 0, Math.PI * 2);
      this.compCtx.clip();
      this.compCtx.globalAlpha = 0.72;
      this.compCtx.drawImage(
        this.dirtyCanvas,
        Math.max(0, cx - radX - 2),
        Math.max(0, py - radY - 2),
        Math.min(this.width, radX * 2 + 4),
        Math.min(this.height, radY * 2 + 4),
        Math.max(0, cx - radX - 2),
        Math.max(0, py - radY - 2),
        Math.min(this.width, radX * 2 + 4),
        Math.min(this.height, radY * 2 + 4)
      );
      this.compCtx.restore();
    };
    drawDirtyOval(px);
    if (px - radX < 0) drawDirtyOval(px + this.width);
    if (px + radX > this.width) drawDirtyOval(px - this.width);

    const gxCenter = u * this.gridW;
    const gyCenter = v * this.gridH;
    const gRadY = Math.max(1.0, (angularRadius / Math.PI) * this.gridH);
    const gRadX = Math.max(1.0, gRadY / latCos);
    for (let gy = Math.max(0, Math.floor(gyCenter - gRadY)); gy <= Math.min(this.gridH - 1, Math.ceil(gyCenter + gRadY)); gy++) {
      const dy = (gy + 0.5 - gyCenter) / gRadY;
      for (let gxRaw = Math.floor(gxCenter - gRadX); gxRaw <= Math.ceil(gxCenter + gRadX); gxRaw++) {
        const dx = (gxRaw + 0.5 - gxCenter) / gRadX;
        if (dx * dx + dy * dy > 1) continue;
        const gx = ((gxRaw % this.gridW) + this.gridW) % this.gridW;
        const idx = gy * this.gridW + gx;
        const prev = this.grid[idx];
        const next = Math.max(0, prev - 0.5);
        this.grid[idx] = next;
        this.cleanedWeight -= (prev - next) * this.weights[idx];
      }
    }
    this.dirtyFlag = true;
  }

  public dispose(): void {
    this.albedoTexture.dispose();
    this.bumpTexture.dispose();
  }
}

export interface ToothbrushRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  bristleGroup: THREE.Group;
  handleMat: THREE.MeshPhysicalMaterial;
  accentMat: THREE.MeshStandardMaterial;
  bristleMat: THREE.MeshStandardMaterial;
  pasteMat: THREE.MeshPhysicalMaterial;
  foamColor: THREE.Color;
  applyEquipment: (handle: EquipmentItem, bristle: EquipmentItem, paste: EquipmentItem) => void;
}

/**
 * Clean, iconic everyday 3D Toothbrush: smooth curved handle, thumb grip pad
 * with subtle ridges, slender neck, oval brush head, 18 animated bristle tufts,
 * toothpaste swirl ribbon, and grounded contact shadow disc.
 */
export function createToothbrushRig(): ToothbrushRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const handleMat = new THREE.MeshPhysicalMaterial({
    color: '#f1f5f9',
    roughness: 0.42,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });

  const gripMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.88,
    metalness: 0.02,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.35,
    metalness: 0.15,
  });

  const bristleMat = new THREE.MeshStandardMaterial({
    color: '#e0f2fe',
    roughness: 0.74,
    metalness: 0.0,
  });

  const pasteMat = new THREE.MeshPhysicalMaterial({
    color: '#5eead4',
    roughness: 0.2,
    metalness: 0.0,
    clearcoat: 0.85,
    emissive: '#134e4a',
    emissiveIntensity: 0.25,
  });

  // Build the entire toothbrush cleanly along local Z inside a single slightly-angled spine group
  const spineGroup = new THREE.Group();
  spineGroup.position.set(0, 0.38, 0.2);
  spineGroup.rotation.x = -0.18; // gentle natural brush tilt: bristles down on Moon, tail slightly raised
  bodyGroup.add(spineGroup);

  // 1. Sleek ergonomic flat-oval toothbrush handle (Z = -1.65 to -0.15)
  const handleShape = new THREE.Shape();
  handleShape.moveTo(-0.19, -1.5);
  handleShape.quadraticCurveTo(-0.24, -0.75, -0.11, 0.02);
  handleShape.lineTo(0.11, 0.02);
  handleShape.quadraticCurveTo(0.24, -0.75, 0.19, -1.5);
  handleShape.quadraticCurveTo(0, -1.72, -0.19, -1.5);

  const handleGeo = new THREE.ExtrudeGeometry(handleShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  // Rotate extruded XY shape onto XZ plane so Y is thickness and Z is length
  handleGeo.rotateX(Math.PI / 2);
  // ExtrudeGeometry goes from y=0 to y=-depth after rotateX(PI/2); center thickness around y=0
  handleGeo.translate(0, 0.07, 0);
  const handleMesh = new THREE.Mesh(handleGeo, handleMat);
  handleMesh.castShadow = true;
  spineGroup.add(handleMesh);

  // 2. Flush colorful rubber thumb grip inlaid on the top of the handle
  const gripGeo = new THREE.CapsuleGeometry(0.105, 0.56, 6, 12);
  const gripMesh = new THREE.Mesh(gripGeo, accentMat);
  gripMesh.rotation.x = Math.PI / 2;
  gripMesh.scale.set(1.05, 1.0, 0.36);
  gripMesh.position.set(0, 0.11, -0.82);
  spineGroup.add(gripMesh);

  const ridgeGeo = new THREE.BoxGeometry(0.14, 0.022, 0.032);
  for (let i = -1; i <= 1; i++) {
    const ridge = new THREE.Mesh(ridgeGeo, gripMat);
    ridge.position.set(0, 0.142, -0.82 + i * 0.13);
    spineGroup.add(ridge);
  }

  // 3. Seamless tapered neck joining handle (Z = -0.05) right into brush head (Z = +0.58)
  const neckGeo = new THREE.CylinderGeometry(0.088, 0.115, 0.72, 14);
  const neckMesh = new THREE.Mesh(neckGeo, handleMat);
  neckMesh.rotation.x = Math.PI / 2;
  neckMesh.scale.set(1.0, 1.0, 0.72);
  neckMesh.position.set(0, 0.0, 0.28);
  neckMesh.castShadow = true;
  spineGroup.add(neckMesh);

  // 4. Rounded classic oval brush head plate (Z = +0.52 to +1.18)
  const headGeo = new THREE.CapsuleGeometry(0.21, 0.42, 8, 14);
  const headMesh = new THREE.Mesh(headGeo, handleMat);
  headMesh.rotation.x = Math.PI / 2;
  headMesh.scale.set(1.0, 1.0, 0.46);
  headMesh.position.set(0, 0.0, 0.84);
  headMesh.castShadow = true;
  spineGroup.add(headMesh);

  // 5. Three staggered rows of animated bristle tufts (18 tufts) seated directly under head
  const bristleGroup = new THREE.Group();
  bristleGroup.position.set(0, -0.06, 0.84);
  const tuftGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.34, 6);
  const rowX = [-0.125, 0, 0.125];
  const colZ = [-0.27, -0.16, -0.05, 0.06, 0.17, 0.28];
  for (const rx of rowX) {
    for (const cz of colZ) {
      const tuft = new THREE.Mesh(tuftGeo, bristleMat);
      tuft.position.set(rx, -0.17, cz);
      bristleGroup.add(tuft);
    }
  }
  spineGroup.add(bristleGroup);

  // 6. Fresh pastel toothpaste swirl ribbon hugging the bristle tips
  const pasteCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, -0.24, 0.58),
    new THREE.Vector3(0.07, -0.22, 0.74),
    new THREE.Vector3(-0.06, -0.23, 0.9),
    new THREE.Vector3(0.05, -0.24, 1.05),
  ]);
  const pasteGeo = new THREE.TubeGeometry(pasteCurve, 16, 0.068, 8, false);
  const pasteMesh = new THREE.Mesh(pasteGeo, pasteMat);
  spineGroup.add(pasteMesh);

  // 7. Soft radial contact shadow grounded beneath brush head
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sg = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  sg.addColorStop(0, 'rgba(5, 8, 16, 0.55)');
  sg.addColorStop(1, 'rgba(5, 8, 16, 0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.72, 20),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(0, 0.03, 0.65);
  root.add(shadowDisc);

  const foamColor = new THREE.Color('#7ef3dc');

  const applyEquipment = (handle: EquipmentItem, bristle: EquipmentItem, paste: EquipmentItem) => {
    handleMat.color.set(handle.visual.primaryHex);
    handleMat.roughness = handle.visual.roughness;
    handleMat.metalness = handle.visual.metalness;
    accentMat.color.set(handle.visual.accentHex);

    bristleMat.color.set(bristle.visual.primaryHex);
    bristleMat.roughness = bristle.visual.roughness;
    bristleMat.metalness = bristle.visual.metalness;

    pasteMat.color.set(paste.visual.primaryHex);
    pasteMat.emissive.set(paste.visual.primaryHex);
    pasteMat.emissiveIntensity = 0.22;
    foamColor.set(paste.visual.foamHex ?? paste.visual.primaryHex);
  };

  return {
    root,
    bodyGroup,
    bristleGroup,
    handleMat,
    accentMat,
    bristleMat,
    pasteMat,
    foamColor,
    applyEquipment,
  };
}

/**
 * Helper to anchor any surface landmark or entity flush on the lunar sphere
 */
export function placeOnMoonSurface(obj: THREE.Object3D, normal: THREE.Vector3, radialOffset = 0): void {
  const n = normal.clone().normalize();
  obj.position.copy(n).multiplyScalar(MOON_RADIUS + radialOffset);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
}

export function latLonToNormal(lat: number, lon: number, target = new THREE.Vector3()): THREE.Vector3 {
  const cosLat = Math.cos(lat);
  return target.set(cosLat * Math.sin(lon), Math.sin(lat), cosLat * Math.cos(lon)).normalize();
}

/**
 * Composite 6-part Lunar Beacon Tower (landmark visible from spawn)
 */
export function createLunarBeaconTower(): { group: THREE.Group; dish: THREE.Object3D } {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.65, metalness: 0.2 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.8 });
  const goldFoil = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.25, metalness: 0.9 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#fbbf24',
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });

  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 0.24, 8), darkMetal);
  pad.position.y = 0.12;
  group.add(pad);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 2.2, 8), baseMat);
  spire.position.y = 1.3;
  spire.castShadow = true;
  group.add(spire);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 8, 16), goldFoil);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 2.05;
  group.add(ring);

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), lanternMat);
  lantern.position.y = 2.6;
  group.add(lantern);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.36, 8), darkMetal);
  cap.position.y = 3.0;
  group.add(cap);

  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 2.05, 0);
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42),
    baseMat
  );
  dish.position.set(0.65, 0.08, 0);
  dish.rotation.z = -Math.PI / 2.6;
  dishPivot.add(dish);
  group.add(dishPivot);

  return { group, dish: dishPivot };
}

/**
 * Composite 6-part Retro Lunar Rover landmark
 */
export function createLunarRover(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5, metalness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.22, metalness: 0.88 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85, metalness: 0.15 });
  const solarMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.18, metalness: 0.72 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.55), bodyMat);
  chassis.position.y = 0.42;
  chassis.castShadow = true;
  group.add(chassis);

  const foilCore = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.8), goldMat);
  foilCore.position.set(0, 0.68, -0.15);
  group.add(foilCore);

  const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const sx of [-0.66, 0.66]) {
    for (const sz of [-0.55, 0, 0.55]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(sx, 0.22, sz);
      group.add(wheel);
    }
  }

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 8), bodyMat);
  mast.position.set(0, 0.96, 0.45);
  group.add(mast);

  const cameraHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.22), wheelMat);
  cameraHead.position.set(0, 1.42, 0.48);
  group.add(cameraHead);

  const solarWing = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.05, 0.65), solarMat);
  solarWing.position.set(0, 0.86, -0.25);
  solarWing.rotation.x = -0.28;
  group.add(solarWing);

  return group;
}

/**
 * Luminous procedural Earth floating in deep space
 */
export function createEarthBackdrop(): THREE.Group {
  const group = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(4242);

  // Deep ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 256);
  ocean.addColorStop(0, '#1e40af');
  ocean.addColorStop(0.5, '#0284c7');
  ocean.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 512, 256);

  // Stylized continents
  for (let i = 0; i < 24; i++) {
    const x = rand() * 512;
    const y = 36 + rand() * 184;
    const rx = 20 + rand() * 54;
    const ry = 12 + rand() * 30;
    ctx.fillStyle = rand() > 0.35 ? '#34d399' : '#d9c58e';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Swirling cloud ribbons
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const y = 16 + rand() * 224;
    ctx.beginPath();
    ctx.ellipse(x, y, 22 + rand() * 65, 4 + rand() * 10, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const earthTex = new THREE.CanvasTexture(canvas);
  earthTex.colorSpace = THREE.SRGBColorSpace;

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(7.2, 32, 24),
    new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.62,
      metalness: 0.05,
      emissive: '#0c4a6e',
      emissiveIntensity: 0.25,
    })
  );
  group.add(earth);

  // Atmospheric rim shell
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(7.65, 28, 20),
    new THREE.MeshBasicMaterial({
      color: '#60a5fa',
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  group.add(halo);

  return group;
}

/**
 * Procedural Starfield (Points)
 */
export function createStarfield(): THREE.Points {
  const count = 950;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rand = mulberry32(9901);
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = 95 + rand() * 120;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const tint = rand();
    if (tint < 0.25) c.set('#bae6fd');
    else if (tint < 0.45) c.set('#fde68a');
    else c.set('#f8fafc');
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 1.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      sizeAttenuation: true,
      depthWrite: false,
    })
  );
}

/**
 * Instanced lunar crater boulders with per-instance scale (±15%) & tint variation
 */
export function createLunarRocksInstanced(): THREE.InstancedMesh {
  const count = 42;
  const geo = new THREE.DodecahedronGeometry(0.42, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: '#6b7280',
    roughness: 0.94,
    metalness: 0.04,
    flatShading: true,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const rand = mulberry32(7733);
  const dummy = new THREE.Object3D();
  const n = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const col = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const lat = (rand() - 0.5) * 2.55;
    const lon = (rand() - 0.5) * Math.PI * 2;
    latLonToNormal(lat, lon, n);
    // Keep spawn area clear
    if (n.z > 0.88 && Math.abs(n.y - 0.15) < 0.25) {
      n.set(-n.x, n.y, -n.z).normalize();
    }
    dummy.position.copy(n).multiplyScalar(MOON_RADIUS - 0.08);
    dummy.quaternion.setFromUnitVectors(up, n);
    dummy.rotateY(rand() * Math.PI * 2);
    const s = 0.68 + rand() * 0.65;
    dummy.scale.set(s * (0.9 + rand() * 0.25), s * 0.58, s * (0.9 + rand() * 0.25));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    const shade = 0.22 + rand() * 0.16;
    col.setRGB(shade, shade * 0.97, shade * 1.03);
    mesh.setColorAt(i, col);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Hazard / Creature 1: Skittering Dust Bunny (逃逸尘团)
 */
export function createDustBunnyMesh(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#44403c', roughness: 0.92, metalness: 0.02 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), bodyMat);
  body.position.y = 0.4;
  g.add(body);

  const earGeo = new THREE.CapsuleGeometry(0.08, 0.26, 4, 8);
  const earL = new THREE.Mesh(earGeo, bodyMat);
  earL.position.set(-0.18, 0.76, 0);
  earL.rotation.z = 0.28;
  g.add(earL);

  const earR = new THREE.Mesh(earGeo, bodyMat);
  earR.position.set(0.18, 0.76, 0);
  earR.rotation.z = -0.28;
  g.add(earR);

  const eyeGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.14, 0.45, 0.34);
  g.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.14, 0.45, 0.34);
  g.add(eyeR);

  return g;
}

/**
 * Hazard / Creature 2: Static Regolith Urchin (静电浮雷) with telegraph ring
 */
export function createStaticUrchinMesh(): { group: THREE.Group; ring: THREE.Mesh; coreMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const coreMat = new THREE.MeshStandardMaterial({
    color: '#312e81',
    emissive: '#f59e0b',
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.75,
  });
  const spikeMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    roughness: 0.3,
    metalness: 0.85,
  });

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), coreMat);
  core.position.y = 0.62;
  group.add(core);

  const spikeGeo = new THREE.ConeGeometry(0.08, 0.32, 6);
  const dirs = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  for (const [dx, dy, dz] of dirs) {
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    spike.position.set(dx * 0.44, 0.62 + dy * 0.44, dz * 0.44);
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz));
    group.add(spike);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 24),
    new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  return { group, ring, coreMat };
}

/**
 * Hazard / Creature 3: Soot Geyser Vent (陨坑泥沼喷口) with glowing magma-soot telegraph
 */
export function createSootGeyserMesh(): { group: THREE.Group; ring: THREE.Mesh; coreMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const rimMat = new THREE.MeshStandardMaterial({ color: '#3f3f46', roughness: 0.9, flatShading: true });
  const coreMat = new THREE.MeshStandardMaterial({
    color: '#9f1239',
    emissive: '#fb7185',
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 0.36, 9, 1, true), rimMat);
  rim.position.y = 0.18;
  group.add(rim);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12), coreMat);
  core.position.y = 0.24;
  group.add(core);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 1.0, 24),
    new THREE.MeshBasicMaterial({
      color: '#fb7185',
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  group.add(ring);

  return { group, ring, coreMat };
}

export interface RelicVisualHandle {
  group: THREE.Group;
  mound: THREE.Mesh;
  artifactGroup: THREE.Group;
  haloRing: THREE.Mesh;
  spire: THREE.Mesh | null;
}

interface SharedRelicPool {
  moundGeo: THREE.BufferGeometry;
  moundMat: THREE.MeshStandardMaterial;
  metalGoldMat: THREE.MeshStandardMaterial;
  metalSilverMat: THREE.MeshStandardMaterial;
  haloGeo: THREE.BufferGeometry;
  spireGeo: THREE.BufferGeometry;
  geometries: Record<string, THREE.BufferGeometry>;
  accentMats: Map<string, THREE.MeshStandardMaterial>;
  basicAccentMats: Map<string, THREE.MeshBasicMaterial>;
}

let sharedRelicPool: SharedRelicPool | null = null;

function getSharedRelicPool(): SharedRelicPool {
  if (sharedRelicPool) return sharedRelicPool;

  sharedRelicPool = {
    moundGeo: new THREE.ConeGeometry(0.62, 0.36, 7),
    moundMat: new THREE.MeshStandardMaterial({
      color: '#57534e',
      roughness: 0.92,
      flatShading: true,
    }),
    metalGoldMat: new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#78350f',
      emissiveIntensity: 0.25,
      roughness: 0.26,
      metalness: 0.78,
    }),
    metalSilverMat: new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      emissive: '#1e293b',
      emissiveIntensity: 0.2,
      roughness: 0.25,
      metalness: 0.82,
    }),
    haloGeo: new THREE.RingGeometry(0.56, 0.72, 24),
    spireGeo: new THREE.CylinderGeometry(0.03, 0.17, 1.45, 10, 1, true),
    geometries: {
      crystalMain: new THREE.ConeGeometry(0.14, 0.56, 6),
      crystalSide: new THREE.ConeGeometry(0.09, 0.34, 5),
      capsuleBody: new THREE.CylinderGeometry(0.14, 0.14, 0.36, 10),
      capsuleCap: new THREE.SphereGeometry(0.14, 10, 8),
      capsuleBand: new THREE.CylinderGeometry(0.155, 0.155, 0.09, 10),
      orbCore: new THREE.IcosahedronGeometry(0.2, 1),
      orbRing: new THREE.TorusGeometry(0.32, 0.032, 6, 20),
      chaliceCup: new THREE.CylinderGeometry(0.22, 0.09, 0.24, 10),
      chaliceStem: new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8),
      chaliceBase: new THREE.CylinderGeometry(0.15, 0.18, 0.06, 10),
      starCore: new THREE.OctahedronGeometry(0.22, 0),
      starSub: new THREE.OctahedronGeometry(0.11, 0),
      scrollTube: new THREE.CylinderGeometry(0.11, 0.11, 0.44, 10),
      scrollKnob: new THREE.CylinderGeometry(0.055, 0.055, 0.54, 8),
      prismOuter: new THREE.CylinderGeometry(0.02, 0.24, 0.52, 3),
      floraStem: new THREE.CylinderGeometry(0.035, 0.05, 0.36, 6),
      floraPetal: new THREE.ConeGeometry(0.12, 0.22, 5),
      boxBase: new THREE.BoxGeometry(0.34, 0.22, 0.26),
      boxLid: new THREE.BoxGeometry(0.36, 0.1, 0.28),
      crownBand: new THREE.TorusGeometry(0.2, 0.045, 6, 16),
      crownSpike: new THREE.ConeGeometry(0.055, 0.16, 4),
    },
    accentMats: new Map(),
    basicAccentMats: new Map(),
  };

  return sharedRelicPool;
}

function getAccentStandardMat(pool: SharedRelicPool, hex: string): THREE.MeshStandardMaterial {
  let mat = pool.accentMats.get(hex);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.45,
      flatShading: true,
    });
    pool.accentMats.set(hex, mat);
  }
  return mat;
}

function getAccentBasicMat(pool: SharedRelicPool, hex: string, opacity: number): THREE.MeshBasicMaterial {
  const key = `${hex}_${opacity.toFixed(2)}`;
  let mat = pool.basicAccentMats.get(key);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      color: hex,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    pool.basicAccentMats.set(key, mat);
  }
  return mat;
}

function populateArtifactMeshes(
  artifactGroup: THREE.Group,
  visualKind: TreasureVisualKind,
  accentMat: THREE.MeshStandardMaterial,
  pool: SharedRelicPool,
  isRareOrLegend: boolean
): void {
  const trimMat = isRareOrLegend ? pool.metalGoldMat : pool.metalSilverMat;

  switch (visualKind) {
    case 'crystal': {
      const main = new THREE.Mesh(pool.geometries.crystalMain, accentMat);
      main.position.y = 0.04;
      const sideA = new THREE.Mesh(pool.geometries.crystalSide, accentMat);
      sideA.position.set(-0.13, -0.05, 0.04);
      sideA.rotation.z = 0.42;
      const sideB = new THREE.Mesh(pool.geometries.crystalSide, trimMat);
      sideB.position.set(0.13, -0.06, -0.05);
      sideB.rotation.z = -0.38;
      artifactGroup.add(main, sideA, sideB);
      break;
    }
    case 'capsule': {
      const body = new THREE.Mesh(pool.geometries.capsuleBody, trimMat);
      const capTop = new THREE.Mesh(pool.geometries.capsuleCap, trimMat);
      capTop.position.y = 0.18;
      const capBot = new THREE.Mesh(pool.geometries.capsuleCap, trimMat);
      capBot.position.y = -0.18;
      const band = new THREE.Mesh(pool.geometries.capsuleBand, accentMat);
      artifactGroup.rotation.z = 0.28;
      artifactGroup.add(body, capTop, capBot, band);
      break;
    }
    case 'orb': {
      const core = new THREE.Mesh(pool.geometries.orbCore, accentMat);
      const ring = new THREE.Mesh(pool.geometries.orbRing, trimMat);
      ring.rotation.x = Math.PI * 0.36;
      ring.rotation.y = 0.3;
      artifactGroup.add(core, ring);
      break;
    }
    case 'chalice': {
      const cup = new THREE.Mesh(pool.geometries.chaliceCup, trimMat);
      cup.position.y = 0.12;
      const gem = new THREE.Mesh(pool.geometries.starSub, accentMat);
      gem.position.y = 0.24;
      const stem = new THREE.Mesh(pool.geometries.chaliceStem, trimMat);
      stem.position.y = -0.08;
      const base = new THREE.Mesh(pool.geometries.chaliceBase, trimMat);
      base.position.y = -0.19;
      artifactGroup.add(cup, gem, stem, base);
      break;
    }
    case 'star': {
      const coreA = new THREE.Mesh(pool.geometries.starCore, accentMat);
      const coreB = new THREE.Mesh(pool.geometries.starCore, trimMat);
      coreB.rotation.set(Math.PI * 0.25, Math.PI * 0.25, 0);
      coreB.scale.setScalar(0.84);
      const sat = new THREE.Mesh(pool.geometries.starSub, accentMat);
      sat.position.set(0.28, 0.12, 0);
      artifactGroup.add(coreA, coreB, sat);
      break;
    }
    case 'scroll': {
      const roll = new THREE.Mesh(pool.geometries.scrollTube, accentMat);
      roll.rotation.z = Math.PI * 0.38;
      const knob = new THREE.Mesh(pool.geometries.scrollKnob, trimMat);
      knob.rotation.z = Math.PI * 0.38;
      const seal = new THREE.Mesh(pool.geometries.starSub, trimMat);
      seal.position.set(0, 0.12, 0.1);
      artifactGroup.add(roll, knob, seal);
      break;
    }
    case 'prism': {
      const outer = new THREE.Mesh(pool.geometries.prismOuter, accentMat);
      const ring = new THREE.Mesh(pool.geometries.orbRing, trimMat);
      ring.rotation.x = Math.PI / 2;
      ring.scale.setScalar(0.82);
      ring.position.y = -0.12;
      artifactGroup.add(outer, ring);
      break;
    }
    case 'flora': {
      const stem = new THREE.Mesh(pool.geometries.floraStem, trimMat);
      stem.position.y = -0.06;
      const bud = new THREE.Mesh(pool.geometries.starSub, accentMat);
      bud.position.y = 0.18;
      artifactGroup.add(stem, bud);
      for (let i = 0; i < 3; i++) {
        const petal = new THREE.Mesh(pool.geometries.floraPetal, accentMat);
        const ang = (i / 3) * Math.PI * 2;
        petal.position.set(Math.cos(ang) * 0.14, 0.12, Math.sin(ang) * 0.14);
        petal.rotation.z = -Math.cos(ang) * 0.85;
        petal.rotation.x = Math.sin(ang) * 0.85;
        artifactGroup.add(petal);
      }
      break;
    }
    case 'relicBox': {
      const base = new THREE.Mesh(pool.geometries.boxBase, trimMat);
      base.position.y = -0.04;
      const lid = new THREE.Mesh(pool.geometries.boxLid, trimMat);
      lid.position.set(0, 0.12, -0.03);
      lid.rotation.x = -0.32;
      const gem = new THREE.Mesh(pool.geometries.starSub, accentMat);
      gem.position.set(0, 0.1, 0.05);
      artifactGroup.add(base, lid, gem);
      break;
    }
    case 'crown': {
      const band = new THREE.Mesh(pool.geometries.crownBand, trimMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = -0.04;
      artifactGroup.add(band);
      for (let i = 0; i < 4; i++) {
        const spike = new THREE.Mesh(pool.geometries.crownSpike, accentMat);
        const ang = (i / 4) * Math.PI * 2;
        spike.position.set(Math.cos(ang) * 0.18, 0.08, Math.sin(ang) * 0.18);
        artifactGroup.add(spike);
      }
      const centerGem = new THREE.Mesh(pool.geometries.starSub, accentMat);
      centerGem.position.y = 0.14;
      artifactGroup.add(centerGem);
      break;
    }
  }
}

/**
 * Buried Rare Lunar Treasure / Relic Node anchored to the Moon surface.
 * Uses pooled geometries & cached accent materials for high FPS across 74+ collectibles.
 */
export function createTreasureVisualMesh(def: RelicDef): RelicVisualHandle {
  const pool = getSharedRelicPool();
  const group = new THREE.Group();

  const mound = new THREE.Mesh(pool.moundGeo, pool.moundMat);
  mound.position.y = 0.16;
  group.add(mound);

  const isRareOrLegend = def.rarity === '传说' || def.rarity === '稀有';
  const accentMat = getAccentStandardMat(pool, def.accentHex);

  const artifactGroup = new THREE.Group();
  artifactGroup.position.y = 0.38;
  artifactGroup.scale.setScalar(0.68);
  populateArtifactMeshes(artifactGroup, def.visualKind, accentMat, pool, isRareOrLegend);
  group.add(artifactGroup);

  const haloOpacity = def.rarity === '传说' ? 0.62 : def.rarity === '稀有' ? 0.45 : 0.3;
  const haloRing = new THREE.Mesh(
    pool.haloGeo,
    getAccentBasicMat(pool, def.accentHex, haloOpacity)
  );
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.y = 0.04;
  haloRing.scale.setScalar(def.rarity === '传说' ? 1.24 : def.rarity === '稀有' ? 1.08 : 0.92);
  group.add(haloRing);

  let spire: THREE.Mesh | null = null;
  if (isRareOrLegend) {
    spire = new THREE.Mesh(
      pool.spireGeo,
      getAccentBasicMat(pool, def.accentHex, def.rarity === '传说' ? 0.28 : 0.16)
    );
    spire.position.y = 0.86;
    group.add(spire);
  }

  return { group, mound, artifactGroup, haloRing, spire };
}

/**
 * Dynamic Random Treasure Blind-Box Crate (随机宝物盲盒) with golden light beam
 */
export function createRandomTreasureMesh(): {
  group: THREE.Group;
  boxGroup: THREE.Group;
  beam: THREE.Mesh;
} {
  const group = new THREE.Group();
  const boxGroup = new THREE.Group();
  boxGroup.position.y = 0.65;
  group.add(boxGroup);

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#b45309',
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.62,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: '#5eead4',
    emissive: '#14b8a6',
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.2,
  });

  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.62), goldMat);
  boxGroup.add(crate);

  const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.59, 0.14), ribbonMat);
  const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.59, 0.66), ribbonMat);
  boxGroup.add(ribA, ribB);

  const starGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#fde047',
      emissiveIntensity: 1.1,
      roughness: 0.15,
    })
  );
  starGem.position.y = 0.46;
  boxGroup.add(starGem);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.45, 3.8, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#fde68a',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 1.9;
  group.add(beam);

  return { group, boxGroup, beam };
}
