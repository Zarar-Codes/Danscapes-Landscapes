import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sun,
} from 'lucide-react';
import {
  buildCentralCoastLandscape,
  LANDSCAPE_ZONES,
  type LandscapeZoneInfo,
  type WallFinishId,
} from '../three/landscapeModels';
import { createProceduralTextureSet } from '../three/proceduralTextures';

type CameraPresetId = 'overview' | 'wall' | 'native' | 'firecourt' | 'aerial';
type LightingPresetId = 'morning' | 'midday' | 'golden';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Overview', position: [8.8, 5.2, 10.2], target: [0.4, 0.85, 0.4] },
  { id: 'wall', label: 'Retaining Wall', position: [-3.2, 2.3, 4.6], target: [-0.2, 0.72, -0.55] },
  { id: 'native', label: 'Native Garden', position: [-5.8, 4.2, 3.8], target: [-0.5, 1.55, -2.5] },
  { id: 'firecourt', label: 'Fire Pit Court', position: [7.6, 3.1, 7.6], target: [3.3, 0.45, 3.5] },
  { id: 'aerial', label: 'Aerial Plan', position: [0.4, 13.8, 8.2], target: [0.2, 0.4, 0.2] },
];

const LIGHTING_PRESETS: Record<
  LightingPresetId,
  {
    label: string;
    skyColor: number;
    fogColor: number;
    sunColor: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    exposure: number;
  }
> = {
  morning: {
    label: 'Morning',
    skyColor: 0xdce6df,
    fogColor: 0xdce6df,
    sunColor: 0xfff0d4,
    sunIntensity: 2.35,
    sunPos: [13, 12, 9],
    hemiSky: 0xc2d8eb,
    hemiGround: 0x5c5746,
    hemiIntensity: 0.78,
    exposure: 1.06,
  },
  midday: {
    label: 'Coastal Sun',
    skyColor: 0xd4e2e6,
    fogColor: 0xd4e2e6,
    sunColor: 0xfff9ee,
    sunIntensity: 2.55,
    sunPos: [7, 17, 7],
    hemiSky: 0xbad6ee,
    hemiGround: 0x625e4f,
    hemiIntensity: 0.88,
    exposure: 1.08,
  },
  golden: {
    label: 'Golden Hour',
    skyColor: 0xe3d6c4,
    fogColor: 0xe3d6c4,
    sunColor: 0xffc88a,
    sunIntensity: 2.45,
    sunPos: [-14, 7.5, 9],
    hemiSky: 0xc7c6d4,
    hemiGround: 0x524535,
    hemiIntensity: 0.72,
    exposure: 1.02,
  },
};

const WALL_FINISHES: { id: WallFinishId; label: string; swatch: string }[] = [
  { id: 'sandstone', label: 'Sandstone', swatch: '#D6C2A0' },
  { id: 'bushrock', label: 'Bushrock', swatch: '#8E8476' },
  { id: 'timber', label: 'Timber', swatch: '#8B6345' },
];

// Pre-allocated scratch math helpers outside render loop (Zero GC)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _skyTarget = new THREE.Color();
const _sunTarget = new THREE.Color();
const _sunPosTarget = new THREE.Vector3();

interface LandscapeStudio3DProps {
  onEnquireAboutArea: (serviceName: string) => void;
}

