import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import {
  SHEEN_PRESETS,
  SWATCH_PRESETS,
  type SheenPreset,
  type SwatchPreset,
} from '../../data/siteData';

type CameraPresetKey = 'overview' | 'wall' | 'kit';

interface CameraPreset {
  id: CameraPresetKey;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Studio View',
    position: [3.8, 2.55, 4.0],
    target: [-0.1, 0.72, -0.1],
  },
  {
    id: 'wall',
    label: 'Wall Sheen',
    position: [1.65, 1.85, 3.15],
    target: [-0.45, 1.35, -0.65],
  },
  {
    id: 'kit',
    label: 'Paint Kit',
    position: [1.85, 1.15, 1.95],
    target: [0.42, 0.25, 0.45],
  },
];

// Reusable scratch objects outside any frame callback (zero GC)
const _targetColor = new THREE.Color();
const _targetTrimColor = new THREE.Color();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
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

function createPlasterBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4800; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const shade = 112 + ((i * 29) % 32);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createHardwoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const plankH = 512 / plankCount;
    for (let row = 0; row < plankCount; row += 1) {
      const y = row * plankH;
      const toneShift = (row % 3) * 8 - 8;
      ctx.fillStyle = `rgb(${94 + toneShift}, ${62 + Math.round(toneShift * 0.6)}, ${38 + Math.round(toneShift * 0.4)})`;
      ctx.fillRect(0, y + 1, 512, plankH - 2);

      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(38, 22, 12, 0.25)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g += 1) {
        const gy = y + 8 + g * 9;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + ((row + g) % 3) - 1, 340, gy - ((row + g) % 2), 512, gy);
        ctx.stroke();
      }

      // Plank joint
      const seamX = ((row * 193) % 380) + 60;
      ctx.fillStyle = '#331f12';
      ctx.fillRect(seamX, y, 2, plankH);
      ctx.fillRect(0, y, 512, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createPaintCanLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Crisp white label background
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 1024, 512);

    // Top Navy band
    ctx.fillStyle = '#0B3D91';
    ctx.fillRect(0, 0, 1024, 170);

    // Ocean blue accent rule
    ctx.fillStyle = '#1D9BF0';
    ctx.fillRect(0, 170, 1024, 18);

    // Brand typography
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('COLOR THEORY', 64, 86);
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillStyle = '#BAE6FD';
    ctx.fillText('PAINTING CO.  ·  ARCHITECTURAL COATING', 66, 128);

    // Swatch spectrum strip
    const chips = ['#0B3D91', '#1D9BF0', '#475569', '#94A3B8', '#E2E8F0'];
    chips.forEach((chip, idx) => {
      ctx.fillStyle = chip;
      ctx.fillRect(64 + idx * 72, 238, 62, 62);
    });

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('INTERIOR ENAMEL & WALL FINISH', 64, 365);
    ctx.fillStyle = '#475569';
    ctx.font = '500 20px "DM Sans", sans-serif';
    ctx.fillText('LOW-VOC  ·  HIGH COVERAGE  ·  PRECISION SHEEN', 64, 405);

    // Bottom Navy footer bar
    ctx.fillStyle = '#0B3D91';
    ctx.fillRect(0, 456, 1024, 56);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
    grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.22)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

interface PaintStudioCanvasProps {
  selectedSwatch: SwatchPreset;
  selectedSheen: SheenPreset;
  onSelectSwatch: (swatch: SwatchPreset) => void;
  onSelectSheen: (sheen: SheenPreset) => void;
}

