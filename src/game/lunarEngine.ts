import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ABILITIES,
  AbilityDef,
  RELIC_CATALOG,
  RelicDef,
} from './catalog';
import { LunarAudioSynth } from './audio';
import {
  LunarSurfaceCanvas,
  MOON_RADIUS,
  ToothbrushRig,
  createDustBunnyMesh,
  createEarthBackdrop,
  createLunarBeaconTower,
  createLunarRocksInstanced,
  createLunarRover,
  createRandomTreasureMesh,
  createSootGeyserMesh,
  createStarfield,
  createStaticUrchinMesh,
  createToothbrushRig,
  createTreasureVisualMesh,
  latLonToNormal,
  placeOnMoonSurface,
} from './lunarModels';
import {
  ActiveBuff,
  EffectiveStats,
  MAX_INTEGRITY,
  applyIntegrityDelta,
  computeEffectiveStats,
  computeScrubCoinReward,
  EquippedLoadout,
} from './rules';

export type GameModeState = 'title' | 'playing' | 'paused' | 'gameover';

export interface HudSnapshot {
  cleanPercent: number;
  integrity: number;
  combo: number;
  maxCombo: number;
  elapsedSeconds: number;
  cooldowns: Record<AbilityDef['id'], number>;
  sonicRemaining: number;
  activeBuff: ActiveBuff | null;
  scrubbing: boolean;
  nearbyHint: string | null;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onCoinsEarned: (amount: number, reason?: string) => void;
  onRelicDiscovered: (relic: RelicDef) => void;
  onToast: (message: string, accent?: 'mint' | 'gold' | 'rose') => void;
  onTriggerRandomEvent: (milestoneTag?: string) => void;
  onTutorialAction?: (action: 'moved' | 'scrubbed' | 'usedSkill') => void;
  onVictory: (snapshot: HudSnapshot) => void;
  onDefeat: (snapshot: HudSnapshot) => void;
}

interface ParticleSlot {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  life: number;
  baseScale: number;
  color: THREE.Color;
}

interface BunnyEntity {
  group: THREE.Group;
  normal: THREE.Vector3;
  tangentDir: THREE.Vector3;
  hp: number;
  alive: boolean;
  respawnTimer: number;
  hopPhase: number;
  dirtyTimer: number;
  koTimer: number;
}

interface UrchinEntity {
  group: THREE.Group;
  ring: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  homeNormal: THREE.Vector3;
  normal: THREE.Vector3;
  orbitAngle: number;
  state: 'patrol' | 'windup' | 'cooldown';
  stateTimer: number;
  calmTimer: number;
}

interface GeyserEntity {
  group: THREE.Group;
  ring: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  normal: THREE.Vector3;
  state: 'idle' | 'windup' | 'erupt' | 'sealed';
  stateTimer: number;
  sealProgress: number;
}

interface RelicNode {
  def: RelicDef;
  normal: THREE.Vector3;
  group: THREE.Group;
  mound: THREE.Mesh;
  artifactGroup: THREE.Group;
  haloRing: THREE.Mesh;
  spire: THREE.Mesh | null;
  phaseOffset: number;
  progress: number;
  discovered: boolean;
}

interface TreasureNode {
  normal: THREE.Vector3;
  group: THREE.Group;
  boxGroup: THREE.Group;
  beam: THREE.Mesh;
  age: number;
}