export function LandscapeStudio3D({ onEnquireAboutArea }: LandscapeStudio3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');
  const [wallFinish, setWallFinish] = useState<WallFinishId>('sandstone');
  const [lighting, setLighting] = useState<LightingPresetId>('morning');
  const [explodeAmount, setExplodeAmount] = useState<number>(0);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedZone, setSelectedZone] = useState<LandscapeZoneInfo | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Mutable ref bridge so React controls never re-mount the Three.js renderer
  const sceneControlRef = useRef<{
    setCameraPreset: (id: CameraPresetId) => void;
    setWallFinish: (id: WallFinishId) => void;
    setLighting: (id: LightingPresetId) => void;
    setExplode: (val: number) => void;
    resetView: () => void;
    resizeNow: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL cleanly from GPU renderer string (never UA)
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) {
        setWebglUnavailable(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_PRESETS.morning.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialLight = LIGHTING_PRESETS.morning;
    scene.background = new THREE.Color(initialLight.skyColor);
    scene.fog = new THREE.FogExp2(initialLight.fogColor, 0.024);

    // Mandatory studio environment map via RoomEnvironment + PMREMGenerator on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI * 0.465;
    controls.minPolarAngle = 0.18;
    controls.minDistance = 4.2;
    controls.maxDistance = 22;
    controls.enablePan = true;
    controls.update();

    // Warm key light (tight shadow frustum) + cool sky/ground Hemisphere fill + rim backlight
    const sunLight = new THREE.DirectionalLight(
      initialLight.sunColor,
      initialLight.sunIntensity
    );
    sunLight.position.set(...initialLight.sunPos);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -14;
    sunLight.shadow.camera.right = 14;
    sunLight.shadow.camera.top = 14;
    sunLight.shadow.camera.bottom = -14;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xd9e8df, 0.42);
    rimLight.position.set(-10, 8, -12);
    scene.add(rimLight);

    // Procedural PBR textures + composite 3-12 part Central Coast models
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textures = createProceduralTextureSet(maxAniso);
    const landscape = buildCentralCoastLandscape(textures, isSoftwareGl);
    scene.add(landscape.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth transition targets
    let camTransitionActive = false;
    _camGoalPos.set(...CAMERA_PRESETS[0].position);
    _camGoalTarget.set(...CAMERA_PRESETS[0].target);

    let targetExplode = 0;
    let currentExplode = 0;

    let targetLighting: LightingPresetId = 'morning';
    let lightingTransitionActive = false;

    // On-demand coalesced rendering + software WebGL fence sync (zero CPU starvation)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsFollowUp = false;

        // 1. Exponentially damped camera preset glide
        if (camTransitionActive) {
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-5.8 * dt);
          camera.position.lerp(_camGoalPos, alpha);
          controls.target.lerp(_camGoalTarget, alpha);
          if (
            camera.position.distanceToSquared(_camGoalPos) < 0.0008 &&
            controls.target.distanceToSquared(_camGoalTarget) < 0.0008
          ) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            camTransitionActive = false;
          } else {
            needsFollowUp = true;
          }
        }

        // 2. Smooth construction cross-section separation
        if (Math.abs(currentExplode - targetExplode) > 0.001) {
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-7.5 * dt);
          currentExplode = THREE.MathUtils.lerp(currentExplode, targetExplode, alpha);
          if (Math.abs(currentExplode - targetExplode) < 0.002) {
            currentExplode = targetExplode;
          } else {
            needsFollowUp = true;
          }
          landscape.crossSectionLayers.copingGroup.position.y = currentExplode * 0.62;
          landscape.crossSectionLayers.drainageGroup.position.y = currentExplode * 0.95;
          landscape.crossSectionLayers.drainageGroup.position.z = -currentExplode * 0.25;
          landscape.crossSectionLayers.soilMulchGroup.position.y = currentExplode * 0.34;
        }

        // 3. Smooth lighting transition
        if (lightingTransitionActive) {
          const preset = LIGHTING_PRESETS[targetLighting];
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-5.2 * dt);
          _skyTarget.setHex(preset.skyColor);
          _sunTarget.setHex(preset.sunColor);

          if (scene.background instanceof THREE.Color) {
            scene.background.lerp(_skyTarget, alpha);
          }
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.lerp(_skyTarget, alpha);
          }
          sunLight.color.lerp(_sunTarget, alpha);
          sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, preset.sunIntensity, alpha);
          _sunPosTarget.set(...preset.sunPos);
          sunLight.position.lerp(_sunPosTarget, alpha);
          hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, preset.hemiIntensity, alpha);
          renderer.toneMappingExposure = THREE.MathUtils.lerp(
            renderer.toneMappingExposure,
            preset.exposure,
            alpha
          );

          if (
            Math.abs(sunLight.intensity - preset.sunIntensity) < 0.01 &&
            Math.abs(sunLight.position.x - preset.sunPos[0]) < 0.06
          ) {
            sunLight.position.set(...preset.sunPos);
            sunLight.intensity = preset.sunIntensity;
            hemiLight.color.setHex(preset.hemiSky);
            hemiLight.groundColor.setHex(preset.hemiGround);
            hemiLight.intensity = preset.hemiIntensity;
            renderer.toneMappingExposure = preset.exposure;
            lightingTransitionActive = false;
          } else {
            needsFollowUp = true;
          }
        }

        // 4. OrbitControls damping update
        if (controls.enableDamping) {
          const moved = controls.update();
          if (moved) needsFollowUp = true;
        } else {
          controls.update();
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowUp) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel camera glide immediately when user interacts directly
    const onControlStart = () => {
      camTransitionActive = false;
      requestRender();
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Layer 1 Proxy Raycasting (click to inspect landscape zones, throttled hover cursor)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverCheck = 0;

    const getIntersections = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      return raycaster.intersectObjects(landscape.zoneProxies, false);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 6) return; // Ignore orbit drags
      const hits = getIntersections(e.clientX, e.clientY);
      if (hits.length > 0) {
        const zoneId = hits[0].object.userData.zoneId as LandscapeZoneInfo['id'];
        if (zoneId && LANDSCAPE_ZONES[zoneId]) {
          setSelectedZone(LANDSCAPE_ZONES[zoneId]);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;
      const hits = getIntersections(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // WebGL context loss/restoration resilience
    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const onContextRestored = () => {
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver
    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Expose imperative bridge to React controls
    sceneControlRef.current = {
      setCameraPreset: (id) => {
        const preset = CAMERA_PRESETS.find((p) => p.id === id) ?? CAMERA_PRESETS[0];
        _camGoalPos.set(...preset.position);
        _camGoalTarget.set(...preset.target);
        camTransitionActive = true;
        requestRender();
      },
      setWallFinish: (finishId) => {
        const mat = landscape.wallMaterials[finishId];
        landscape.wallBlockMeshes.forEach((m) => {
          m.material = mat;
        });
        requestRender();
      },
      setLighting: (lightId) => {
        targetLighting = lightId;
        lightingTransitionActive = true;
        requestRender();
      },
      setExplode: (val) => {
        targetExplode = val;
        requestRender();
      },
      resetView: () => {
        _camGoalPos.set(...CAMERA_PRESETS[0].position);
        _camGoalTarget.set(...CAMERA_PRESETS[0].target);
        camTransitionActive = true;
        targetExplode = 0;
        requestRender();
      },
      resizeNow: handleResize,
    };

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      landscape.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      sceneControlRef.current = null;
    };
  }, []);

  // Keyboard shortcut 'H' to toggle bottom control dock, Escape to exit fullscreen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  // Trigger resize smoothly when entering/exiting fullscreen
  useEffect(() => {
    const timer = window.setTimeout(() => {
      sceneControlRef.current?.resizeNow();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isFullscreen]);

  const handleCameraChange = useCallback((id: CameraPresetId) => {
    setActiveCamera(id);
    sceneControlRef.current?.setCameraPreset(id);
    if (id === 'wall') setSelectedZone(LANDSCAPE_ZONES['retaining-wall']);
    else if (id === 'native') setSelectedZone(LANDSCAPE_ZONES['native-garden']);
    else if (id === 'firecourt') setSelectedZone(LANDSCAPE_ZONES['fire-court']);
    else if (id === 'overview') setSelectedZone(null);
  }, []);

  const handleWallFinish = useCallback((id: WallFinishId) => {
    setWallFinish(id);
    sceneControlRef.current?.setWallFinish(id);
  }, []);

  const handleLighting = useCallback((id: LightingPresetId) => {
    setLighting(id);
    sceneControlRef.current?.setLighting(id);
  }, []);

  const handleExplode = useCallback((val: number) => {
    setExplodeAmount(val);
    sceneControlRef.current?.setExplode(val);
    if (val > 0.15) {
      setSelectedZone(LANDSCAPE_ZONES['retaining-wall']);
    }
  }, []);

  const handleReset = useCallback(() => {
    setActiveCamera('overview');
    setExplodeAmount(0);
    setSelectedZone(null);
    sceneControlRef.current?.resetView();
  }, []);

  return (
    <section
      id="landscape-explorer"
      aria-labelledby="explorer-heading"
      className="border-y border-[#DFE4DB] bg-[#F6F7F4]"
    >
      {/* Editorial section header above the full-bleed 3D viewport */}
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-20 sm:px-8 lg:pt-24">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#5D6B4F]">
              Interactive 3D Landscape Concept
            </p>
            <h2
              id="explorer-heading"
              className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#2F3527] sm:text-4xl lg:text-[2.75rem]"
            >
              Explore How Structure &amp; Native Planting Work Together.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-[#5A5A5A]">
              Orbit this illustrative Central Coast garden model to inspect retaining wall
              finishes, drainage layers, stepping stones, native plantings, and an outdoor
              fire pit seating court. Drag to rotate, scroll to zoom, or click any zone.
            </p>
          </div>
        </div>
      </div>

      {/* Full-bleed WebGL viewport container (expandable to 100vw x 100vh) */}
      <div
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 h-screen w-screen bg-[#DCE6DF]'
            : 'relative h-[74vh] min-h-[540px] max-h-[820px] w-full overflow-hidden border-t border-[#DFE4DB] bg-[#DCE6DF]'
        }
      >
        {/* Isolated WebGL mount container — no React siblings inside */}
        {webglUnavailable ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#DFE4DB] px-6 text-center text-[#2F3527]">
            <p className="font-display text-2xl font-semibold">
              Interactive 3D Viewer Unavailable
            </p>
            <p className="mt-2 max-w-md text-sm text-[#5A5A5A]">
              Your browser does not currently support WebGL2 rendering. You can explore our
              services and genuine project photography directly below.
            </p>
          </div>
        ) : (
          <div
            ref={mountRef}
            aria-label="Interactive 3D Central Coast landscaping scene"
            className="h-full w-full"
          />
        )}

        {/* Top-left compact title & interaction cue (solid rgba, zero backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute left-4 top-4 z-10 flex max-w-md flex-col gap-2 sm:left-6 sm:top-6">
          <div
            className="pointer-events-auto inline-flex items-center gap-3 rounded-sm border border-white/15 px-3.5 py-2 text-xs text-white"
            style={{ backgroundColor: 'rgba(35, 40, 30, 0.88)' }}
          >
            <span className="font-medium tracking-wide text-[#DFE4DB]">
              3D Concept Study
            </span>
            <span aria-hidden="true" className="text-white/40">
              /
            </span>
            <span className="text-white/85">
              Drag to orbit · Click any zone to inspect
            </span>
          </div>

          {/* Contextual zone note only when a user clicks a zone */}
          {selectedZone && (
            <div
              className="pointer-events-auto rounded-sm border border-white/15 p-4 text-white shadow-lg"
              style={{ backgroundColor: 'rgba(35, 40, 30, 0.92)' }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#C0C9B6]">
                    {selectedZone.category}
                  </p>
                  <h3 className="mt-0.5 font-display text-xl font-semibold text-white">
                    {selectedZone.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedZone(null)}
                  className="cursor-pointer rounded-sm px-2 py-1 text-xs text-white/75 hover:bg-white/10 hover:text-white"
                >
                  Close
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/85">
                {selectedZone.summary}
              </p>
              <ul className="mt-2.5 space-y-1 border-t border-white/10 pt-2.5 text-xs text-[#DFE4DB]">
                {selectedZone.craftNotes.map((note) => (
                  <li key={note}>· {note}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen(false);
                  onEnquireAboutArea(selectedZone.category);
                }}
                className="mt-3 inline-flex cursor-pointer items-center text-xs font-semibold text-[#C0C9B6] underline underline-offset-4 hover:text-white"
              >
                Ask Dan about similar work for your yard
              </button>
            </div>
          )}
        </div>

        {/* Fullscreen toggle button (top-right corner, single compact action) */}
        <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? 'Exit fullscreen 3D view' : 'Expand 3D view fullscreen'}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-sm border border-white/15 px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#2F3527]"
            style={{ backgroundColor: 'rgba(35, 40, 30, 0.88)' }}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="whitespace-nowrap">Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="whitespace-nowrap">Fullscreen</span>
              </>
            )}
          </button>
        </div>

        {/* Unified Collapsible Bottom Control Dock (Zero viewport obstruction, no backdrop-filter) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3 sm:bottom-5">
          {/* Collapse / Expand tab attached to top edge of dock */}
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            aria-expanded={dockOpen}
            className="pointer-events-auto mb-1.5 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 px-3 text-xs font-medium text-[#DFE4DB] transition-colors hover:text-white"
            style={{ backgroundColor: 'rgba(35, 40, 30, 0.9)' }}
          >
            {dockOpen ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show Controls</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div
              className="pointer-events-auto w-full max-w-[920px] rounded-sm border border-white/15 px-4 py-3 text-white shadow-xl"
              style={{ backgroundColor: 'rgba(35, 40, 30, 0.93)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                {/* Camera viewpoints */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-medium text-[#C0C9B6]">View</span>
                  {CAMERA_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleCameraChange(preset.id)}
                      className={`h-8 cursor-pointer whitespace-nowrap rounded-sm px-2.5 text-xs font-medium transition-colors ${
                        activeCamera === preset.id
                          ? 'bg-[#A0AE92] text-[#23281E]'
                          : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Retaining wall material finish */}
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-medium text-[#C0C9B6]">Wall</span>
                  {WALL_FINISHES.map((finish) => (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => handleWallFinish(finish.id)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 text-xs font-medium transition-colors ${
                        wallFinish === finish.id
                          ? 'bg-white text-[#23281E]'
                          : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-xs border border-black/25"
                        style={{ backgroundColor: finish.swatch }}
                      />
                      <span>{finish.label}</span>
                    </button>
                  ))}
                </div>

                {/* Daylight presets */}
                <div className="flex items-center gap-1.5">
                  <Sun className="h-3.5 w-3.5 text-[#C0C9B6]" aria-hidden="true" />
                  {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleLighting(key)}
                      className={`h-8 cursor-pointer whitespace-nowrap rounded-sm px-2.5 text-xs font-medium transition-colors ${
                        lighting === key
                          ? 'bg-[#A0AE92] text-[#23281E]'
                          : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                    >
                      {LIGHTING_PRESETS[key].label}
                    </button>
                  ))}
                </div>

                {/* Retaining wall cross-section layer lift + Reset */}
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-[#DFE4DB]">
                    <Layers className="h-3.5 w-3.5 text-[#C0C9B6]" aria-hidden="true" />
                    <span className="whitespace-nowrap text-[11px]">Wall Layers</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={explodeAmount}
                      onChange={(e) => handleExplode(parseFloat(e.target.value))}
                      aria-label="Inspect retaining wall construction layers"
                      className="h-1.5 w-20 cursor-pointer accent-[#A0AE92]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset 3D camera view"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-sm bg-white/10 px-2.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