export function PaintStudioCanvas({
  selectedSwatch,
  selectedSheen,
  onSelectSwatch,
  onSelectSheen,
}: PaintStudioCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeCamera, setActiveCamera] = useState<CameraPresetKey>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const activeStateRef = useRef({
    swatch: selectedSwatch,
    sheen: selectedSheen,
    cameraPreset: 'overview' as CameraPresetKey,
  });

  const controlsApiRef = useRef<{
    applyCameraPreset: (preset: CameraPresetKey) => void;
    notifyMaterialUpdate: () => void;
  } | null>(null);

  useEffect(() => {
    activeStateRef.current.swatch = selectedSwatch;
    activeStateRef.current.sheen = selectedSheen;
    controlsApiRef.current?.notifyMaterialUpdate();
  }, [selectedSwatch, selectedSheen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const bgHex = 0x071734;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.055);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Three-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0xbbe0ff, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.0);
    keyLight.position.set(4.5, 6.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rimLight.position.set(-4.0, 3.2, -3.5);
    scene.add(rimLight);

    // Procedural textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const plasterBump = createPlasterBumpTexture();
    plasterBump.anisotropy = maxAniso;

    const hardwoodTex = createHardwoodTexture();
    hardwoodTex.anisotropy = maxAniso;

    const labelTex = createPaintCanLabelTexture();
    labelTex.anisotropy = maxAniso;

    const shadowTex = createContactShadowTexture();

    // Shared disposable tracker
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [plasterBump, hardwoodTex, labelTex, shadowTex, envTarget.texture];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // 1. ARCHITECTURAL ROOM CORNER GROUP
    const studioGroup = new THREE.Group();
    scene.add(studioGroup);

    const plinthMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0d2552,
        roughness: 0.72,
        metalness: 0.15,
      })
    );
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: hardwoodTex,
        roughness: 0.42,
        metalness: 0.05,
      })
    );

    const plinthGeo = trackGeo(new THREE.BoxGeometry(3.4, 0.12, 3.4));
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.set(0, -0.06, 0);
    plinthMesh.receiveShadow = true;
    studioGroup.add(plinthMesh);

    const floorGeo = trackGeo(new THREE.BoxGeometry(3.16, 0.03, 3.16));
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, 0.015, 0);
    floorMesh.receiveShadow = true;
    studioGroup.add(floorMesh);

    // Dynamic painted wall material
    const wallMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(selectedSwatch.hex),
        roughness: selectedSheen.roughness,
        metalness: 0.02,
        clearcoat: selectedSheen.clearcoat,
        clearcoatRoughness: 0.25,
        bumpMap: plasterBump,
        bumpScale: 0.008,
      })
    );

    // Trim material (semi-gloss architectural white)
    const trimMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(selectedSwatch.trimHex),
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.45,
        clearcoatRoughness: 0.18,
      })
    );

    // Back & Left architectural walls
    const backWallGeo = trackGeo(new THREE.BoxGeometry(3.16, 2.35, 0.12));
    const backWall = new THREE.Mesh(backWallGeo, wallMat);
    backWall.position.set(0, 1.2, -1.52);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    studioGroup.add(backWall);

    const leftWallGeo = trackGeo(new THREE.BoxGeometry(0.12, 2.35, 3.16));
    const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
    leftWall.position.set(-1.52, 1.2, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    studioGroup.add(leftWall);

    // Beveled Baseboards & Crown Molding
    const backBaseGeo = trackGeo(new THREE.BoxGeometry(3.04, 0.16, 0.035));
    const backBase = new THREE.Mesh(backBaseGeo, trimMat);
    backBase.position.set(0.06, 0.11, -1.445);
    backBase.receiveShadow = true;
    studioGroup.add(backBase);

    const leftBaseGeo = trackGeo(new THREE.BoxGeometry(0.035, 0.16, 3.04));
    const leftBase = new THREE.Mesh(leftBaseGeo, trimMat);
    leftBase.position.set(-1.445, 0.11, 0.06);
    leftBase.receiveShadow = true;
    studioGroup.add(leftBase);

    const backCrownGeo = trackGeo(new THREE.BoxGeometry(3.08, 0.1, 0.05));
    const backCrown = new THREE.Mesh(backCrownGeo, trimMat);
    backCrown.position.set(0.04, 2.32, -1.44);
    studioGroup.add(backCrown);

    const leftCrownGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.1, 3.08));
    const leftCrown = new THREE.Mesh(leftCrownGeo, trimMat);
    leftCrown.position.set(-1.44, 2.32, 0.04);
    studioGroup.add(leftCrown);

    // Architectural Wainscot / Picture-Frame Molding Panel on Back Wall
    const frameOuterGeo = trackGeo(new THREE.BoxGeometry(1.42, 1.05, 0.025));
    const frameOuter = new THREE.Mesh(frameOuterGeo, trimMat);
    frameOuter.position.set(0.15, 1.32, -1.448);
    frameOuter.castShadow = true;
    studioGroup.add(frameOuter);

    const frameInnerGeo = trackGeo(new THREE.BoxGeometry(1.28, 0.91, 0.03));
    const frameInner = new THREE.Mesh(frameInnerGeo, wallMat);
    frameInner.position.set(0.15, 1.32, -1.444);
    frameInner.receiveShadow = true;
    studioGroup.add(frameInner);

    // Subtle Painter's Tape Strip on Left Wall Detail
    const tapeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1d9bf0,
        roughness: 0.65,
        metalness: 0.0,
      })
    );
    const tapeGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.028, 1.65));
    const tapeStrip = new THREE.Mesh(tapeGeo, tapeMat);
    tapeStrip.position.set(-1.425, 0.205, 0.35);
    studioGroup.add(tapeStrip);

    // 2. COMPOSITE 6-PART HERO PAINT CAN GROUP (pivoted at bottom-center flush with floor)
    const paintCanGroup = new THREE.Group();
    paintCanGroup.position.set(-0.22, 0.03, 0.22);
    studioGroup.add(paintCanGroup);

    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdbe3ed,
        metalness: 0.88,
        roughness: 0.22,
      })
    );
    const labelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: labelTex,
        roughness: 0.36,
        metalness: 0.08,
      })
    );
    const wetPaintMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(selectedSwatch.hex),
        roughness: 0.14,
        metalness: 0.02,
        clearcoat: 0.92,
        clearcoatRoughness: 0.08,
      })
    );
    const gripMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0b3d91,
        roughness: 0.72,
        metalness: 0.05,
      })
    );

    // Part 1: LatheGeometry metallic can body with bottom chime & top lip
    const canProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.245, 0.0),
      new THREE.Vector2(0.252, 0.022),
      new THREE.Vector2(0.246, 0.032),
      new THREE.Vector2(0.246, 0.49),
      new THREE.Vector2(0.256, 0.505),
      new THREE.Vector2(0.256, 0.53),
      new THREE.Vector2(0.232, 0.53),
      new THREE.Vector2(0.228, 0.505),
      new THREE.Vector2(0.0, 0.505),
    ];
    const canBodyGeo = trackGeo(new THREE.LatheGeometry(canProfile, 36));
    const canBody = new THREE.Mesh(canBodyGeo, steelMat);
    canBody.castShadow = true;
    canBody.receiveShadow = true;
    paintCanGroup.add(canBody);

    // Part 2: Wrap-around Color Theory label cylinder
    const canLabelGeo = trackGeo(new THREE.CylinderGeometry(0.249, 0.249, 0.42, 36, 1, true));
    const canLabel = new THREE.Mesh(canLabelGeo, labelMat);
    canLabel.position.y = 0.265;
    canLabel.rotation.y = -Math.PI * 0.35;
    paintCanGroup.add(canLabel);

    // Part 3: Recessed lid insert ring
    const lidGeo = trackGeo(new THREE.CylinderGeometry(0.225, 0.228, 0.015, 32));
    const lidMesh = new THREE.Mesh(lidGeo, steelMat);
    lidMesh.position.y = 0.514;
    paintCanGroup.add(lidMesh);

    // Part 4: Fresh glossy paint swatch cap on lid (updates dynamically)
    const swatchCapGeo = trackGeo(new THREE.CylinderGeometry(0.135, 0.14, 0.012, 32));
    const swatchCap = new THREE.Mesh(swatchCapGeo, wetPaintMat);
    swatchCap.position.y = 0.525;
    paintCanGroup.add(swatchCap);

    // Part 5: TubeGeometry wire bail handle tilted cleanly to the side
    const bailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.258, 0.45, 0),
      new THREE.Vector3(-0.275, 0.25, 0.22),
      new THREE.Vector3(0.0, 0.14, 0.33),
      new THREE.Vector3(0.275, 0.25, 0.22),
      new THREE.Vector3(0.258, 0.45, 0),
    ]);
    const bailGeo = trackGeo(new THREE.TubeGeometry(bailCurve, 28, 0.008, 8, false));
    const bailMesh = new THREE.Mesh(bailGeo, steelMat);
    bailMesh.castShadow = true;
    paintCanGroup.add(bailMesh);

    // Part 6: Ergonomic handle grip sleeve along center of bail
    const bailGripGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 14));
    const bailGrip = new THREE.Mesh(bailGripGeo, gripMat);
    bailGrip.position.set(0, 0.14, 0.33);
    bailGrip.rotation.z = Math.PI / 2;
    paintCanGroup.add(bailGrip);

    // Contact shadow disc under paint can
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      })
    );
    const canShadowGeo = trackGeo(new THREE.CircleGeometry(0.36, 24));
    const canShadow = new THREE.Mesh(canShadowGeo, shadowMat);
    canShadow.rotation.x = -Math.PI / 2;
    canShadow.position.set(-0.22, 0.032, 0.22);
    studioGroup.add(canShadow);

    // 3. COMPOSITE 6-PART PAINT TRAY, ROLLER & BRUSH KIT
    const kitGroup = new THREE.Group();
    kitGroup.position.set(0.46, 0.03, 0.44);
    kitGroup.rotation.y = -0.32;
    studioGroup.add(kitGroup);

    // Part 1: Paint tray shell
    const trayShape = new THREE.Shape();
    trayShape.moveTo(-0.26, 0);
    trayShape.lineTo(0.26, 0);
    trayShape.lineTo(0.28, 0.07);
    trayShape.lineTo(0.05, 0.07);
    trayShape.lineTo(-0.23, 0.018);
    trayShape.lineTo(-0.26, 0);
    const trayGeo = trackGeo(
      new THREE.ExtrudeGeometry(trayShape, {
        depth: 0.36,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    trayGeo.center();
    const trayMesh = new THREE.Mesh(trayGeo, steelMat);
    trayMesh.position.set(0, 0.042, 0);
    trayMesh.castShadow = true;
    trayMesh.receiveShadow = true;
    kitGroup.add(trayMesh);

    // Part 2: Wet paint pool inside tray well
    const poolGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.015, 0.31));
    const poolMesh = new THREE.Mesh(poolGeo, wetPaintMat);
    poolMesh.position.set(0.145, 0.068, 0);
    kitGroup.add(poolMesh);

    // Part 3: Microfiber roller cylinder soaked with active paint hue
    const rollerNapMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(selectedSwatch.hex),
        roughness: 0.85,
        metalness: 0.0,
        bumpMap: plasterBump,
        bumpScale: 0.015,
      })
    );
    const rollerGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.28, 24));
    const rollerMesh = new THREE.Mesh(rollerGeo, rollerNapMat);
    rollerMesh.rotation.x = Math.PI / 2;
    rollerMesh.position.set(-0.04, 0.095, 0);
    rollerMesh.castShadow = true;
    kitGroup.add(rollerMesh);

    // Part 4: Chrome roller wire frame
    const frameCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.095, -0.145),
      new THREE.Vector3(-0.04, 0.095, -0.19),
      new THREE.Vector3(-0.22, 0.115, -0.16),
      new THREE.Vector3(-0.34, 0.125, -0.02),
    ]);
    const frameWireGeo = trackGeo(new THREE.TubeGeometry(frameCurve, 20, 0.007, 8, false));
    const frameWire = new THREE.Mesh(frameWireGeo, steelMat);
    frameWire.castShadow = true;
    kitGroup.add(frameWire);

    // Part 5: Ergonomic navy roller handle
    const handleProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.022, 0.008),
      new THREE.Vector2(0.025, 0.12),
      new THREE.Vector2(0.019, 0.18),
      new THREE.Vector2(0.0, 0.185),
    ];
    const rollerHandleGeo = trackGeo(new THREE.LatheGeometry(handleProfile, 16));
    const rollerHandle = new THREE.Mesh(rollerHandleGeo, gripMat);
    rollerHandle.position.set(-0.34, 0.125, -0.02);
    rollerHandle.rotation.z = Math.PI / 2;
    rollerHandle.rotation.y = 0.25;
    rollerHandle.castShadow = true;
    kitGroup.add(rollerHandle);

    // Part 6: Sash brush resting next to tray (wood handle + ferrule + bristles)
    const brushGroup = new THREE.Group();
    brushGroup.position.set(0.08, 0.018, 0.34);
    brushGroup.rotation.y = 0.28;
    kitGroup.add(brushGroup);

    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc2935b, roughness: 0.55, metalness: 0.02 })
    );
    const bristleMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.0 })
    );

    const brushWood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.016, 0.048)), woodMat);
    brushWood.position.set(-0.08, 0, 0);
    brushWood.castShadow = true;
    brushGroup.add(brushWood);

    const brushFerrule = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.02, 0.056)), steelMat);
    brushFerrule.position.set(0.025, 0, 0);
    brushGroup.add(brushFerrule);

    const brushBristle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.018, 0.054)), bristleMat);
    brushBristle.position.set(0.08, 0, 0);
    brushGroup.add(brushBristle);

    // Contact shadow under kit
    const kitShadowGeo = trackGeo(new THREE.CircleGeometry(0.45, 24));
    const kitShadow = new THREE.Mesh(kitShadowGeo, shadowMat);
    kitShadow.rotation.x = -Math.PI / 2;
    kitShadow.position.set(0.44, 0.032, 0.44);
    studioGroup.add(kitShadow);

    // OrbitControls with damping disabled on software WebGL
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;

    // Transition state for smooth preset gliding & color morphing
    let camTransitionActive = false;
    let matTransitionActive = false;
    let desiredCamPos = new THREE.Vector3(...CAMERA_PRESETS[0].position);
    let desiredTarget = new THREE.Vector3(...CAMERA_PRESETS[0].target);
    let lastTime = performance.now();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function stepTransitions(dt: number): boolean {
      let needsMore = false;
      const clampedDt = Math.min(dt, 0.1);

      if (camTransitionActive) {
        if (isSoftwareGl) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredTarget);
          camTransitionActive = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 7, clampedDt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 7, clampedDt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 7, clampedDt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 7, clampedDt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 7, clampedDt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 7, clampedDt);

          if (
            camera.position.distanceTo(desiredCamPos) < 0.01 &&
            controls.target.distanceTo(desiredTarget) < 0.01
          ) {
            camera.position.copy(desiredCamPos);
            controls.target.copy(desiredTarget);
            camTransitionActive = false;
          } else {
            needsMore = true;
          }
        }
      }

      if (matTransitionActive) {
        const { swatch, sheen } = activeStateRef.current;
        _targetColor.set(swatch.hex);
        _targetTrimColor.set(swatch.trimHex);

        if (isSoftwareGl) {
          wallMat.color.copy(_targetColor);
          wetPaintMat.color.copy(_targetColor);
          rollerNapMat.color.copy(_targetColor);
          trimMat.color.copy(_targetTrimColor);
          wallMat.roughness = sheen.roughness;
          wallMat.clearcoat = sheen.clearcoat;
          matTransitionActive = false;
        } else {
          const factor = 1 - Math.exp(-9 * clampedDt);
          wallMat.color.lerp(_targetColor, factor);
          wetPaintMat.color.lerp(_targetColor, factor);
          rollerNapMat.color.lerp(_targetColor, factor);
          trimMat.color.lerp(_targetTrimColor, factor);
          wallMat.roughness = THREE.MathUtils.damp(wallMat.roughness, sheen.roughness, 9, clampedDt);
          wallMat.clearcoat = THREE.MathUtils.damp(wallMat.clearcoat, sheen.clearcoat, 9, clampedDt);

          const colorDiff =
            Math.abs(wallMat.color.r - _targetColor.r) +
            Math.abs(wallMat.color.g - _targetColor.g) +
            Math.abs(wallMat.color.b - _targetColor.b);
          const roughDiff = Math.abs(wallMat.roughness - sheen.roughness);
          if (colorDiff < 0.004 && roughDiff < 0.004) {
            wallMat.color.copy(_targetColor);
            wetPaintMat.color.copy(_targetColor);
            rollerNapMat.color.copy(_targetColor);
            trimMat.color.copy(_targetTrimColor);
            wallMat.roughness = sheen.roughness;
            wallMat.clearcoat = sheen.clearcoat;
            matTransitionActive = false;
          } else {
            needsMore = true;
          }
        }
      }

      return needsMore;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        const keepGoing = stepTransitions(dt);
        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (keepGoing || renderDirty) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    controls.addEventListener('start', () => {
      camTransitionActive = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    controlsApiRef.current = {
      applyCameraPreset: (presetKey: CameraPresetKey) => {
        const preset = CAMERA_PRESETS.find((p) => p.id === presetKey) || CAMERA_PRESETS[0];
        activeStateRef.current.cameraPreset = preset.id;
        _targetPos.set(...preset.position);
        _targetLook.set(...preset.target);
        desiredCamPos.copy(_targetPos);
        desiredTarget.copy(_targetLook);
        camTransitionActive = true;
        requestRender();
      },
      notifyMaterialUpdate: () => {
        matTransitionActive = true;
        requestRender();
      },
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Mounted once on initial render; swatch/sheen updates flow via activeStateRef & controlsApiRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCameraSwitch = (presetId: CameraPresetKey) => {
    setActiveCamera(presetId);
    controlsApiRef.current?.applyCameraPreset(presetId);
  };

  return (
    <div
      className="relative w-full h-[460px] sm:h-[520px] lg:h-[600px] rounded-2xl overflow-hidden border border-slate-200/80 bg-[#071734] shadow-sm"
      data-testid="paint-studio-3d-viewport"
      data-active-swatch={selectedSwatch.id}
      data-active-sheen={selectedSheen.id}
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D architectural paint studio preview. Drag to orbit, or select colors and sheens below."
      />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#071734] text-white p-6 text-center">
          <div>
            <p className="font-display text-lg font-semibold">3D Studio Preview Paused</p>
            <p className="text-sm text-slate-300 mt-1">
              Graphics context is restoring. Select a swatch below or reload the page.
            </p>
          </div>
        </div>
      )}

      {/* Subtle top-left studio caption (non-intrusive, zero pill clutter, no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
        <span className="font-mono tracking-tight bg-[#071734]/90 border border-white/15 px-3 py-1.5 rounded-md">
          {selectedSwatch.code} · {selectedSwatch.name} · {selectedSheen.label}
        </span>
        <span className="hidden sm:inline-block bg-[#071734]/90 border border-white/15 px-3 py-1.5 rounded-md text-slate-300">
          Drag to Orbit · Scroll to Zoom
        </span>
      </div>

      {/* Collapsible bottom-center control dock (solid rgba surface, no backdrop-filter) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[560px] flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          aria-label={dockCollapsed ? 'Show 3D studio controls' : 'Hide 3D studio controls'}
          className="mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#0B1E42]/95 border border-b-0 border-white/15 text-[11px] font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#1D9BF0]" aria-hidden="true" />
              Show Studio Controls
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#1D9BF0]" aria-hidden="true" />
              Hide Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-[#0B1E42]/95 border border-white/15 p-2.5 sm:p-3 shadow-lg text-white space-y-2.5">
            {/* Row 1: Swatches & Camera Views */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="Wall paint swatches">
                <span className="text-[11px] font-medium text-slate-300 mr-1 whitespace-nowrap">
                  Color:
                </span>
                {SWATCH_PRESETS.map((swatch) => {
                  const isActive = swatch.id === selectedSwatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => onSelectSwatch(swatch)}
                      aria-label={`Select ${swatch.name} (${swatch.hex})`}
                      aria-pressed={isActive}
                      title={`${swatch.name} (${swatch.hex})`}
                      className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md transition-transform cursor-pointer border ${
                        isActive
                          ? 'scale-110 border-[#1D9BF0] ring-2 ring-[#1D9BF0]/60'
                          : 'border-white/30 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-1" role="group" aria-label="Camera views">
                {CAMERA_PRESETS.map((preset) => {
                  const isActive = activeCamera === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleCameraSwitch(preset.id)}
                      aria-pressed={isActive}
                      className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#0B3D91] text-white border border-[#1D9BF0]'
                          : 'bg-[#071734] text-slate-300 hover:text-white border border-white/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleCameraSwitch('overview')}
                  aria-label="Reset camera view"
                  title="Reset view"
                  className="p-1.5 rounded-md bg-[#071734] text-slate-300 hover:text-white border border-white/10 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Row 2: Full-width Paint Sheen Selector */}
            <div
              className="grid grid-cols-4 gap-1 bg-[#071734] p-1 rounded-lg border border-white/10"
              role="group"
              aria-label="Paint sheen levels"
            >
              {SHEEN_PRESETS.map((sheen) => {
                const isActive = sheen.id === selectedSheen.id;
                return (
                  <button
                    key={sheen.id}
                    type="button"
                    onClick={() => onSelectSheen(sheen)}
                    aria-pressed={isActive}
                    className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
                      isActive
                        ? 'bg-[#1D9BF0] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {sheen.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