// Pre-allocated zero-GC scratch objects
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _m4 = new THREE.Matrix4();
const _up = new THREE.Vector3(0, 1, 0);
const _colScratch = new THREE.Color();
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class LunarGameEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: EngineCallbacks;
  public readonly audio: LunarAudioSynth;

  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly surface: LunarSurfaceCanvas;
  private readonly moonMesh: THREE.Mesh;
  private readonly brushRig: ToothbrushRig;
  private readonly beaconDish: THREE.Object3D;
  private readonly earthGroup: THREE.Group;

  // Shockwave & Starlight visual helpers
  private readonly foamWaveRing: THREE.Mesh;
  private foamWaveTimer = 0;
  private foamWaveNormal = new THREE.Vector3(0, 0, 1);

  private readonly starBeamMesh: THREE.Mesh;
  private starBeamTimer = 0;

  // Pooled particle ring buffer (zero GC!)
  private readonly particleCount = 220;
  private readonly particleMesh: THREE.InstancedMesh;
  private readonly particles: ParticleSlot[] = [];
  private particleCursor = 0;

  // Entities, Relics & Dynamic Treasures
  private readonly bunnies: BunnyEntity[] = [];
  private readonly urchins: UrchinEntity[] = [];
  private readonly geysers: GeyserEntity[] = [];
  private readonly relicNodes: RelicNode[] = [];
  private readonly treasures: TreasureNode[] = [];
  private treasureSpawnTimer = 14;

  // Tutorial progress signals
  private tutorialMoveAccum = 0;
  private tutorialSentMove = false;
  private tutorialSentScrub = false;

  // Mode & Simulation State
  private mode: GameModeState = 'title';
  private alreadyWonRun = false;
  private disposed = false;
  private frameId = 0;
  private lastNow = 0;

  // Player spherical state
  private playerNormal = new THREE.Vector3(0, 0.15, 0.988).normalize();
  private playerForward = new THREE.Vector3(0, 1, 0);
  private brushHeadingYaw = 0;
  private cameraYawOffset = 0;
  private cameraDistance = 12.2;
  private scrubPhase = 0;
  private brushSquash = 1;
  private dashTimer = 0;
  private sonicTimer = 0;
  private hitstopTimer = 0;
  private hurtFlashTimer = 0;
  private invulnTimer = 0;
  private cameraTrauma = 0;
  private titleOrbitAngle = 0.25;

  // Stats & Gameplay state
  private integrity = MAX_INTEGRITY;
  private combo = 0;
  private comboTimer = 0;
  private maxCombo = 0;
  private elapsedSeconds = 0;
  private eventCooldown = 20;
  private triggeredMilestones = new Set<number>();
  private activeBuff: ActiveBuff | null = null;
  private equipped: EquippedLoadout = {
    handle: 'handle-apollo',
    bristle: 'bristle-soft',
    paste: 'paste-mint',
  };
  private stats: EffectiveStats;
  private cooldowns: Record<AbilityDef['id'], number> = {
    foamWave: 0,
    sonicPulse: 0,
    lowGDash: 0,
    starlightBeam: 0,
  };

  // Unified input state
  private readonly keysHeld = new Set<string>();
  private pointerDown = false;
  private pointerRightDown = false;
  private lastPointerX = 0;
  private pointerNdc = new THREE.Vector2();
  private pointerTargetNormal: THREE.Vector3 | null = null;
  private lastRaycastTime = 0;
  private readonly raycaster = new THREE.Raycaster();
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private virtualScrub = false;

  private hudSyncAccum = 0;
  private textureFlushAccum = 0;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    container: HTMLElement,
    initialEquipped: EquippedLoadout,
    discoveredRelics: string[],
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.audio = new LunarAudioSynth();
    this.equipped = { ...initialEquipped };
    this.stats = computeEffectiveStats(this.equipped, null, false);
    this.isSoftwareGl = detectSoftwareWebGL();

    // Renderer configured per threejs skill standards
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // Scene & Studio Environment reflection
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#060911');
    this.scene.fog = new THREE.FogExp2('#060911', 0.0045);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.2, 420);

    // Warm/cool color-temperature lighting rig
    const keyLight = new THREE.DirectionalLight('#fff4dc', 2.45);
    keyLight.position.set(28, 22, 30);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 10;
      keyLight.shadow.camera.far = 70;
      const d = 16;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const earthFill = new THREE.HemisphereLight('#8ec5ff', '#1b2234', 0.85);
    this.scene.add(earthFill);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 0.65);
    rimLight.position.set(-24, -12, -26);
    this.scene.add(rimLight);

    // Starfield & Luminous Earth backdrop
    this.scene.add(createStarfield());
    this.earthGroup = createEarthBackdrop();
    this.earthGroup.position.set(22, 13.5, -24);
    this.scene.add(this.earthGroup);

    // Cleanable 3D Moon sphere
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.surface = new LunarSurfaceCanvas(maxAniso);
    const moonGeo = new THREE.SphereGeometry(MOON_RADIUS, 64, 48);
    const moonMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.surface.albedoTexture,
      bumpMap: this.surface.bumpTexture,
      bumpScale: 0.28,
      roughness: 0.82,
      metalness: 0.04,
    });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.receiveShadow = !this.isSoftwareGl;
    this.scene.add(this.moonMesh);

    // Landmarks anchored flush to lunar surface
    const beacon = createLunarBeaconTower();
    placeOnMoonSurface(beacon.group, latLonToNormal(0.32, -0.18), -0.04);
    this.beaconDish = beacon.dish;
    this.scene.add(beacon.group);

    const rover = createLunarRover();
    placeOnMoonSurface(rover, latLonToNormal(-0.22, 0.42), -0.02);
    this.scene.add(rover);

    this.scene.add(createLunarRocksInstanced());

    // Hero 9-part Toothbrush
    this.brushRig = createToothbrushRig();
    this.brushRig.applyEquipment(this.stats.handleItem, this.stats.bristleItem, this.stats.pasteItem);
    this.scene.add(this.brushRig.root);

    // Foam shockwave ring & Starlight polish beam
    this.foamWaveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.0, 32),
      new THREE.MeshBasicMaterial({
        color: '#7ef3dc',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.foamWaveRing.visible = false;
    this.scene.add(this.foamWaveRing);

    this.starBeamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 2.1, 14, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fde68a',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.starBeamMesh.visible = false;
    this.scene.add(this.starBeamMesh);

    // Pooled InstancedMesh Particle System (220 spheres)
    const pGeo = new THREE.IcosahedronGeometry(0.16, 0);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.05,
    });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, this.particleCount);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        age: 0,
        life: 1,
        baseScale: 1,
        color: new THREE.Color('#ffffff'),
      });
      _m4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, _m4);
      this.particleMesh.setColorAt(i, _colScratch.set('#ffffff'));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);

    // Spawn all Lunar Treasures / Relics from RELIC_CATALOG
    RELIC_CATALOG.forEach((def, idx) => {
      const normal = latLonToNormal(def.lat, def.lon);
      const { group, mound, artifactGroup, haloRing, spire } = createTreasureVisualMesh(def);
      placeOnMoonSurface(group, normal, -0.02);
      const alreadyFound = discoveredRelics.includes(def.id);
      if (alreadyFound) {
        mound.visible = false;
        artifactGroup.position.y = 0.62;
        artifactGroup.scale.setScalar(1.02);
        haloRing.scale.setScalar(0.72);
        if (spire) spire.visible = false;
      }
      this.scene.add(group);
      this.relicNodes.push({
        def,
        normal,
        group,
        mound,
        artifactGroup,
        haloRing,
        spire,
        phaseOffset: idx * 0.57,
        progress: alreadyFound ? 1 : 0,
        discovered: alreadyFound,
      });
    });

    // Spawn 3 distinct hazard/creature archetypes
    this.initEntities();
    this.resetPlayerBasis();
    this.updateBrushTransform(0);
    this.snapCameraForTitle();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastNow = performance.now();
    this.startLoop();
  }

  private initEntities(): void {
    // 4 Skittering Dust Bunnies
    const bunnyCoords = [
      [0.35, 0.72],
      [-0.3, -0.82],
      [0.12, 2.15],
      [-0.55, 1.55],
    ];
    bunnyCoords.forEach(([lat, lon], idx) => {
      const group = createDustBunnyMesh();
      const normal = latLonToNormal(lat, lon);
      placeOnMoonSurface(group, normal, 0);
      this.scene.add(group);
      const tan = new THREE.Vector3(-normal.z, 0, normal.x).normalize();
      if (tan.lengthSq() < 0.01) tan.set(1, 0, 0);
      this.bunnies.push({
        group,
        normal,
        tangentDir: tan,
        hp: 1,
        alive: true,
        respawnTimer: 0,
        hopPhase: idx * 1.4,
        dirtyTimer: 1.5 + idx * 0.5,
        koTimer: 0,
      });
    });

    // 3 Static Regolith Urchins (away from immediate spawn so first few seconds are safe!)
    const urchinCoords = [
      [-0.12, 1.05],
      [0.52, -1.25],
      [-0.48, -2.1],
    ];
    urchinCoords.forEach(([lat, lon], idx) => {
      const { group, ring, coreMat } = createStaticUrchinMesh();
      const homeNormal = latLonToNormal(lat, lon);
      const normal = homeNormal.clone();
      placeOnMoonSurface(group, normal, 0);
      this.scene.add(group);
      this.urchins.push({
        group,
        ring,
        coreMat,
        homeNormal,
        normal,
        orbitAngle: idx * 2.1,
        state: 'patrol',
        stateTimer: 0,
        calmTimer: 0,
      });
    });

    // 3 Soot Geyser Vents
    const geyserCoords = [
      [0.44, 1.48],
      [-0.36, -0.95],
      [0.2, -2.55],
    ];
    geyserCoords.forEach(([lat, lon], idx) => {
      const { group, ring, coreMat } = createSootGeyserMesh();
      const normal = latLonToNormal(lat, lon);
      placeOnMoonSurface(group, normal, -0.02);
      this.scene.add(group);
      this.geysers.push({
        group,
        ring,
        coreMat,
        normal,
        state: 'idle',
        stateTimer: 3.5 + idx * 1.8,
        sealProgress: 0,
      });
    });
  }

  private resetPlayerBasis(): void {
    this.playerNormal.set(0, 0.15, 0.988).normalize();
    // Compute tangent forward pointing roughly North along Moon
    this.playerForward.set(0, 1, 0).addScaledVector(this.playerNormal, -this.playerNormal.y).normalize();
    this.cameraYawOffset = 0;
    this.brushHeadingYaw = 0;
  }

  private snapCameraForTitle(): void {
    const r = 30.5;
    this.camera.position.set(
      Math.sin(this.titleOrbitAngle) * r - 4.8,
      5.2,
      Math.cos(this.titleOrbitAngle) * r
    );
    // Frame Moon + Toothbrush on right 58% so left 40% is pure starlit negative space for the title lockup
    this.camera.lookAt(-6.4, 0.2, 0);
  }

  public setMode(nextMode: GameModeState): void {
    this.mode = nextMode;
    document.body.dataset.state = nextMode;
    if (nextMode !== 'playing') {
      this.clearHeldInputs();
      this.audio.stopScrubLoop();
      this.audio.setBgmMode(nextMode === 'title' ? 'title' : 'off');
    } else {
      this.audio.unlock();
      this.audio.setBgmMode('playing');
    }
  }

  public startNewRun(keepDiscoveredRelics?: string[]): void {
    this.surface.resetDirt();
    this.resetPlayerBasis();
    this.integrity = MAX_INTEGRITY;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.elapsedSeconds = 0;
    this.alreadyWonRun = false;
    this.eventCooldown = 20;
    this.triggeredMilestones.clear();
    this.activeBuff = null;
    this.sonicTimer = 0;
    this.dashTimer = 0;
    this.invulnTimer = 1.2;
    this.hitstopTimer = 0;
    this.hurtFlashTimer = 0;
    this.cameraTrauma = 0;
    this.tutorialMoveAccum = 0;
    this.tutorialSentMove = false;
    this.tutorialSentScrub = false;
    this.cooldowns = { foamWave: 0, sonicPulse: 0, lowGDash: 0, starlightBeam: 0 };

    // Reset dynamic random treasures & place 1 welcoming golden blind-box nearby
    this.clearTreasures();
    this.spawnRandomTreasure(true);
    this.treasureSpawnTimer = 15;

    // Reset hazards
    this.bunnies.forEach((b) => {
      b.alive = true;
      b.hp = 1;
      b.koTimer = 0;
      b.group.visible = true;
      b.group.scale.setScalar(1);
    });
    this.urchins.forEach((u) => {
      u.state = 'patrol';
      u.stateTimer = 0;
      u.calmTimer = 0;
    });
    this.geysers.forEach((g, idx) => {
      g.state = 'idle';
      g.stateTimer = 3.5 + idx * 1.8;
      g.sealProgress = 0;
      g.coreMat.emissive.set('#fb7185');
      g.coreMat.emissiveIntensity = 0.45;
    });

    if (keepDiscoveredRelics) {
      this.relicNodes.forEach((node) => {
        const found = keepDiscoveredRelics.includes(node.def.id);
        node.discovered = found;
        node.progress = found ? 1 : 0;
        node.mound.visible = !found;
        node.mound.scale.setScalar(1);
        node.artifactGroup.position.y = found ? 0.62 : 0.38;
        node.artifactGroup.scale.setScalar(found ? 1.02 : 0.68);
        const baseHaloScale =
          node.def.rarity === '传说' ? 1.24 : node.def.rarity === '稀有' ? 1.08 : 0.92;
        node.haloRing.scale.setScalar(found ? 0.72 : baseHaloScale);
        if (node.spire) node.spire.visible = !found;
      });
    }

    this.recomputeStats();
    this.setMode('playing');
    this.emitHudSnapshot();
  }

  private clearTreasures(): void {
    while (this.treasures.length > 0) {
      const t = this.treasures.pop();
      if (t) this.scene.remove(t.group);
    }
  }

  public spawnRandomTreasure(nearPlayer = false): void {
    if (this.treasures.length >= 4) return;
    const normal = new THREE.Vector3();
    if (nearPlayer) {
      // Spawn ~0.3 rad ahead-right of player so it's immediately visible on the horizon
      const side = _v2.crossVectors(this.playerForward, this.playerNormal).normalize();
      normal
        .copy(this.playerNormal)
        .addScaledVector(this.playerForward, 0.28)
        .addScaledVector(side, 0.14)
        .normalize();
    } else {
      const lat = (Math.random() - 0.5) * 2.0;
      const lon = (Math.random() - 0.5) * Math.PI * 2;
      latLonToNormal(lat, lon, normal);
    }

    const { group, boxGroup, beam } = createRandomTreasureMesh();
    placeOnMoonSurface(group, normal, 0);
    this.scene.add(group);
    this.treasures.push({ normal, group, boxGroup, beam, age: 0 });
  }

  public continueAfterVictory(): void {
    this.alreadyWonRun = true;
    this.setMode('playing');
    this.emitHudSnapshot();
  }

  public updateEquipment(equipped: EquippedLoadout): void {
    this.equipped = { ...equipped };
    this.recomputeStats();
    this.brushRig.applyEquipment(this.stats.handleItem, this.stats.bristleItem, this.stats.pasteItem);
  }

  public applyRandomEventEffect(effect: {
    coinsDelta?: number;
    integrityDelta?: number;
    buffType?: 'speed' | 'power' | 'coins';
    buffDuration?: number;
    cleanBurstRadius?: number;
    calmHazards?: boolean;
    spawnTreasure?: boolean;
  }): void {
    if (effect.coinsDelta) {
      this.callbacks.onCoinsEarned(effect.coinsDelta, '奇遇奖励');
    }
    if (effect.integrityDelta) {
      this.integrity = applyIntegrityDelta(this.integrity, effect.integrityDelta);
    }
    if (effect.buffType && effect.buffDuration) {
      const label =
        effect.buffType === 'speed'
          ? '疾速'
          : effect.buffType === 'power'
          ? '强力刷'
          : '双倍🪙';
      this.activeBuff = { type: effect.buffType, remaining: effect.buffDuration, label };
      this.recomputeStats();
    }
    if (effect.cleanBurstRadius) {
      const res = this.surface.scrubAtWorldNormal(
        this.playerNormal.x,
        this.playerNormal.y,
        this.playerNormal.z,
        effect.cleanBurstRadius * 0.14,
        1.4
      );
      this.triggerFoamWaveVisual(this.playerNormal);
      this.spawnParticleBurst(
        this.playerNormal.clone().multiplyScalar(MOON_RADIUS + 0.5),
        this.playerNormal,
        24,
        this.brushRig.foamColor,
        5.5
      );
      if (res.newlyCleanedCells > 0) {
        this.callbacks.onCoinsEarned(
          computeScrubCoinReward(res.newlyCleanedCells, this.combo, this.stats.coinMultiplier)
        );
      }
    }
    if (effect.calmHazards) {
      this.urchins.forEach((u) => {
        u.state = 'cooldown';
        u.calmTimer = 8;
        u.stateTimer = 8;
      });
    }
    if (effect.spawnTreasure) {
      this.spawnRandomTreasure(true);
    }
    this.emitHudSnapshot();
  }

  public setVirtualMove(x: number, y: number): void {
    this.virtualMoveX = Math.max(-1, Math.min(1, x));
    this.virtualMoveY = Math.max(-1, Math.min(1, y));
  }

  public setVirtualScrub(active: boolean): void {
    this.virtualScrub = active;
  }

  public triggerAbility(id: AbilityDef['id']): void {
    if (this.mode !== 'playing') return;
    if (this.cooldowns[id] > 0) return;
    const def = ABILITIES.find((a) => a.id === id);
    if (!def) return;

    this.audio.unlock();
    this.audio.playSkill(id);
    this.callbacks.onTutorialAction?.('usedSkill');
    this.cooldowns[id] = def.cooldown * this.stats.cooldownMultiplier;

    const worldPos = _v1.copy(this.playerNormal).multiplyScalar(MOON_RADIUS + 0.5);

    if (id === 'foamWave') {
      this.triggerFoamWaveVisual(this.playerNormal);
      const res = this.surface.scrubAtWorldNormal(
        this.playerNormal.x,
        this.playerNormal.y,
        this.playerNormal.z,
        0.34 * this.stats.scrubRadius,
        1.5
      );
      this.integrity = applyIntegrityDelta(this.integrity, 1);
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.35);
      this.spawnParticleBurst(worldPos, this.playerNormal, 28, this.brushRig.foamColor, 6.2);

      // Calm nearby urchins & push bunnies
      this.urchins.forEach((u) => {
        if (u.normal.angleTo(this.playerNormal) < 0.45) {
          u.state = 'cooldown';
          u.calmTimer = 7;
          u.stateTimer = 7;
          this.callbacks.onCoinsEarned(24, '中和静电浮雷');
        }
      });
      this.bunnies.forEach((b) => {
        if (b.alive && b.normal.angleTo(this.playerNormal) < 0.38) {
          this.defeatBunny(b);
        }
      });
      if (res.newlyCleanedCells > 0) {
        this.callbacks.onCoinsEarned(
          computeScrubCoinReward(res.newlyCleanedCells, this.combo, this.stats.coinMultiplier)
        );
      }
      this.callbacks.onToast('薄荷泡沫浪！范围净尘并修复 1 格刷毛', 'mint');
    } else if (id === 'sonicPulse') {
      this.sonicTimer = def.duration;
      this.recomputeStats();
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.25);
      this.spawnParticleBurst(worldPos, this.playerNormal, 20, _colScratch.set('#38bdf8'), 5.2);
      this.callbacks.onToast('声波 42000Hz 超频启动！刷力翻倍', 'mint');
    } else if (id === 'lowGDash') {
      this.dashTimer = def.duration;
      this.brushSquash = 1.24;
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.2);
      this.spawnParticleBurst(worldPos, this.playerNormal, 16, _colScratch.set('#fbbf24'), 5.6);
    } else if (id === 'starlightBeam') {
      this.starBeamTimer = def.duration;
      this.starBeamMesh.visible = true;
      placeOnMoonSurface(this.starBeamMesh, this.playerNormal, 6.5);
      const res = this.surface.scrubAtWorldNormal(
        this.playerNormal.x,
        this.playerNormal.y,
        this.playerNormal.z,
        0.42 * this.stats.scrubRadius,
        2.0
      );
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.42);
      this.spawnParticleBurst(worldPos, this.playerNormal, 32, _colScratch.set('#fde68a'), 7.0);

      // Seal nearby geysers instantly
      this.geysers.forEach((g) => {
        if (g.state !== 'sealed' && g.normal.angleTo(this.playerNormal) < 0.55) {
          this.sealGeyser(g);
        }
      });
      const bonusCoins = 30 + computeScrubCoinReward(res.newlyCleanedCells, this.combo, this.stats.coinMultiplier);
      this.callbacks.onCoinsEarned(bonusCoins, '星光漂白束');
      this.callbacks.onToast(`星光漂白束降临！月尘币 +${bonusCoins}`, 'gold');
    }

    this.emitHudSnapshot();
  }

  private triggerFoamWaveVisual(normal: THREE.Vector3): void {
    this.foamWaveTimer = 0.85;
    this.foamWaveNormal.copy(normal);
    this.foamWaveRing.visible = true;
    (this.foamWaveRing.material as THREE.MeshBasicMaterial).color.copy(this.brushRig.foamColor);
    placeOnMoonSurface(this.foamWaveRing, normal, 0.14);
    this.foamWaveRing.rotateX(-Math.PI / 2);
  }

  private recomputeStats(): void {
    this.stats = computeEffectiveStats(this.equipped, this.activeBuff, this.sonicTimer > 0);
  }

  private clearHeldInputs(): void {
    this.keysHeld.clear();
    this.pointerDown = false;
    this.pointerRightDown = false;
    this.pointerTargetNormal = null;
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.virtualScrub = false;
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('wheel', this.onWheel, { passive: true });
    dom.addEventListener('contextmenu', this.onContextMenu);
    dom.addEventListener('webglcontextlost', this.onContextLost);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

    this.keysHeld.add(e.code);

    if (this.mode !== 'playing') return;

    if (!e.repeat) {
      if (e.code === 'Digit1') this.triggerAbility('foamWave');
      else if (e.code === 'Digit2') this.triggerAbility('sonicPulse');
      else if (e.code === 'Digit3' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.triggerAbility('lowGDash');
      } else if (e.code === 'Digit4') this.triggerAbility('starlightBeam');
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
  };

  private onWindowBlur = (): void => {
    this.clearHeldInputs();
    this.audio.stopScrubLoop();
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearHeldInputs();
      this.audio.stopScrubLoop();
    }
  };

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private updatePointerTarget(clientX: number, clientY: number): void {
    const now = performance.now();
    if (now - this.lastRaycastTime < 36) return;
    this.lastRaycastTime = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.moonMesh, false);
    if (hits.length > 0) {
      if (!this.pointerTargetNormal) this.pointerTargetNormal = new THREE.Vector3();
      this.pointerTargetNormal.copy(hits[0].point).normalize();
    }
  }

  private onPointerDown = (e: PointerEvent): void => {
    if (this.mode !== 'playing') return;
    this.audio.unlock();
    if (e.button === 2) {
      this.pointerRightDown = true;
      this.lastPointerX = e.clientX;
      return;
    }
    this.pointerDown = true;
    this.updatePointerTarget(e.clientX, e.clientY);
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.mode !== 'playing') return;
    if (this.pointerRightDown) {
      const dx = e.clientX - this.lastPointerX;
      this.lastPointerX = e.clientX;
      this.cameraYawOffset -= dx * 0.0065;
      return;
    }
    if (this.pointerDown) {
      this.updatePointerTarget(e.clientX, e.clientY);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (e.button === 2) {
      this.pointerRightDown = false;
      return;
    }
    this.pointerDown = false;
    this.pointerTargetNormal = null;
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.mode !== 'playing') return;
    this.cameraDistance = THREE.MathUtils.clamp(this.cameraDistance + e.deltaY * 0.008, 9.2, 16.5);
  };

  private startLoop(): void {
    const afterDraw = (cb: () => void) => {
      if (this.disposed) return;
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        this.frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const rawDt = (now - this.lastNow) / 1000;
      this.lastNow = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.step(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private step(dt: number): void {
    // Ambient cosmos motion always runs softly (even on title screen)
    this.beaconDish.rotation.y += dt * 0.9;
    this.earthGroup.rotation.y += dt * 0.03;

    if (this.mode === 'title') {
      this.titleOrbitAngle += dt * 0.11;
      const r = 30.5;
      this.camera.position.set(
        Math.sin(this.titleOrbitAngle) * r - 4.8,
        5.0 + Math.sin(this.titleOrbitAngle * 0.7) * 0.85,
        Math.cos(this.titleOrbitAngle) * r
      );
      this.camera.lookAt(-6.4, 0.2, 0);
      this.scrubPhase += dt * 4.5;
      this.updateBrushTransform(dt, true);
      return;
    }

    if (this.mode !== 'playing') {
      this.updateParticles(dt * 0.25);
      return;
    }

    // Real-time juice timers (tick even during hitstop!)
    if (this.cameraTrauma > 0) {
      this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.85);
    }
    if (this.hurtFlashTimer > 0) {
      this.hurtFlashTimer = Math.max(0, this.hurtFlashTimer - dt);
      this.brushRig.handleMat.emissive.set(this.hurtFlashTimer > 0 ? '#fb7185' : '#000000');
      this.brushRig.handleMat.emissiveIntensity = this.hurtFlashTimer > 0 ? 0.85 : 0;
    }
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateCameraFollow(dt);
      return;
    }

    // Simulation timers
    this.elapsedSeconds += dt;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.sonicTimer > 0) {
      this.sonicTimer = Math.max(0, this.sonicTimer - dt);
      if (this.sonicTimer === 0) this.recomputeStats();
    }
    if (this.activeBuff) {
      this.activeBuff.remaining -= dt;
      if (this.activeBuff.remaining <= 0) {
        this.activeBuff = null;
        this.recomputeStats();
      }
    }

    for (const key of Object.keys(this.cooldowns) as AbilityDef['id'][]) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }

    // Camera yaw via Q/E
    if (this.keysHeld.has('KeyQ')) this.cameraYawOffset += dt * 1.8;
    if (this.keysHeld.has('KeyE')) this.cameraYawOffset -= dt * 1.8;

    // Determine player tangent movement direction
    let moveX = this.virtualMoveX;
    let moveY = this.virtualMoveY;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) moveY += 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) moveY -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) moveX += 1;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) moveX -= 1;

    const hasKeyboardOrPad = Math.hypot(moveX, moveY) > 0.08;
    const isScrubbing =
      this.keysHeld.has('Space') ||
      this.pointerDown ||
      this.virtualScrub ||
      this.dashTimer > 0 ||
      this.sonicTimer > 0;

    // Build camera-aligned tangent frame on the lunar sphere
    // Rotate playerForward by cameraYawOffset around playerNormal
    _q1.setFromAxisAngle(this.playerNormal, this.cameraYawOffset);
    const camFwd = _v1.copy(this.playerForward).applyQuaternion(_q1).normalize();
    const camRight = _v2.crossVectors(camFwd, this.playerNormal).normalize();

    const moveTangent = _v3.set(0, 0, 0);
    if (hasKeyboardOrPad) {
      const len = Math.hypot(moveX, moveY);
      const nx = moveX / Math.max(1, len);
      const ny = moveY / Math.max(1, len);
      moveTangent.addScaledVector(camRight, nx).addScaledVector(camFwd, ny).normalize();
    } else if (this.pointerDown && this.pointerTargetNormal) {
      // Glide toward dragged point on the Moon surface
      const diff = _v4.copy(this.pointerTargetNormal).sub(this.playerNormal);
      // Project diff onto tangent plane
      diff.addScaledVector(this.playerNormal, -diff.dot(this.playerNormal));
      if (diff.length() > 0.015) {
        moveTangent.copy(diff).normalize();
      }
    }

    const moving = moveTangent.lengthSq() > 0.001;
    const speedFactor = this.dashTimer > 0 ? 2.45 : isScrubbing ? 0.96 : 1.15;
    const angularSpeed = (this.stats.moveSpeed * speedFactor) / MOON_RADIUS;

    if (moving) {
      // Rotate playerNormal & playerForward together around axis = cross(playerNormal, moveTangent)
      const rotAxis = _v4.crossVectors(this.playerNormal, moveTangent).normalize();
      const angle = angularSpeed * dt;
      _q2.setFromAxisAngle(rotAxis, angle);
      this.playerNormal.applyQuaternion(_q2).normalize();
      this.playerForward.applyQuaternion(_q2);
      // Re-orthogonalize forward to stay tangent to sphere
      this.playerForward
        .addScaledVector(this.playerNormal, -this.playerForward.dot(this.playerNormal))
        .normalize();

      // Smoothly turn brush heading toward travel direction
      const targetYaw = Math.atan2(moveTangent.dot(camRight), moveTangent.dot(camFwd)) + this.cameraYawOffset;
      let diffYaw = targetYaw - this.brushHeadingYaw;
      while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
      while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
      this.brushHeadingYaw += diffYaw * (1 - Math.exp(-12 * dt));

      if (!this.tutorialSentMove) {
        this.tutorialMoveAccum += dt;
        if (this.tutorialMoveAccum >= 0.16) {
          this.tutorialSentMove = true;
          this.callbacks.onTutorialAction?.('moved');
        }
      }
    }

    // Active Scrubbing on Moon surface!
    if (isScrubbing) {
      const scrubFreq = this.sonicTimer > 0 ? 34 : 18;
      this.scrubPhase += dt * scrubFreq;
      this.audio.updateScrubLoop(true, moving ? 1.0 : 0.65, this.sonicTimer > 0);

      const angularRadius = (this.dashTimer > 0 ? 0.145 : 0.11) * this.stats.scrubRadius;
      const res = this.surface.scrubAtWorldNormal(
        this.playerNormal.x,
        this.playerNormal.y,
        this.playerNormal.z,
        angularRadius,
        0.55 * this.stats.scrubPower
      );

      if (res.newlyCleanedCells > 0) {
        this.combo += res.newlyCleanedCells;
        this.comboTimer = 3.2;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;
        const coins = computeScrubCoinReward(res.newlyCleanedCells, this.combo, this.stats.coinMultiplier);
        this.callbacks.onCoinsEarned(coins);
        this.audio.playBubblePop(this.combo);
        if (!this.tutorialSentScrub) {
          this.tutorialSentScrub = true;
          this.callbacks.onTutorialAction?.('scrubbed');
        }
      }

      // Emit foam bubbles & dust particles
      if (Math.random() < (this.sonicTimer > 0 ? 0.85 : 0.55)) {
        const spawnPos = _v1.copy(this.playerNormal).multiplyScalar(MOON_RADIUS + 0.35);
        this.spawnParticleBurst(
          spawnPos,
          this.playerNormal,
          this.dashTimer > 0 ? 3 : 2,
          Math.random() > 0.25 ? this.brushRig.foamColor : _colScratch.set('#d6d3d1'),
          this.dashTimer > 0 ? 4.4 : 2.8
        );
      }
    } else {
      this.audio.updateScrubLoop(false);
    }

    // Update entities, relics, dynamic treasures, visual effects, and milestones
    this.updateRelics(dt, isScrubbing);
    this.updateTreasures(dt);
    this.updateBunnies(dt, isScrubbing);
    this.updateUrchins(dt);
    this.updateGeysers(dt, isScrubbing);
    this.updateVisualEffects(dt);
    this.updateParticles(dt);

    // Damped squash-and-stretch
    this.brushSquash = THREE.MathUtils.damp(this.brushSquash, 1, 10, dt);
    this.updateBrushTransform(dt, false, isScrubbing);
    this.updateCameraFollow(dt);

    // Flush Moon canvas texture at ~25Hz max to keep GPU/CPU uploads crisp
    this.textureFlushAccum += dt;
    if (this.textureFlushAccum >= 0.04) {
      this.textureFlushAccum = 0;
      this.surface.flushTextureIfDirty();
    }

    // Check random event triggers & victory
    const cleanPct = this.surface.getCleanPercent();
    this.checkMilestonesAndEvents(dt, cleanPct);

    if (!this.alreadyWonRun && cleanPct >= 85) {
      this.alreadyWonRun = true;
      this.surface.flushTextureIfDirty();
      this.audio.stopScrubLoop();
      this.audio.playVictoryFanfare();
      this.setMode('gameover');
      this.callbacks.onVictory(this.buildHudSnapshot());
      return;
    }

    // Throttled HUD sync (~10Hz)
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.1) {
      this.hudSyncAccum = 0;
      this.emitHudSnapshot();
    }
  }

  private updateBrushTransform(dt: number, idleShowcase = false, scrubbing = false): void {
    const hoverHeight = idleShowcase ? 0.32 + Math.sin(this.scrubPhase * 0.4) * 0.12 : this.dashTimer > 0 ? 0.35 : 0.02;
    this.brushRig.root.position.copy(this.playerNormal).multiplyScalar(MOON_RADIUS + hoverHeight);

    // Orient brush local +Y along lunar normal, local +Z along rotated forward heading
    _q1.setFromUnitVectors(_up, this.playerNormal);
    // Align local +Z with playerForward
    const localZ = _v1.set(0, 0, 1).applyQuaternion(_q1);
    const angleToFwd = Math.atan2(
      _v2.crossVectors(localZ, this.playerForward).dot(this.playerNormal),
      localZ.dot(this.playerForward)
    );
    _q2.setFromAxisAngle(this.playerNormal, angleToFwd - this.brushHeadingYaw);
    this.brushRig.root.quaternion.multiplyQuaternions(_q2, _q1);

    // Scrubbing tactile wobble + bristle vibration + squash-and-stretch
    if (scrubbing) {
      const vib = Math.sin(this.scrubPhase) * (this.sonicTimer > 0 ? 0.22 : 0.14);
      this.brushRig.bodyGroup.position.set(vib * 0.55, Math.abs(vib) * 0.16, Math.cos(this.scrubPhase * 0.7) * 0.12);
      this.brushRig.bodyGroup.rotation.set(0.08 + Math.sin(this.scrubPhase) * 0.08, 0, vib * 0.5);
      this.brushRig.bristleGroup.scale.set(1 + Math.abs(vib) * 0.65, 0.88, 1);
    } else {
      this.brushRig.bodyGroup.position.lerp(_v1.set(0, 0.12, 0), 1 - Math.exp(-10 * Math.max(dt, 0.016)));
      this.brushRig.bodyGroup.rotation.set(0, 0, 0);
      this.brushRig.bristleGroup.scale.set(1, 1, 1);
    }

    const invSq = 1 / Math.sqrt(Math.max(0.5, this.brushSquash));
    this.brushRig.root.scale.set(invSq, this.brushSquash, invSq);
    this.brushRig.pasteMat.emissiveIntensity = this.dashTimer > 0 ? 0.85 : this.sonicTimer > 0 ? 0.6 : 0.22;
  }

  private updateCameraFollow(dt: number): void {
    _q1.setFromAxisAngle(this.playerNormal, this.cameraYawOffset);
    const camFwd = _v1.copy(this.playerForward).applyQuaternion(_q1).normalize();

    // Position camera behind and elevated along the Moon's radial normal
    const desiredPos = _v2
      .copy(this.playerNormal)
      .multiplyScalar(MOON_RADIUS + this.cameraDistance * 0.78)
      .addScaledVector(camFwd, -this.cameraDistance * 0.62);

    const lambda = 1 - Math.exp(-7.5 * dt);
    this.camera.position.lerp(desiredPos, lambda);

    // Smooth up vector aligned to playerNormal so traversing the poles never flips abruptly
    this.camera.up.lerp(this.playerNormal, 1 - Math.exp(-6.5 * dt)).normalize();

    const lookTarget = _v3
      .copy(this.playerNormal)
      .multiplyScalar(MOON_RADIUS + 0.6)
      .addScaledVector(camFwd, 2.2);

    if (this.cameraTrauma > 0.01) {
      const shake = this.cameraTrauma * this.cameraTrauma * 0.55;
      lookTarget.x += (Math.random() * 2 - 1) * shake;
      lookTarget.y += (Math.random() * 2 - 1) * shake;
      lookTarget.z += (Math.random() * 2 - 1) * shake;
    }

    this.camera.lookAt(lookTarget);

    // Subtle FOV widening during Low-G Dash
    const targetFov = this.dashTimer > 0 ? 55 : this.sonicTimer > 0 ? 51 : 48;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }
  }

  private updateRelics(dt: number, isScrubbing: boolean): void {
    const t = this.elapsedSeconds;
    for (const node of this.relicNodes) {
      const spinSpeed = node.discovered ? 1.15 : node.def.rarity === '传说' ? 2.3 : 1.7;
      node.artifactGroup.rotation.y += dt * spinSpeed;

      if (node.discovered) {
        node.artifactGroup.position.y = 0.6 + Math.sin(t * 2.2 + node.phaseOffset) * 0.08;
        continue;
      }

      const pulse = 1 + Math.sin(t * 3.2 + node.phaseOffset) * 0.06;
      const baseHaloScale =
        node.def.rarity === '传说' ? 1.24 : node.def.rarity === '稀有' ? 1.08 : 0.92;
      node.haloRing.scale.setScalar(baseHaloScale * pulse);

      const angle = node.normal.angleTo(this.playerNormal);
      if (isScrubbing && angle < 0.165 * this.stats.scrubRadius) {
        node.progress += dt * 1.25 * this.stats.scrubPower;
        const clamped = Math.min(1, node.progress);
        const shrink = Math.max(0.05, 1 - clamped);
        node.mound.scale.set(shrink, shrink, shrink);

        // Smoothly emerge and scale up the 3D treasure as dust washes away
        node.artifactGroup.position.y = 0.38 + clamped * 0.34;
        node.artifactGroup.scale.setScalar(0.68 + clamped * 0.44);
        node.artifactGroup.rotation.y += dt * 4.5;

        if (node.progress >= 1) {
          node.discovered = true;
          node.mound.visible = false;
          node.artifactGroup.position.y = 0.62;
          node.artifactGroup.scale.setScalar(1.04);
          node.haloRing.scale.setScalar(0.72);
          if (node.spire) node.spire.visible = false;

          const isHighRarity = node.def.rarity === '传说' || node.def.rarity === '稀有';
          this.hitstopTimer = isHighRarity ? 0.06 : 0.045;
          this.cameraTrauma = Math.min(1, this.cameraTrauma + (isHighRarity ? 0.36 : 0.25));
          this.audio.playRelicDiscovery(node.def.rarity);
          this.spawnParticleBurst(
            _v1.copy(node.normal).multiplyScalar(MOON_RADIUS + 0.65),
            node.normal,
            isHighRarity ? 32 : 24,
            _colScratch.set(node.def.accentHex),
            isHighRarity ? 6.4 : 5.2
          );

          if (isHighRarity) {
            this.foamWaveTimer = 0.72;
            this.foamWaveNormal.copy(node.normal);
            this.foamWaveRing.visible = true;
            (this.foamWaveRing.material as THREE.MeshBasicMaterial).color.set(node.def.accentHex);
            placeOnMoonSurface(this.foamWaveRing, node.normal, 0.14);
            this.foamWaveRing.rotateX(-Math.PI / 2);
          }

          const bonus = node.def.bonusEffect;
          if (bonus) {
            if (bonus.integrityDelta) {
              this.integrity = applyIntegrityDelta(this.integrity, bonus.integrityDelta);
            }
            if (bonus.buffType && bonus.buffDuration) {
              const label =
                bonus.buffType === 'speed'
                  ? '疾速'
                  : bonus.buffType === 'power'
                  ? '强力刷'
                  : '双倍🪙';
              this.activeBuff = { type: bonus.buffType, remaining: bonus.buffDuration, label };
              this.recomputeStats();
            }
            if (bonus.cleanBurstRadius) {
              this.surface.scrubAtWorldNormal(
                node.normal.x,
                node.normal.y,
                node.normal.z,
                bonus.cleanBurstRadius * 0.16,
                1.4
              );
            }
          }

          this.callbacks.onRelicDiscovered(node.def);
        }
      }
    }
  }

  private updateTreasures(dt: number): void {
    this.treasureSpawnTimer -= dt;
    if (this.treasureSpawnTimer <= 0) {
      this.treasureSpawnTimer = 16;
      if (this.treasures.length < 3) {
        this.spawnRandomTreasure(false);
      }
    }

    for (let i = this.treasures.length - 1; i >= 0; i--) {
      const t = this.treasures[i];
      t.age += dt;
      t.boxGroup.rotation.y += dt * 1.9;
      t.boxGroup.position.y = 0.65 + Math.sin(t.age * 3.2) * 0.14;
      (t.beam.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(t.age * 4) * 0.08;

      const angle = t.normal.angleTo(this.playerNormal);
      if (angle < 0.16 * this.stats.scrubRadius) {
        this.scene.remove(t.group);
        this.treasures.splice(i, 1);
        this.openRandomTreasure(t.normal);
      }
    }
  }

  private openRandomTreasure(normal: THREE.Vector3): void {
    this.audio.playTreasureOpen();
    this.hitstopTimer = 0.04;
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.28);
    this.spawnParticleBurst(
      _v1.copy(normal).multiplyScalar(MOON_RADIUS + 0.7),
      normal,
      28,
      _colScratch.set('#fde047'),
      6.0
    );

    const roll = Math.random();
    if (roll < 0.34) {
      const bonus = Math.round(85 * this.stats.coinMultiplier);
      this.callbacks.onCoinsEarned(bonus, '随机宝物');
      this.callbacks.onToast(`🎁 宝物盲盒：月尘币 +${bonus}`, 'gold');
    } else if (roll < 0.64) {
      const res = this.surface.scrubAtWorldNormal(normal.x, normal.y, normal.z, 0.38, 1.8);
      this.triggerFoamWaveVisual(normal);
      const bonus = 25 + computeScrubCoinReward(res.newlyCleanedCells, this.combo, this.stats.coinMultiplier);
      this.callbacks.onCoinsEarned(bonus, '泡沫喷泉');
      this.callbacks.onToast(`🫧 宝物盲盒：特大薄荷泡沫喷泉！+${bonus}🪙`, 'mint');
    } else if (roll < 0.84) {
      this.integrity = applyIntegrityDelta(this.integrity, 2);
      this.callbacks.onCoinsEarned(35, '刷毛养护');
      this.callbacks.onToast('✨ 宝物盲盒：刷毛修复 +2 · +35🪙', 'mint');
    } else {
      this.activeBuff = { type: 'power', remaining: 12, label: '强力刷' };
      this.recomputeStats();
      this.callbacks.onToast('⚡ 宝物盲盒：12秒超级刷力！', 'gold');
    }
    this.emitHudSnapshot();
  }

  private defeatBunny(b: BunnyEntity): void {
    if (!b.alive) return;
    b.alive = false;
    b.koTimer = 0.35;
    b.respawnTimer = 14;
    this.hitstopTimer = 0.045;
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.28);
    this.audio.playEntityPop();
    const pos = _v1.copy(b.normal).multiplyScalar(MOON_RADIUS + 0.5);
    this.spawnParticleBurst(pos, b.normal, 20, _colScratch.set('#fde68a'), 5.4);
    const reward = Math.round(32 * this.stats.coinMultiplier);
    this.callbacks.onCoinsEarned(reward, '捕获逃逸尘团');
    this.callbacks.onToast(`刷散逃逸尘团！月尘币 +${reward}`, 'gold');
  }

  private updateBunnies(dt: number, isScrubbing: boolean): void {
    for (const b of this.bunnies) {
      if (!b.alive) {
        if (b.koTimer > 0) {
          b.koTimer -= dt;
          const s = Math.max(0.01, b.koTimer / 0.35);
          b.group.scale.set(s * 1.3, s * 0.4, s * 1.3);
          b.group.rotation.y += dt * 16;
          if (b.koTimer <= 0) b.group.visible = false;
        } else {
          b.respawnTimer -= dt;
          if (b.respawnTimer <= 0) {
            // Respawn on opposite hemisphere
            const lat = (Math.random() - 0.5) * 2.1;
            const lon = (Math.random() - 0.5) * Math.PI * 2;
            latLonToNormal(lat, lon, b.normal);
            b.alive = true;
            b.hp = 1;
            b.group.visible = true;
            b.group.scale.setScalar(1);
          }
        }
        continue;
      }

      const angle = b.normal.angleTo(this.playerNormal);
      // Policy: Flee away from player along lunar tangent when within range!
      let speed = 1.65;
      if (angle < 0.42) {
        speed = 2.65;
        // Tangent away from player
        _v1.copy(b.normal).sub(this.playerNormal);
        _v1.addScaledVector(b.normal, -_v1.dot(b.normal));
        if (_v1.lengthSq() > 0.0001) {
          b.tangentDir.lerp(_v1.normalize(), 1 - Math.exp(-6 * dt)).normalize();
        }
      } else {
        // Playful wandering curve
        _q1.setFromAxisAngle(b.normal, Math.sin(this.elapsedSeconds + b.hopPhase) * dt * 0.9);
        b.tangentDir.applyQuaternion(_q1).normalize();
      }

      const rotAxis = _v2.crossVectors(b.normal, b.tangentDir).normalize();
      _q2.setFromAxisAngle(rotAxis, (speed / MOON_RADIUS) * dt);
      b.normal.applyQuaternion(_q2).normalize();
      b.tangentDir.addScaledVector(b.normal, -b.tangentDir.dot(b.normal)).normalize();

      b.hopPhase += dt * (angle < 0.42 ? 12 : 7);
      const hopY = Math.abs(Math.sin(b.hopPhase)) * 0.32;
      placeOnMoonSurface(b.group, b.normal, hopY);

      // Re-dirties clean patches periodically as it flees
      b.dirtyTimer -= dt;
      if (b.dirtyTimer <= 0) {
        b.dirtyTimer = 2.4;
        this.surface.dirtyAtWorldNormal(b.normal.x, b.normal.y, b.normal.z, 0.065);
      }

      // Check scrub or dash hit
      if ((isScrubbing || this.dashTimer > 0) && angle < 0.145 * this.stats.scrubRadius) {
        b.hp -= dt * (this.dashTimer > 0 ? 5.5 : 2.4) * this.stats.scrubPower;
        if (b.hp <= 0) {
          this.defeatBunny(b);
        }
      }
    }
  }

  private updateUrchins(dt: number): void {
    // Crowd attack token pool: max 2 simultaneous telegraphing urchins
    let activeAttackers = this.urchins.filter((u) => u.state === 'windup').length;

    for (const u of this.urchins) {
      if (u.calmTimer > 0) {
        u.calmTimer -= dt;
        u.coreMat.emissive.set('#5eead4');
        u.coreMat.emissiveIntensity = 0.2;
        (u.ring.material as THREE.MeshBasicMaterial).opacity = 0.08;
        continue;
      }

      // Orbit around crater home normal
      u.orbitAngle += dt * 0.65;
      const axisA = _v1.set(0, 1, 0).cross(u.homeNormal);
      if (axisA.lengthSq() < 0.01) axisA.set(1, 0, 0);
      axisA.normalize();
      const axisB = _v2.crossVectors(u.homeNormal, axisA).normalize();
      u.normal
        .copy(u.homeNormal)
        .addScaledVector(axisA, Math.cos(u.orbitAngle) * 0.14)
        .addScaledVector(axisB, Math.sin(u.orbitAngle) * 0.14)
        .normalize();

      placeOnMoonSurface(u.group, u.normal, 0.08 + Math.sin(this.elapsedSeconds * 3 + u.orbitAngle) * 0.08);
      u.group.rotateY(this.elapsedSeconds * 1.4);

      const angle = u.normal.angleTo(this.playerNormal);

      if (u.state === 'patrol') {
        u.coreMat.emissive.set('#f59e0b');
        u.coreMat.emissiveIntensity = 0.35;
        u.ring.scale.setScalar(1);
        (u.ring.material as THREE.MeshBasicMaterial).opacity = 0.22;

        if (angle < 0.27 && activeAttackers < 2 && this.elapsedSeconds > 4) {
          u.state = 'windup';
          u.stateTimer = 0.68;
          activeAttackers += 1;
          this.audio.playTelegraph();
        }
      } else if (u.state === 'windup') {
        u.stateTimer -= dt;
        const progress = 1 - Math.max(0, u.stateTimer) / 0.68;
        u.coreMat.emissive.set('#fbbf24');
        u.coreMat.emissiveIntensity = 0.6 + progress * 2.4;
        u.ring.scale.setScalar(1 + progress * 1.45);
        (u.ring.material as THREE.MeshBasicMaterial).opacity = 0.35 + progress * 0.55;

        if (u.stateTimer <= 0) {
          u.state = 'cooldown';
          u.stateTimer = 3.2;
          const worldPos = _v3.copy(u.normal).multiplyScalar(MOON_RADIUS + 0.5);
          this.spawnParticleBurst(worldPos, u.normal, 18, _colScratch.set('#f59e0b'), 5.2);
          this.surface.dirtyAtWorldNormal(u.normal.x, u.normal.y, u.normal.z, 0.11);

          if (angle < 0.23 && this.dashTimer <= 0) {
            this.damagePlayer(u.normal, '遭到静电浮雷震荡，刷毛受损 -1');
          }
        }
      } else {
        u.stateTimer -= dt;
        u.coreMat.emissiveIntensity = 0.15;
        (u.ring.material as THREE.MeshBasicMaterial).opacity = 0.1;
        if (u.stateTimer <= 0) {
          u.state = 'patrol';
        }
      }
    }
  }

  private sealGeyser(g: GeyserEntity): void {
    g.state = 'sealed';
    g.sealProgress = 1;
    g.coreMat.color.set('#5eead4');
    g.coreMat.emissive.set('#5eead4');
    g.coreMat.emissiveIntensity = 0.5;
    (g.ring.material as THREE.MeshBasicMaterial).opacity = 0.05;
    this.hitstopTimer = 0.05;
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.32);
    this.audio.playEntityPop();
    this.spawnParticleBurst(
      _v1.copy(g.normal).multiplyScalar(MOON_RADIUS + 0.4),
      g.normal,
      24,
      _colScratch.set('#5eead4'),
      5.8
    );
    const reward = Math.round(45 * this.stats.coinMultiplier);
    this.callbacks.onCoinsEarned(reward, '封堵泥沼喷口');
    this.callbacks.onToast(`成功封堵陨坑喷口！月尘币 +${reward}`, 'mint');
  }

  private updateGeysers(dt: number, isScrubbing: boolean): void {
    for (const g of this.geysers) {
      if (g.state === 'sealed') continue;
      const angle = g.normal.angleTo(this.playerNormal);

      // Scrubbing the geyser vent seals it shut
      if (isScrubbing && angle < 0.16 * this.stats.scrubRadius && g.state !== 'erupt') {
        g.sealProgress += dt * 0.9 * this.stats.scrubPower;
        if (g.sealProgress >= 1) {
          this.sealGeyser(g);
          continue;
        }
      }

      g.stateTimer -= dt;
      if (g.state === 'idle') {
        g.coreMat.emissiveIntensity = 0.4;
        (g.ring.material as THREE.MeshBasicMaterial).opacity = 0.18;
        g.ring.scale.setScalar(1);
        if (g.stateTimer <= 0) {
          g.state = 'windup';
          g.stateTimer = 0.78;
          if (angle < 0.45) this.audio.playTelegraph();
        }
      } else if (g.state === 'windup') {
        const progress = 1 - Math.max(0, g.stateTimer) / 0.78;
        g.coreMat.emissiveIntensity = 0.7 + progress * 2.5;
        g.ring.scale.setScalar(1 + progress * 0.65);
        (g.ring.material as THREE.MeshBasicMaterial).opacity = 0.3 + progress * 0.6;
        if (g.stateTimer <= 0) {
          g.state = 'erupt';
          g.stateTimer = 0.55;
          this.surface.dirtyAtWorldNormal(g.normal.x, g.normal.y, g.normal.z, 0.13);
          this.spawnParticleBurst(
            _v1.copy(g.normal).multiplyScalar(MOON_RADIUS + 0.35),
            g.normal,
            18,
            _colScratch.set('#78716c'),
            6.2
          );
          if (angle < 0.17 && this.dashTimer <= 0) {
            this.damagePlayer(g.normal, '被泥沼喷口糊住刷毛 -1');
          }
        }
      } else if (g.state === 'erupt') {
        if (g.stateTimer <= 0) {
          g.state = 'idle';
          g.stateTimer = 6.2;
        }
      }
    }
  }

  private damagePlayer(hazardNormal: THREE.Vector3, reason: string): void {
    if (this.invulnTimer > 0) return;
    this.invulnTimer = 1.35;
    this.integrity = applyIntegrityDelta(this.integrity, -1);
    this.combo = 0;
    this.comboTimer = 0;
    this.hitstopTimer = 0.065;
    this.hurtFlashTimer = 0.18;
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.68);
    this.audio.playDamage();

    // Knockback along lunar surface away from hazard
    _v1.copy(this.playerNormal).sub(hazardNormal);
    _v1.addScaledVector(this.playerNormal, -_v1.dot(this.playerNormal));
    if (_v1.lengthSq() > 0.0001) {
      _v1.normalize();
      const rotAxis = _v2.crossVectors(this.playerNormal, _v1).normalize();
      _q1.setFromAxisAngle(rotAxis, 0.11);
      this.playerNormal.applyQuaternion(_q1).normalize();
      this.playerForward.applyQuaternion(_q1);
      this.playerForward
        .addScaledVector(this.playerNormal, -this.playerForward.dot(this.playerNormal))
        .normalize();
    }

    this.callbacks.onToast(reason, 'rose');
    this.emitHudSnapshot();

    if (this.integrity <= 0) {
      this.audio.stopScrubLoop();
      this.setMode('gameover');
      this.callbacks.onDefeat(this.buildHudSnapshot());
    }
  }

  private updateVisualEffects(dt: number): void {
    if (this.foamWaveTimer > 0) {
      this.foamWaveTimer = Math.max(0, this.foamWaveTimer - dt);
      const t = 1 - this.foamWaveTimer / 0.85;
      const scale = 0.9 + t * 5.2;
      this.foamWaveRing.scale.set(scale, scale, 1);
      (this.foamWaveRing.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.82;
      if (this.foamWaveTimer <= 0) this.foamWaveRing.visible = false;
    }

    if (this.starBeamTimer > 0) {
      this.starBeamTimer = Math.max(0, this.starBeamTimer - dt);
      const t = this.starBeamTimer / 2.2;
      (this.starBeamMesh.material as THREE.MeshBasicMaterial).opacity = Math.min(0.42, t * 0.65);
      this.starBeamMesh.rotateY(dt * 2.4);
      if (this.starBeamTimer <= 0) this.starBeamMesh.visible = false;
    }
  }

  private spawnParticleBurst(
    origin: THREE.Vector3,
    normal: THREE.Vector3,
    count: number,
    color: THREE.Color,
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particleCount;
      slot.active = true;
      slot.age = 0;
      slot.life = 0.45 + Math.random() * 0.55;
      slot.baseScale = 0.55 + Math.random() * 0.95;
      slot.pos.copy(origin);
      slot.pos.x += (Math.random() - 0.5) * 0.45;
      slot.pos.y += (Math.random() - 0.5) * 0.45;
      slot.pos.z += (Math.random() - 0.5) * 0.45;

      slot.vel
        .copy(normal)
        .multiplyScalar(speed * (0.45 + Math.random() * 0.65))
        .add(_v4.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(speed * 0.85));
      slot.color.copy(color);
    }
  }

  private updateParticles(dt: number): void {
    let anyUpdated = false;
    for (let i = 0; i < this.particleCount; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyUpdated = true;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        _m4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, _m4);
        continue;
      }
      // Subtle low-G drift outward + damping
      p.pos.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(Math.pow(0.25, dt));
      const lifeRatio = 1 - p.age / p.life;
      const scale = p.baseScale * (lifeRatio < 0.25 ? lifeRatio * 4 : Math.sin(lifeRatio * Math.PI * 0.85 + 0.15));
      _dummy.position.copy(p.pos);
      _dummy.scale.setScalar(Math.max(0.01, scale));
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyUpdated) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private checkMilestonesAndEvents(dt: number, cleanPct: number): void {
    this.eventCooldown -= dt;
    const milestones = [10, 24, 42, 62, 78];
    for (const m of milestones) {
      if (cleanPct >= m && !this.triggeredMilestones.has(m)) {
        this.triggeredMilestones.add(m);
        this.eventCooldown = 24;
        this.callbacks.onTriggerRandomEvent(`洁净度 ${m}%`);
        return;
      }
    }
    if (this.eventCooldown <= 0 && cleanPct >= 4) {
      this.eventCooldown = 24;
      this.callbacks.onTriggerRandomEvent();
    }
  }

  private getNearbyHint(): string | null {
    for (const t of this.treasures) {
      if (t.normal.angleTo(this.playerNormal) < 0.28) {
        return '🎁 靠近开启宝物盲盒';
      }
    }
    for (const node of this.relicNodes) {
      if (!node.discovered && node.normal.angleTo(this.playerNormal) < 0.26) {
        if (node.def.rarity === '传说') return `👑 刷洗发掘传说秘宝「${node.def.name}」`;
        if (node.def.rarity === '稀有') return `💎 刷洗发掘稀有宝物`;
        return '按住刷洗挖遗物';
      }
    }
    for (const g of this.geysers) {
      if (g.state !== 'sealed' && g.normal.angleTo(this.playerNormal) < 0.24) {
        return g.state === 'windup' ? '喷口快闪避！' : '刷洗封堵喷口';
      }
    }
    for (const u of this.urchins) {
      if (u.state === 'windup' && u.normal.angleTo(this.playerNormal) < 0.3) {
        return '黄圈闪避！';
      }
    }
    return null;
  }

  public buildHudSnapshot(): HudSnapshot {
    return {
      cleanPercent: this.surface.getCleanPercent(),
      integrity: this.integrity,
      combo: this.combo,
      maxCombo: this.maxCombo,
      elapsedSeconds: this.elapsedSeconds,
      cooldowns: { ...this.cooldowns },
      sonicRemaining: this.sonicTimer,
      activeBuff: this.activeBuff ? { ...this.activeBuff } : null,
      scrubbing: this.keysHeld.has('Space') || this.pointerDown || this.virtualScrub,
      nearbyHint: this.getNearbyHint(),
    };
  }

  private emitHudSnapshot(): void {
    this.callbacks.onHudUpdate(this.buildHudSnapshot());
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('wheel', this.onWheel);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    dom.removeEventListener('webglcontextlost', this.onContextLost);

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    this.audio.dispose();
    this.surface.dispose();
    this.renderer.dispose();
    if (dom.parentNode) {
      dom.parentNode.removeChild(dom);
    }
  }
}
